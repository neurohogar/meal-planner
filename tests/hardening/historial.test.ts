import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type Historial = typeof import('../../src/adapters/historial')

/**
 * Un navegador falso con el popstate DIFERIDO como el real: history.go() solo encola el recorrido y el popstate
 * llega cuando se llama a `llegan()`. `hace()` es el atrás de la persona, encolado en el mismo orden.
 */
function navegador(entradasIniciales: unknown[] = [null]) {
  const entradas = [...entradasIniciales]
  let indice = entradas.length - 1
  const oyentes: Record<string, { f: (e: unknown) => void; captura: unknown }[]> = {}
  const quitados: { tipo: string; captura: unknown }[] = []
  const cola: number[] = []
  let pushes = 0
  let salio = false
  const history = {
    scrollRestoration: 'auto',
    get state() {
      return entradas[indice]
    },
    pushState(estado: unknown) {
      entradas.length = indice + 1
      entradas.push(estado)
      indice++
      pushes++
    },
    go(d: number) {
      cola.push(d)
    },
  }
  const emitir = (tipo: string, evento: unknown) => {
    for (const o of [...(oyentes[tipo] ?? [])]) o.f(evento)
  }
  vi.stubGlobal('history', history)
  vi.stubGlobal('addEventListener', (tipo: string, f: (e: unknown) => void, captura?: unknown) =>
    (oyentes[tipo] ??= []).push({ f, captura }),
  )
  vi.stubGlobal('removeEventListener', (tipo: string, f: (e: unknown) => void, captura?: unknown) => {
    quitados.push({ tipo, captura })
    oyentes[tipo] = (oyentes[tipo] ?? []).filter((o) => o.f !== f)
  })
  return {
    posicion: () => indice,
    pushes: () => pushes,
    salio: () => salio,
    enVuelo: () => cola.length,
    oyentes,
    quitados,
    toca: () => emitir('click', {}),
    /** El atrás de la persona, encolado detrás de lo que ya esté en vuelo. */
    atras: () => cola.push(-1),
    /** Llega el popstate de lo que está en vuelo (todo, o solo `n` recorridos). */
    llegan(n = cola.length) {
      for (let i = 0; i < n && cola.length; i++) {
        const d = cola.shift()!
        if (indice + d < 0) {
          salio = true
          continue
        }
        indice = Math.min(entradas.length - 1, indice + d)
        emitir('popstate', { state: entradas[indice] })
      }
    },
    popstate: (state: unknown) => emitir('popstate', { state }),
  }
}

describe('historial con el popstate diferido', () => {
  let h: Historial
  let hay = false
  let alAtras: ReturnType<typeof vi.fn<() => void>>
  let dejar: (() => void) | null = null
  let retiene = false
  const iniciar = () => {
    dejar = h.escucharElAtras({ hayAlgoQueDeshacer: () => hay, alAtras, retener: () => retiene })
  }
  const cambia = (valor: boolean) => {
    hay = valor
    h.sincronizarElHistorial(valor)
  }
  beforeEach(async () => {
    vi.resetModules()
    h = await import('../../src/adapters/historial')
    hay = false
    retiene = false
    alAtras = vi.fn()
  })
  afterEach(() => {
    dejar?.()
    dejar = null
    vi.unstubAllGlobals()
  })

  /** Reserva completa y la persona retrocedió hasta la posición 3, con algo que deshacer. */
  function enLaPosicionTres() {
    const n = navegador()
    iniciar()
    hay = true
    n.toca()
    h.sincronizarElHistorial(true)
    n.atras()
    n.atras()
    n.llegan()
    expect(n.posicion()).toBe(3)
    return n
  }

  it('mientras el go propio está en vuelo no se agrega nada, aunque haya toques y otra pantalla pida reserva', () => {
    const n = enLaPosicionTres()
    const antes = n.pushes()
    cambia(false)
    expect(n.enVuelo()).toBe(1)
    cambia(true)
    n.toca()
    cambia(true)
    expect(n.pushes()).toBe(antes)
  })

  it('el toque durante el go propio cuenta: al llegar su popstate la reserva se completa', () => {
    const n = enLaPosicionTres()
    cambia(false)
    cambia(true)
    n.toca()
    n.llegan()
    expect(n.posicion()).toBe(5)
    expect(alAtras).toHaveBeenCalledTimes(2)
  })

  it('sin toque durante el go propio, al llegar a la base la reserva se completa igual (posición 0)', () => {
    const n = enLaPosicionTres()
    cambia(false)
    cambia(true)
    n.llegan()
    expect(n.posicion()).toBe(5)
  })

  it('con el go propio terminado en la base y algo que deshacer, la reserva se completa sin un toque nuevo', () => {
    const n = enLaPosicionTres()
    n.toca()
    cambia(false)
    cambia(true)
    n.llegan()
    expect(n.posicion()).toBe(5)
  })

  it('el go propio llega a la base con un atrás de la persona antes: la app lo atiende solo una vez y no sale', () => {
    const n = enLaPosicionTres()
    cambia(false)
    n.llegan()
    expect(n.posicion()).toBe(0)
    expect(alAtras).toHaveBeenCalledTimes(2)
    expect(n.salio()).toBe(false)
  })

  it('al llegar a la base (por un atrás de la persona o por el go propio) la reserva se completa; en posición > 0 hace falta un toque', () => {
    const n = navegador()
    iniciar()
    hay = true
    n.toca()
    h.sincronizarElHistorial(true)
    for (let i = 0; i < 5; i++) n.atras()
    n.llegan()
    expect(n.posicion()).toBe(5)
    n.atras()
    n.atras()
    n.llegan()
    expect(n.posicion()).toBe(3)
    const antes = n.pushes()
    n.llegan()
    expect(n.pushes()).toBe(antes)
    cambia(false)
    cambia(true)
    n.llegan()
    expect(n.posicion()).toBe(5)
  })

  it('consumir la reserva olvida el toque: si el primer popstate llega en posición > 0, sin un toque nuevo no se agrega nada', () => {
    const n = navegador()
    iniciar()
    hay = true
    n.toca()
    h.sincronizarElHistorial(true)
    expect(n.posicion()).toBe(5)
    n.atras()
    cambia(false)
    cambia(true)
    const antes = n.pushes()
    n.llegan(1)
    expect(n.posicion()).toBe(4)
    expect(n.pushes()).toBe(antes)
    n.toca()
    expect(n.posicion()).toBe(5)
  })

  it('reteniendo, con nada que deshacer y posición > 0, ni sincronizar ni un toque consumen; al soltar y sincronizar sí', () => {
    const n = navegador()
    iniciar()
    hay = true
    n.toca()
    h.sincronizarElHistorial(true)
    retiene = true
    cambia(false)
    n.toca()
    cambia(false)
    expect(n.enVuelo()).toBe(0)
    retiene = false
    cambia(false)
    expect(n.enVuelo()).toBe(1)
    n.llegan()
    expect(n.posicion()).toBe(0)
  })

  it('con el go propio en vuelo, retener no rompe nada: no hay un segundo go y al llegar queda en la base', () => {
    const n = enLaPosicionTres()
    cambia(false)
    retiene = true
    cambia(false)
    n.toca()
    expect(n.enVuelo()).toBe(1)
    n.llegan()
    expect(n.posicion()).toBe(0)
    expect(n.salio()).toBe(false)
  })

  it('en la base la reserva se completa sin toque al arrancar, al sincronizar y tras un atrás a la base, aunque retenga', () => {
    retiene = true
    hay = true
    const n = navegador()
    iniciar()
    expect(n.posicion()).toBe(5)
    cambia(false)
    expect(n.posicion()).toBe(5)
    retiene = false
    cambia(false)
    n.llegan()
    expect(n.posicion()).toBe(0)
    cambia(true)
    expect(n.posicion()).toBe(5)
    for (let i = 0; i < 5; i++) n.atras()
    n.llegan()
    expect(n.posicion()).toBe(5)
  })

  it('un popstate a la misma posición no es un atrás de la persona', () => {
    const n = navegador([null, { menuEntradaExtra: 1 }, { menuEntradaExtra: 2 }])
    hay = true
    iniciar()
    n.popstate({ menuEntradaExtra: 2 })
    expect(alAtras).not.toHaveBeenCalled()
    n.popstate({ menuEntradaExtra: 1 })
    expect(alAtras).toHaveBeenCalledTimes(1)
  })

  it('el primer popstate, si no es un atrás a la base, no completa la reserva sin un toque', () => {
    const n = navegador([null, { menuEntradaExtra: 1 }, { menuEntradaExtra: 2 }])
    hay = true
    iniciar()
    n.popstate({ menuEntradaExtra: 3 })
    expect(n.pushes()).toBe(0)
  })

  it('solo un número positivo es una posición de la reserva', () => {
    const n = navegador([null, { menuEntradaExtra: '3' }])
    iniciar()
    expect(n.enVuelo()).toBe(0)
    dejar?.()
    const m = navegador([null, { menuEntradaExtra: -2 }])
    iniciar()
    expect(m.enVuelo()).toBe(0)
  })

  it('los toques se escuchan en captura y se dejan de escuchar en captura', () => {
    const n = navegador()
    iniciar()
    for (const tipo of ['click', 'pointerup', 'keydown']) {
      expect(n.oyentes[tipo]).toHaveLength(1)
      expect(n.oyentes[tipo][0].captura).toBe(true)
    }
    dejar?.()
    dejar = null
    expect(n.quitados.filter((q) => q.captura === true).map((q) => q.tipo).sort()).toEqual(['click', 'keydown', 'pointerup'])
    for (const tipo of ['click', 'pointerup', 'keydown']) expect(n.oyentes[tipo]).toHaveLength(0)
  })
})
