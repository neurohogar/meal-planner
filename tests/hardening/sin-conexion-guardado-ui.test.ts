import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DIA_VACIO } from '../../src/core/dia'
import type { Grupo } from '../../src/core/grupo'
import type { Receta } from '../../src/core/receta'
import type { LoGuardado, TildePendiente } from '../../src/core/sin-conexion'

const m = vi.hoisted(() => ({
  sesionGuardada: vi.fn(),
  leerLosDias: vi.fn(),
  leerTildes: vi.fn(),
  guardarTilde: vi.fn(),
  borrarTilde: vi.fn(),
  borrarTildesViejos: vi.fn(),
  alCambiarLaLista: vi.fn(),
  leerRecetas: vi.fn(),
  hoy: vi.fn(),
  recetasEstado: { leidas: true, recetas: [] as unknown[] },
  avisos: vi.fn(),
}))

vi.mock('../../src/adapters/entrada', () => ({ sesionGuardada: m.sesionGuardada }))
vi.mock('../../src/adapters/calendario', () => ({ leerLosDias: m.leerLosDias }))
vi.mock('../../src/adapters/compras', () => ({
  leerTildes: m.leerTildes,
  guardarTilde: m.guardarTilde,
  borrarTilde: m.borrarTilde,
  borrarTildesViejos: m.borrarTildesViejos,
  alCambiarLaLista: m.alCambiarLaLista,
}))
vi.mock('../../src/adapters/recetas', () => ({ leerRecetas: m.leerRecetas }))
vi.mock('../../src/adapters/reloj', () => ({ hoy: m.hoy }))
vi.mock('../../src/ui/recetas.svelte', () => ({ recetasEstado: m.recetasEstado }))
vi.mock('../../src/adapters/guardado', async (original) => {
  const real = await original<typeof import('../../src/adapters/guardado')>()
  return {
    ...real,
    actualizarAlmacen: vi.fn(real.actualizarAlmacen),
    avisarQueCambiaronLosPendientes: vi.fn(real.avisarQueCambiaronLosPendientes),
  }
})

const ana = { id: 'ana', nombre: 'Ana', foto: null }
const casa: Grupo = { id: 'g1', nombre: 'Casa', codigo: 'c1', miembros: [ana] }
const oficina: Grupo = { id: 'g2', nombre: 'Oficina', codigo: 'c2', miembros: [ana] }
const tarta: Receta = { id: 'r1', nombre: 'Tarta', porciones: null, carbohidratosPorPorcion: null, nota: null, ingredientes: [] }
const diaConTarta = { ...DIA_VACIO, almuerzo: { recetas: ['r1'], personas: null } }
const otroDia = { ...DIA_VACIO, cena: { recetas: ['r1'], personas: null } }

const pendiente = (cambia: Partial<TildePendiente> = {}): TildePendiente => ({
  accion: 'tildar',
  inicio: '2026-12-13',
  fin: '2026-12-19',
  item: '["ajo",""]',
  cantidad: '',
  ...cambia,
})

const lo = (grupo: Grupo, extra: Partial<LoGuardado> = {}): LoGuardado => ({
  personaId: 'ana',
  grupo,
  recetas: [tarta],
  dias: {},
  tildes: [],
  pendientes: [],
  ...extra,
})

let g: typeof import('../../src/ui/guardado.svelte')
let a: typeof import('../../src/adapters/guardado')
let c: typeof import('../../src/ui/compras.svelte')
let k: typeof import('../../src/ui/conexion.svelte')

let fuente: { personaId: string; grupo: Grupo | null; recetas: readonly Receta[]; recetasLeidas: boolean } | null

const vaciar = () => new Promise<void>((resolver) => setTimeout(resolver, 0))
const flush = async () => {
  for (let i = 0; i < 30; i++) await Promise.resolve()
}
function diferida<T = void>() {
  let resolver!: (valor: T) => void
  const promesa = new Promise<T>((res) => {
    resolver = res
  })
  return { promesa, resolver }
}

/** Lo que el dispositivo tiene guardado ahora. */
const guardadoAhora = () => a.leerAlmacen()
async function sembrar(lo_: LoGuardado | null, personaId = 'ana') {
  await a.actualizarAlmacen({ epoca: a.epocaActual(), personaId }, () => ({ personaId, lo: lo_ }))
}

beforeEach(async () => {
  vi.resetAllMocks()
  vi.resetModules()
  m.hoy.mockReturnValue({ anio: 2026, mes: 12, dia: 17 })
  m.sesionGuardada.mockReturnValue({ personaId: 'ana' })
  m.leerTildes.mockResolvedValue([])
  m.leerLosDias.mockResolvedValue({})
  m.alCambiarLaLista.mockReturnValue(() => {})
  m.leerRecetas.mockResolvedValue([])
  m.guardarTilde.mockResolvedValue(undefined)
  m.borrarTilde.mockResolvedValue(undefined)
  m.borrarTildesViejos.mockResolvedValue(undefined)
  m.recetasEstado.leidas = true
  m.recetasEstado.recetas = [tarta]
  fuente = { personaId: 'ana', grupo: casa, recetas: [tarta], recetasLeidas: true }
  a = await import('../../src/adapters/guardado')
  a.olvidarTodoParaLasPruebas()
  g = await import('../../src/ui/guardado.svelte')
  k = await import('../../src/ui/conexion.svelte')
  c = await import('../../src/ui/compras.svelte')
  g.registrarLaFuente(() => fuente)
  c.registrarLaSituacionDeLaSesion(() => ({ personaId: fuente?.personaId ?? null, grupoId: fuente?.grupo?.id ?? null }))
})
afterEach(() => vi.unstubAllGlobals())

describe('ui/guardado: qué se copia al dispositivo', () => {
  it('varios cambios en la misma tanda se copian de una vez, y los de después, otra vez', async () => {
    await sembrar(lo(casa))
    const escrituras = a.actualizarAlmacen as unknown as ReturnType<typeof vi.fn>
    escrituras.mockClear()
    g.persistir()
    g.persistir()
    g.persistir()
    await vaciar()
    expect(escrituras).toHaveBeenCalledTimes(1)
    g.persistir()
    g.persistir()
    await vaciar()
    expect(escrituras).toHaveBeenCalledTimes(2)
  })

  it('con el mismo grupo guardado, solo se escriben los días que esta pestaña recibió; el resto queda como estaba', async () => {
    await sembrar(lo(casa, { dias: { '2026-12-01': diaConTarta } }))
    g.hidratar(lo(casa, { dias: { '2026-12-01': otroDia } }))
    g.guardarLosDiasRecibidos({ inicio: { anio: 2026, mes: 12, dia: 5 }, fin: { anio: 2026, mes: 12, dia: 5 } }, { '2026-12-05': diaConTarta })
    await vaciar()
    const dias = (await guardadoAhora())!.lo!.dias
    expect(dias['2026-12-01']).toEqual(diaConTarta)
    expect(dias['2026-12-05']).toEqual(diaConTarta)
  })

  it('con otro grupo guardado, lo de antes se deja y vale lo que hay en memoria', async () => {
    await sembrar(lo(oficina, { dias: { '2026-12-01': diaConTarta }, pendientes: [pendiente()] }))
    g.hidratar(lo(casa, { dias: { '2026-12-02': otroDia } }))
    g.persistir()
    await vaciar()
    const guardado = (await guardadoAhora())!.lo!
    expect(guardado.grupo.id).toBe('g1')
    expect(guardado.dias).toEqual({ '2026-12-02': otroDia })
    expect(guardado.pendientes).toEqual([])
  })

  it('con otra persona guardada, tampoco se mezcla lo de antes', async () => {
    m.sesionGuardada.mockReturnValue({ personaId: 'beto' })
    await sembrar(lo(casa, { personaId: 'beto', dias: { '2026-12-01': diaConTarta }, pendientes: [pendiente()] }), 'beto')
    m.sesionGuardada.mockReturnValue({ personaId: 'ana' })
    g.hidratar(lo(casa, { dias: { '2026-12-02': otroDia } }))
    g.persistir()
    await vaciar()
    const guardado = (await guardadoAhora())!.lo!
    expect(guardado.dias).toEqual({ '2026-12-02': otroDia })
    expect(guardado.pendientes).toEqual([])
  })

  it('los pendientes que había guardados (de todas las pestañas) se conservan al copiar lo que se ve', async () => {
    await sembrar(lo(casa, { pendientes: [pendiente()] }))
    g.hidratar(lo(casa))
    g.persistir()
    await vaciar()
    expect((await guardadoAhora())!.lo!.pendientes).toEqual([pendiente()])
  })

  it('con el mismo grupo guardado, un día de memoria que no se recibió no pisa al guardado', async () => {
    await sembrar(lo(casa, { dias: { '2026-12-01': diaConTarta } }))
    g.hidratar(lo(casa, { dias: { '2026-12-01': otroDia } }))
    g.persistir()
    await vaciar()
    expect((await guardadoAhora())!.lo!.dias['2026-12-01']).toEqual(diaConTarta)
  })

  it('una escritura rechazada no pierde los días recibidos: se escriben cuando se puede', async () => {
    await sembrar(lo(casa))
    const periodo = { inicio: { anio: 2026, mes: 12, dia: 5 }, fin: { anio: 2026, mes: 12, dia: 5 } }
    m.sesionGuardada.mockReturnValue({ personaId: 'beto' })
    g.guardarLosDiasRecibidos(periodo, { '2026-12-05': diaConTarta })
    await vaciar()
    expect((await guardadoAhora())!.lo!.dias).toEqual({})
    m.sesionGuardada.mockReturnValue({ personaId: 'ana' })
    g.persistir()
    await vaciar()
    expect((await guardadoAhora())!.lo!.dias['2026-12-05']).toEqual(diaConTarta)
    // Una vez copiado, no se vuelve a pisar con lo de memoria.
    g.hidratar(lo(casa, { dias: { '2026-12-05': otroDia } }))
    g.persistir()
    await vaciar()
    expect((await guardadoAhora())!.lo!.dias['2026-12-05']).toEqual(diaConTarta)
  })

  it('sin grupo se sabe y se guarda así; con grupo y sin las recetas leídas, no se guarda nada', async () => {
    fuente = { personaId: 'ana', grupo: null, recetas: [], recetasLeidas: false }
    g.persistir()
    await vaciar()
    expect(await guardadoAhora()).toEqual({ personaId: 'ana', lo: null })
    a.olvidarTodoParaLasPruebas()
    fuente = { personaId: 'ana', grupo: casa, recetas: [], recetasLeidas: false }
    g.persistir()
    await vaciar()
    expect(await guardadoAhora()).toBeNull()
  })

  it('sin fuente no se copia nada', async () => {
    fuente = null
    g.persistir()
    await vaciar()
    expect(await guardadoAhora()).toBeNull()
  })

  it('los pendientes de memoria pasan al dispositivo cuando no había nada guardado de este grupo', async () => {
    g.hidratar(lo(casa, { pendientes: [pendiente()] }))
    g.persistir()
    await vaciar()
    expect((await guardadoAhora())!.lo!.pendientes).toEqual([pendiente()])
  })
})

describe('ui/guardado: los tildes pendientes', () => {
  it('quitar saca solo los que se mandaron tal como se mandaron; los que difieren en un solo campo quedan', async () => {
    const mandado = pendiente()
    const parecidos = [
      pendiente({ accion: 'destildar' }),
      pendiente({ inicio: '2026-12-14' }),
      pendiente({ fin: '2026-12-20' }),
      pendiente({ item: '["sal",""]' }),
      pendiente({ cantidad: '2' }),
    ]
    await sembrar(lo(casa, { pendientes: [mandado, ...parecidos] }))
    g.hidratar(lo(casa, { pendientes: [mandado, ...parecidos] }))
    await g.quitarLosPendientes([mandado])
    expect(g.guardado.pendientes).toEqual(parecidos)
    expect((await guardadoAhora())!.lo!.pendientes).toEqual(parecidos)
  })

  it('anotar se ve enseguida, queda guardado y avisa a las otras pestañas; si no se pudo escribir, no avisa', async () => {
    const avisar = a.avisarQueCambiaronLosPendientes as unknown as ReturnType<typeof vi.fn>
    await sembrar(lo(casa))
    g.hidratar(lo(casa))
    const item = { clave: '["ajo",""]', texto: 'Ajo', cantidad: '' } as never
    const rango = { inicio: { anio: 2026, mes: 12, dia: 13 }, fin: { anio: 2026, mes: 12, dia: 19 } }
    await g.anotarElTilde('tildar', rango, item)
    expect(g.guardado.pendientes).toHaveLength(1)
    expect((await guardadoAhora())!.lo!.pendientes).toHaveLength(1)
    expect(avisar).toHaveBeenCalledTimes(1)

    avisar.mockClear()
    m.sesionGuardada.mockReturnValue({ personaId: 'beto' })
    await g.anotarElTilde('destildar', rango, item)
    expect(avisar).not.toHaveBeenCalled()
    expect((await guardadoAhora())!.lo!.pendientes).toHaveLength(1)
  })

  it('recargar toma los pendientes del dispositivo solo si son de esta persona y de este grupo', async () => {
    const guardados = [pendiente()]
    await sembrar(lo(casa, { pendientes: guardados }))
    await g.recargarLosPendientes()
    expect(g.guardado.pendientes).toEqual(guardados)

    g.hidratar(lo(casa))
    fuente = { personaId: 'beto', grupo: casa, recetas: [], recetasLeidas: true }
    await g.recargarLosPendientes()
    expect(g.guardado.pendientes).toEqual([])

    fuente = { personaId: 'ana', grupo: oficina, recetas: [], recetasLeidas: true }
    await g.recargarLosPendientes()
    expect(g.guardado.pendientes).toEqual([])

    fuente = { personaId: 'ana', grupo: null, recetas: [], recetasLeidas: true }
    await g.recargarLosPendientes()
    expect(g.guardado.pendientes).toEqual([])

    fuente = null
    await g.recargarLosPendientes()
    expect(g.guardado.pendientes).toEqual([])

    fuente = { personaId: 'ana', grupo: casa, recetas: [], recetasLeidas: true }
    await g.recargarLosPendientes()
    expect(g.guardado.pendientes).toEqual(guardados)
  })

  it('sin nada guardado, recargar no cambia nada', async () => {
    g.hidratar(lo(casa, { pendientes: [pendiente()] }))
    await g.recargarLosPendientes()
    expect(g.guardado.pendientes).toEqual([pendiente()])
  })
})

describe('ui/compras: mandar los pendientes', () => {
  it('manda con el cerrojo del navegador, sin él, y sin navegador', async () => {
    const trabajos: string[] = []
    const request = vi.fn(async (nombre: string, trabajo: () => Promise<void>) => {
      trabajos.push(nombre)
      await trabajo()
    })
    for (const navegador of [{ onLine: true, locks: { request } }, { onLine: true }, undefined]) {
      vi.stubGlobal('navigator', navegador)
      m.guardarTilde.mockClear()
      await sembrar(lo(casa, { pendientes: [pendiente()] }))
      c.usarElGrupoDeLasCompras('g1')
      await c.mandarLosPendientes()
      expect(m.guardarTilde).toHaveBeenCalledTimes(1)
      c.olvidarLasCompras()
    }
    expect(trabajos).toEqual(['menu-mandar-tildes'])
  })

  it('un pedido que llega mientras se manda se atiende después, con lo que quedó guardado', async () => {
    c.usarElGrupoDeLasCompras('g1')
    await sembrar(lo(casa, { pendientes: [pendiente()] }))
    const revision = diferida<never[]>()
    m.leerTildes.mockReset()
    m.leerTildes.mockReturnValue(revision.promesa)
    const primera = c.mandarLosPendientes()
    await vaciar()
    // Mientras la primera vuelta termina (revisa los tildes), se anota otro y se pide mandar de nuevo.
    await sembrar(lo(casa, { pendientes: [pendiente({ item: '["sal",""]' })] }))
    await c.mandarLosPendientes()
    expect(m.guardarTilde).toHaveBeenCalledTimes(1)
    m.leerTildes.mockResolvedValue([])
    revision.resolver([])
    await primera
    await vaciar()
    expect(m.guardarTilde).toHaveBeenCalledTimes(2)
  })

  it('sin pendientes no revisa los tildes del grupo', async () => {
    c.usarElGrupoDeLasCompras('g1')
    await flush()
    await sembrar(lo(casa))
    m.leerTildes.mockClear()
    await c.mandarLosPendientes()
    expect(m.leerTildes).not.toHaveBeenCalled()
  })

  it('sin nada guardado (ni siquiera «sin grupo») termina sin mandar ni revisar', async () => {
    c.usarElGrupoDeLasCompras('g1')
    await flush()
    m.leerTildes.mockClear()
    await c.mandarLosPendientes()
    expect(m.guardarTilde).not.toHaveBeenCalled()
    expect(m.leerTildes).not.toHaveBeenCalled()
  })

  it('después de mandar revisa los tildes del grupo una vez', async () => {
    c.usarElGrupoDeLasCompras('g1')
    await flush()
    await sembrar(lo(casa, { pendientes: [pendiente()] }))
    m.leerTildes.mockClear()
    await c.mandarLosPendientes()
    expect(m.leerTildes).toHaveBeenCalled()
  })

  it('revisarLosTildes no hace nada sin grupo, ni sin conexión del dispositivo, y con las dos cosas tampoco', async () => {
    await c.revisarLosTildes()
    expect(m.leerTildes).not.toHaveBeenCalled()
    c.usarElGrupoDeLasCompras('g1')
    await flush()
    m.leerTildes.mockClear()
    k.conexionEstado.dispositivoSinConexion = true
    await c.revisarLosTildes()
    expect(m.leerTildes).not.toHaveBeenCalled()
    k.conexionEstado.dispositivoSinConexion = false
    await c.revisarLosTildes()
    expect(m.leerTildes).toHaveBeenCalled()
    c.olvidarLasCompras()
    m.leerTildes.mockClear()
    await c.revisarLosTildes()
    expect(m.leerTildes).not.toHaveBeenCalled()
  })

  it('los pendientes de otro grupo se descartan sin mandarse (S26)', async () => {
    fuente = { personaId: 'ana', grupo: oficina, recetas: [], recetasLeidas: true }
    c.usarElGrupoDeLasCompras('g2')
    await sembrar(lo(casa, { pendientes: [pendiente()] }))
    await c.mandarLosPendientes()
    expect(m.guardarTilde).not.toHaveBeenCalled()
    expect((await guardadoAhora())!.lo!.pendientes).toEqual([])
  })
})

describe('ui/compras: el rango sin guardar', () => {
  it('con la lectura fallada por la red, un rango sin guardar se lee igual y «Elegir fechas» arranca con él', async () => {
    const { ErrorDeRed } = await import('../../src/adapters/errores')
    c.usarElGrupoDeLasCompras('g1')
    await flush()
    k.marcarFalloDeLaRed(new ErrorDeRed('sin red'))
    k.marcarLecturaOk()
    m.leerLosDias.mockReset()
    m.leerLosDias.mockRejectedValue(new Error('rechazada'))
    k.conexionEstado.lecturaFallidaPorLaRed = true
    c.elegirElRango('este-mes')
    await flush()
    expect(c.rangoElegido().tipo).toBe('sin-guardar')
    expect(m.leerLosDias).toHaveBeenCalledWith('2026-12-01', '2026-12-31')
    c.elegirElRango('elegir-fechas')
    expect([c.comprasEstado.inicio, c.comprasEstado.fin]).toEqual(['2026-12-01', '2026-12-31'])
  })

  it('un rango al revés no se lee', async () => {
    c.usarElGrupoDeLasCompras('g1')
    await flush()
    c.elegirElRango('elegir-fechas')
    c.escribirLaFecha('inicio', '2026-12-20')
    c.escribirLaFecha('fin', '2026-12-10')
    await flush()
    m.leerLosDias.mockClear()
    await c.releerLasCompras()
    expect(c.rangoElegido().tipo).toBe('error')
    expect(m.leerLosDias).not.toHaveBeenCalled()
  })

  it('con la lectura fallada y un rango sin fechas, tampoco se lee', async () => {
    c.usarElGrupoDeLasCompras('g1')
    await flush()
    c.elegirElRango('elegir-fechas')
    c.escribirLaFecha('inicio', '')
    c.escribirLaFecha('fin', '')
    m.leerLosDias.mockClear()
    await c.releerLasCompras()
    expect(m.leerLosDias).not.toHaveBeenCalled()
  })
})
