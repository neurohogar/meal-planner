import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RESERVA, escucharElAtras, sincronizarElHistorial } from './historial'

/** Un navegador falso: entradas de historial, popstate y toques. */
function navegadorFalso(estadoInicial: unknown = null) {
  const entradas: unknown[] = [null, estadoInicial].filter((e, i) => i === 0 || e !== null)
  let indice = entradas.length - 1
  const oyentes: Record<string, ((e: unknown) => void)[]> = {}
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
      // Ir más atrás de la base es salir de la app: queda anotado en vez de taparlo.
      if (indice + d < 0) salio = true
      indice = Math.max(0, Math.min(entradas.length - 1, indice + d))
      emitir('popstate', { state: entradas[indice] })
    },
    back() {
      history.go(-1)
    },
  }
  function emitir(tipo: string, evento: unknown) {
    for (const o of [...(oyentes[tipo] ?? [])]) o(evento)
  }
  vi.stubGlobal('history', history)
  vi.stubGlobal('addEventListener', (tipo: string, f: (e: unknown) => void) => (oyentes[tipo] ??= []).push(f))
  vi.stubGlobal('removeEventListener', (tipo: string, f: (e: unknown) => void) => {
    oyentes[tipo] = (oyentes[tipo] ?? []).filter((o) => o !== f)
  })
  return {
    posicion: () => indice,
    pushes: () => pushes,
    salio: () => salio,
    toca: () => emitir('click', {}),
    atras: () => history.go(-1),
    adelante: () => history.go(1),
  }
}

describe('historial: reserva de entradas', () => {
  let hay = false
  let alAtras: ReturnType<typeof vi.fn<() => void>>
  let dejar: (() => void) | null = null
  const iniciar = () => {
    dejar = escucharElAtras({ hayAlgoQueDeshacer: () => hay, alAtras, retener: () => false })
  }
  beforeEach(() => {
    hay = false
    alAtras = vi.fn()
  })
  afterEach(() => {
    dejar?.()
    dejar = null
    vi.unstubAllGlobals()
  })

  it('en la base completa la reserva sin un toque, desde el arranque y desde sincronizar', () => {
    const n = navegadorFalso()
    hay = true
    iniciar()
    expect(n.pushes()).toBe(RESERVA)
    dejar?.()
    const m = navegadorFalso()
    hay = false
    iniciar()
    expect(m.pushes()).toBe(0)
    hay = true
    sincronizarElHistorial(true)
    expect(m.pushes()).toBe(RESERVA)
  })

  it('con la posición mayor que 0 sin un toque no agrega nada; con un toque completa', () => {
    const n = navegadorFalso({ menuEntradaExtra: 2 })
    hay = true
    iniciar()
    expect(n.pushes()).toBe(0)
    n.toca()
    expect(n.pushes()).toBe(RESERVA - 2)
  })

  it('un atrás de la persona llama a la app una vez y no agrega entradas; el próximo toque completa', () => {
    const n = navegadorFalso()
    iniciar()
    hay = true
    n.toca()
    sincronizarElHistorial(true)
    const antes = n.pushes()
    n.atras()
    expect(alAtras).toHaveBeenCalledTimes(1)
    expect(n.pushes()).toBe(antes)
    n.atras()
    expect(alAtras).toHaveBeenCalledTimes(2)
    expect(n.pushes()).toBe(antes)
    n.toca()
    sincronizarElHistorial(true)
    expect(n.posicion()).toBe(RESERVA)
  })

  it('tras un atrás que llega a la base con algo que deshacer, completa la reserva sin un toque', () => {
    const n = navegadorFalso()
    iniciar()
    hay = true
    n.toca()
    sincronizarElHistorial(true)
    for (let i = 0; i < RESERVA; i++) n.atras()
    expect(n.posicion()).toBe(RESERVA)
    expect(n.pushes()).toBe(RESERVA * 2)
  })

  it('un toque y seis atrás con algo que deshacer: la app actúa las seis veces y nunca se sale', () => {
    const n = navegadorFalso()
    iniciar()
    hay = true
    n.toca()
    sincronizarElHistorial(true)
    for (let i = 0; i < 6; i++) n.atras()
    expect(alAtras).toHaveBeenCalledTimes(6)
    expect(n.salio()).toBe(false)
  })

  it('cuando no hay nada que deshacer consume lo que sobra de una vez, sin llamar a la app', () => {
    const n = navegadorFalso()
    iniciar()
    hay = true
    n.toca()
    sincronizarElHistorial(true)
    hay = false
    sincronizarElHistorial(false)
    expect(n.posicion()).toBe(0)
    expect(alAtras).not.toHaveBeenCalled()
  })

  it('al llegar a la base con un atrás de la persona, la app también actúa una vez', () => {
    const n = navegadorFalso({ menuEntradaExtra: 1 })
    hay = true
    iniciar()
    expect(n.posicion()).toBe(1)
    n.atras()
    expect(alAtras).toHaveBeenCalledTimes(1)
  })

  it('un adelante solo actualiza la posición', () => {
    const n = navegadorFalso()
    iniciar()
    hay = true
    n.toca()
    sincronizarElHistorial(true)
    n.atras()
    alAtras.mockClear()
    n.adelante()
    expect(alAtras).not.toHaveBeenCalled()
  })

  it('una recarga con la reserva puesta y nada que deshacer la consume', () => {
    const n = navegadorFalso({ menuEntradaExtra: 3 })
    expect(n.posicion()).toBe(1)
    iniciar()
    expect(n.posicion()).toBe(0)
    expect(alAtras).not.toHaveBeenCalled()
  })

  it('un toque durante la salida propia cuenta para completar la reserva de la pantalla nueva', () => {
    const n = navegadorFalso()
    iniciar()
    hay = true
    n.toca()
    sincronizarElHistorial(true)
    hay = false
    sincronizarElHistorial(false)
    hay = true
    n.toca()
    sincronizarElHistorial(true)
    expect(n.posicion()).toBe(RESERVA)
  })
})

describe('historial: retener la reserva mientras algo se guarda', () => {
  afterEach(() => vi.unstubAllGlobals())
  it('con retener en true no consume; al soltarlo y sincronizar, sí', () => {
    const n = navegadorFalso()
    let hay = true
    let retiene = false
    const dejar = escucharElAtras({ hayAlgoQueDeshacer: () => hay, alAtras: () => {}, retener: () => retiene })
    expect(n.posicion()).toBe(RESERVA)
    hay = false
    retiene = true
    sincronizarElHistorial(false)
    expect(n.posicion()).toBe(RESERVA)
    hay = true
    retiene = false
    sincronizarElHistorial(true)
    expect(n.posicion()).toBe(RESERVA)
    hay = false
    sincronizarElHistorial(false)
    expect(n.posicion()).toBe(0)
    dejar()
  })
})
