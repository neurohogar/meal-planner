import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { LoGuardado } from '../../src/core/sin-conexion'
import type { Almacen } from '../../src/adapters/guardado'

const sesion = vi.hoisted(() => ({ guardada: vi.fn() }))
vi.mock('../../src/adapters/entrada', () => ({ sesionGuardada: sesion.guardada }))

const lo = (personaId: string): LoGuardado => ({
  personaId,
  grupo: { id: 'g', nombre: 'Casa', codigo: 'c', miembros: [] },
  recetas: [],
  dias: {},
  tildes: [],
  pendientes: [],
})
const almacen = (personaId: string): Almacen => ({ personaId, lo: lo(personaId) })
const quienEs = (epoca: string, personaId = 'ana') => ({ epoca, personaId })

/** Un IndexedDB de mentira: una sola tabla, con las operaciones que usa el adapter, anotadas. */
function indexedDBDeMentira(opciones: { noAbre?: boolean; falla?: boolean } = {}) {
  const datos = new Map<string, unknown>()
  const anotadas = { aperturas: [] as unknown[][], modos: [] as string[], tablas: [] as string[], borrados: 0 }
  const pedido = <T>(accion: () => T) => {
    const r: { result?: T; error?: unknown; onsuccess?: () => void; onerror?: () => void } = {}
    queueMicrotask(() => {
      r.result = accion()
      r.onsuccess?.()
    })
    return r
  }
  const db = {
    createObjectStore: vi.fn(),
    transaction(tabla: string, modo: string) {
      anotadas.tablas.push(tabla)
      anotadas.modos.push(modo)
      const tx: { error?: unknown; oncomplete?: () => void; onerror?: () => void; onabort?: () => void; objectStore: () => unknown } = {
        objectStore: () => ({
          get: (clave: string) => pedido(() => datos.get(clave)),
          put: (valor: unknown, clave: string) => pedido(() => datos.set(clave, valor)),
          delete: (clave: string) => pedido(() => datos.delete(clave)),
          clear: () => pedido(() => (anotadas.borrados++, datos.clear())),
        }),
      }
      setTimeout(() => {
        if (opciones.falla) {
          tx.error = new Error('se cayó')
          tx.onabort?.()
        } else tx.oncomplete?.()
      }, 0)
      return tx
    },
  }
  const indexedDB = {
    open(...args: unknown[]) {
      anotadas.aperturas.push(args)
      const r: { result?: unknown; error?: unknown; onupgradeneeded?: () => void; onsuccess?: () => void; onerror?: () => void } = {}
      queueMicrotask(() => {
        if (opciones.noAbre) {
          r.error = new Error('no se puede')
          r.onerror?.()
          return
        }
        r.result = db
        r.onupgradeneeded?.()
        r.onsuccess?.()
      })
      return r
    },
  }
  return { indexedDB, datos, anotadas, db }
}

/** Un BroadcastChannel de mentira: guarda lo que se manda y los que escuchan. */
function canalDeMentira() {
  const instancias: Array<{
    nombre: string
    mandados: unknown[]
    oyentes: Set<(e: { data: unknown }) => void>
    falla: boolean
  }> = []
  class Canal {
    nombre: string
    mandados: unknown[] = []
    oyentes = new Set<(e: { data: unknown }) => void>()
    falla = false
    constructor(nombre: string) {
      this.nombre = nombre
      instancias.push(this)
    }
    postMessage(m: unknown) {
      if (this.falla) throw new Error('cerrado')
      this.mandados.push(m)
    }
    addEventListener(_tipo: string, f: (e: { data: unknown }) => void) {
      this.oyentes.add(f)
    }
    removeEventListener(_tipo: string, f: (e: { data: unknown }) => void) {
      this.oyentes.delete(f)
    }
  }
  return { Canal, instancias }
}

async function cargar() {
  vi.resetModules()
  return await import('../../src/adapters/guardado')
}

beforeEach(() => {
  sesion.guardada.mockReturnValue({ personaId: 'ana' })
  vi.stubGlobal('localStorage', undefined)
})
afterEach(() => vi.unstubAllGlobals())

describe('adapters/guardado con IndexedDB', () => {
  it('abre la base «menu-guardado» una sola vez y lee y escribe la clave «almacen» de la tabla «datos»', async () => {
    const f = indexedDBDeMentira()
    vi.stubGlobal('indexedDB', f.indexedDB)
    const g = await cargar()
    expect(await g.leerAlmacen()).toBeNull()
    const devuelto = await g.actualizarAlmacen(quienEs(g.epocaActual()), () => almacen('ana'))
    expect(devuelto).toEqual(almacen('ana'))
    expect(f.datos.get('almacen')).toEqual(almacen('ana'))
    expect(await g.leerAlmacen()).toEqual(almacen('ana'))
    expect(f.anotadas.aperturas).toEqual([['menu-guardado', 1]])
    expect(new Set(f.anotadas.tablas)).toEqual(new Set(['datos']))
    expect(f.anotadas.modos).toEqual(['readonly', 'readwrite', 'readonly'])
    expect(f.db.createObjectStore).toHaveBeenCalledWith('datos')
  })

  it('devolver undefined deja lo guardado y lo devuelve; null lo borra', async () => {
    const f = indexedDBDeMentira()
    vi.stubGlobal('indexedDB', f.indexedDB)
    const g = await cargar()
    const quien = quienEs(g.epocaActual())
    await g.actualizarAlmacen(quien, () => almacen('ana'))
    expect(await g.actualizarAlmacen(quien, () => undefined)).toEqual(almacen('ana'))
    expect(f.datos.get('almacen')).toEqual(almacen('ana'))
    expect(await g.actualizarAlmacen(quien, () => null)).toBeNull()
    expect(f.datos.has('almacen')).toBe(false)
  })

  it('rechaza sin tocar nada si la sesión es de otra persona o si hubo un borrado, y no llama a cambiar', async () => {
    const f = indexedDBDeMentira()
    vi.stubGlobal('indexedDB', f.indexedDB)
    const g = await cargar()
    const viejo = quienEs(g.epocaActual())
    await g.actualizarAlmacen(viejo, () => almacen('ana'))
    const cambiar = vi.fn(() => null)

    sesion.guardada.mockReturnValue({ personaId: 'beto' })
    expect(await g.actualizarAlmacen(viejo, cambiar)).toBe('rechazado')
    sesion.guardada.mockReturnValue({ personaId: 'ana' })
    expect(await g.actualizarAlmacen(quienEs('otra-epoca'), cambiar)).toBe('rechazado')
    expect(cambiar).not.toHaveBeenCalled()
    expect(f.datos.get('almacen')).toEqual(almacen('ana'))
  })

  it('borrar vacía la tabla antes de resolver, y las escrituras con la época vieja ya no entran', async () => {
    const f = indexedDBDeMentira()
    vi.stubGlobal('indexedDB', f.indexedDB)
    const g = await cargar()
    const viejo = quienEs(g.epocaActual())
    await g.actualizarAlmacen(viejo, () => almacen('ana'))
    await g.borrarAlmacen({ paraTodasLasPestanas: false })
    expect(f.anotadas.borrados).toBe(1)
    expect(f.datos.has('almacen')).toBe(false)
    expect(await g.actualizarAlmacen(viejo, () => almacen('ana'))).toBe('rechazado')
    expect(f.datos.has('almacen')).toBe(false)
  })

  it('si la base no abre, sigue en memoria sin volver a intentarlo', async () => {
    const f = indexedDBDeMentira({ noAbre: true })
    vi.stubGlobal('indexedDB', f.indexedDB)
    const g = await cargar()
    expect(await g.leerAlmacen()).toBeNull()
    expect(await g.actualizarAlmacen(quienEs(g.epocaActual()), () => almacen('ana'))).toEqual(almacen('ana'))
    expect(await g.leerAlmacen()).toEqual(almacen('ana'))
    await g.borrarAlmacen({ paraTodasLasPestanas: false })
    expect(await g.leerAlmacen()).toBeNull()
    expect(f.anotadas.aperturas).toHaveLength(1)
  })

  it('si falla al escribir, sigue en memoria: rechaza lo viejo, guarda lo nuevo y no vuelve a la base', async () => {
    const f = indexedDBDeMentira({ falla: true })
    vi.stubGlobal('indexedDB', f.indexedDB)
    const g = await cargar()
    const quien = quienEs(g.epocaActual())
    expect(await g.actualizarAlmacen(quien, () => almacen('ana'))).toEqual(almacen('ana'))
    sesion.guardada.mockReturnValue({ personaId: 'beto' })
    expect(await g.actualizarAlmacen(quien, () => almacen('ana'))).toBe('rechazado')
    sesion.guardada.mockReturnValue({ personaId: 'ana' })
    expect(await g.actualizarAlmacen(quien, () => undefined)).toEqual(almacen('ana'))
    expect(await g.leerAlmacen()).toEqual(almacen('ana'))
    expect(f.anotadas.modos).toEqual(['readwrite'])
  })

  it('si falla al borrar, sigue en memoria sin volver a la base', async () => {
    const f = indexedDBDeMentira({ noAbre: true })
    vi.stubGlobal('indexedDB', f.indexedDB)
    const g = await cargar()
    await g.borrarAlmacen({ paraTodasLasPestanas: false })
    await g.borrarAlmacen({ paraTodasLasPestanas: false })
    expect(f.anotadas.aperturas).toHaveLength(1)
  })

  it('olvidarTodo vuelve a elegir: con IndexedDB usa la base, sin ella la memoria', async () => {
    const g = await cargar()
    const f = indexedDBDeMentira()
    vi.stubGlobal('indexedDB', f.indexedDB)
    g.olvidarTodoParaLasPruebas()
    await g.actualizarAlmacen(quienEs(g.epocaActual()), () => almacen('ana'))
    expect(f.datos.get('almacen')).toEqual(almacen('ana'))

    vi.stubGlobal('indexedDB', undefined)
    g.olvidarTodoParaLasPruebas()
    expect(await g.leerAlmacen()).toBeNull()
    expect(f.anotadas.aperturas).toHaveLength(1)
  })

  it('con IndexedDB al cargar, no empieza en memoria', async () => {
    const f = indexedDBDeMentira()
    vi.stubGlobal('indexedDB', f.indexedDB)
    const g = await cargar()
    await g.leerAlmacen()
    expect(f.anotadas.aperturas).toHaveLength(1)
  })
})

describe('adapters/guardado: la época', () => {
  it('cada borrado la cambia, con o sin localStorage', async () => {
    const g = await cargar()
    const a = g.epocaActual()
    await g.borrarAlmacen({ paraTodasLasPestanas: false })
    const b = g.epocaActual()
    await g.borrarAlmacen({ paraTodasLasPestanas: false })
    expect(new Set([a, b, g.epocaActual()]).size).toBe(3)
  })

  it('con localStorage, la guarda en «menu.epoca» para que la vean las otras pestañas', async () => {
    const datos = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => datos.get(k) ?? null,
      setItem: (k: string, v: string) => void datos.set(k, v),
    })
    const g = await cargar()
    await g.borrarAlmacen({ paraTodasLasPestanas: false })
    expect(datos.get('menu.epoca')).toBe(g.epocaActual())
    datos.set('menu.epoca', 'de-otra-pestana')
    expect(g.epocaActual()).toBe('de-otra-pestana')
  })

  it('si localStorage solo se puede escribir, igual cambia', async () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('no')
      },
      setItem: () => {},
    })
    const g = await cargar()
    const antes = g.epocaActual()
    await g.borrarAlmacen({ paraTodasLasPestanas: false })
    expect(g.epocaActual()).not.toBe(antes)
  })
})

describe('adapters/guardado: avisos a las otras pestañas', () => {
  it('borrar para todas manda «borrado» por el canal «menu-guardado»; para esta sola, nada', async () => {
    const c = canalDeMentira()
    vi.stubGlobal('BroadcastChannel', c.Canal)
    const g = await cargar()
    await g.borrarAlmacen({ paraTodasLasPestanas: false })
    expect(c.instancias.flatMap((i) => i.mandados)).toEqual([])
    await g.borrarAlmacen({ paraTodasLasPestanas: true })
    g.avisarQueCambiaronLosPendientes()
    expect(c.instancias).toHaveLength(1)
    expect(c.instancias[0].nombre).toBe('menu-guardado')
    expect(c.instancias[0].mandados).toEqual([{ tipo: 'borrado' }, { tipo: 'pendientes' }])
  })

  it('quien escucha se entera de cada tipo por separado, ignora el resto y puede dejar de escuchar', async () => {
    const c = canalDeMentira()
    vi.stubGlobal('BroadcastChannel', c.Canal)
    const g = await cargar()
    const alBorrar = vi.fn()
    const alCambiar = vi.fn()
    const dejar = g.alCambiarDesdeOtraPestana(alBorrar, alCambiar)
    const oyentes = [...c.instancias[0].oyentes]
    expect(oyentes).toHaveLength(1)
    oyentes[0]({ data: { tipo: 'borrado' } })
    expect([alBorrar.mock.calls.length, alCambiar.mock.calls.length]).toEqual([1, 0])
    oyentes[0]({ data: { tipo: 'pendientes' } })
    expect([alBorrar.mock.calls.length, alCambiar.mock.calls.length]).toEqual([1, 1])
    oyentes[0]({ data: { tipo: 'otra-cosa' } })
    oyentes[0]({ data: undefined })
    expect([alBorrar.mock.calls.length, alCambiar.mock.calls.length]).toEqual([1, 1])
    dejar()
    expect(c.instancias[0].oyentes.size).toBe(0)
  })

  it('si el canal falla al mandar, no rompe', async () => {
    const c = canalDeMentira()
    vi.stubGlobal('BroadcastChannel', c.Canal)
    const g = await cargar()
    g.avisarQueCambiaronLosPendientes()
    c.instancias[0].falla = true
    expect(() => g.avisarQueCambiaronLosPendientes()).not.toThrow()
    await expect(g.borrarAlmacen({ paraTodasLasPestanas: true })).resolves.toBeUndefined()
  })

  it('sin BroadcastChannel no hay a quién avisar y escuchar no hace nada', async () => {
    vi.stubGlobal('BroadcastChannel', undefined)
    const g = await cargar()
    g.avisarQueCambiaronLosPendientes()
    const dejar = g.alCambiarDesdeOtraPestana(vi.fn(), vi.fn())
    expect(typeof dejar).toBe('function')
    expect(() => dejar()).not.toThrow()
  })
})
