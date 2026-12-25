import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
let c: typeof import('../../src/ui/conexion.svelte')
let ErrorDeRed: typeof import('../../src/adapters/errores').ErrorDeRed

beforeEach(async () => {
  vi.useFakeTimers()
  vi.resetModules()
  c = await import('../../src/ui/conexion.svelte')
  ;({ ErrorDeRed } = await import('../../src/adapters/errores'))
})
afterEach(() => vi.useRealTimers())

describe('ui/conexion', () => {
  it('con conexión, todo está prendido; sin conexión se apagan los controles que cambian algo (S16)', () => {
    expect(c.conConexion()).toBe(true)
    expect(c.prendido('agregar-receta')).toBe(true)
    c.conexionEstado.dispositivoSinConexion = true
    expect(c.conConexion()).toBe(false)
    expect(c.prendido('agregar-receta')).toBe(false)
    expect(c.prendido('tildar')).toBe(true)
    expect(c.prendido('cerrar-sesion')).toBe(true)
    expect(c.prendido('crear-grupo')).toBe(true)
  })

  it('una lectura que falla por la red deja sin conexión; una respuesta rechazada, no (S1)', () => {
    expect(c.marcarFalloDeLaRed(new Error('rechazada'))).toBe(false)
    expect(c.conConexion()).toBe(true)
    expect(c.marcarFalloDeLaRed(new ErrorDeRed('sin red'))).toBe(true)
    expect(c.conConexion()).toBe(false)
    c.marcarLecturaOk()
    expect(c.conConexion()).toBe(true)
  })

  it('si la señal vuelve sin evento «online», reintenta solo, cada vez más espaciado y de a un pedido', async () => {
    const leer = vi.fn().mockRejectedValue(new ErrorDeRed('sin red'))
    c.alReintentarLaLectura(async () => {
      try {
        await leer()
      } catch (error) {
        c.marcarFalloDeLaRed(error)
      }
    })
    c.marcarFalloDeLaRed(new ErrorDeRed('sin red'))
    await vi.advanceTimersByTimeAsync(1999)
    expect(leer).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(leer).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(3999)
    expect(leer).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1)
    expect(leer).toHaveBeenCalledTimes(2)
    // Con más fallas no pasa de uno cada 8 segundos.
    await vi.advanceTimersByTimeAsync(60_000)
    expect(leer.mock.calls.length).toBeLessThanOrEqual(2 + 8)
    // Cuando una lectura llega, deja de reintentar y la app vuelve a tener conexión.
    leer.mockResolvedValue(undefined)
    await vi.advanceTimersByTimeAsync(8000)
    c.marcarLecturaOk()
    const llamadas = leer.mock.calls.length
    await vi.advanceTimersByTimeAsync(60_000)
    expect(leer).toHaveBeenCalledTimes(llamadas)
    expect(c.conConexion()).toBe(true)
  })

  it('con el dispositivo sin conexión no reintenta ni pide nada', async () => {
    const leer = vi.fn()
    c.alReintentarLaLectura(leer)
    c.conexionEstado.dispositivoSinConexion = true
    c.marcarFalloDeLaRed(new ErrorDeRed('sin red'))
    await vi.advanceTimersByTimeAsync(60_000)
    expect(leer).not.toHaveBeenCalled()
    expect(c.puedeLeer()).toBe(false)
  })
})

describe('ui/conexion: lo que dice el navegador', () => {
  const cargar = async (navegador: unknown, escuchas?: Map<string, () => void>) => {
    vi.resetModules()
    vi.stubGlobal('navigator', navegador)
    if (escuchas) vi.stubGlobal('addEventListener', (tipo: string, f: () => void) => escuchas.set(tipo, f))
    return await import('../../src/ui/conexion.svelte')
  }
  afterEach(() => vi.unstubAllGlobals())

  it('empieza sin conexión solo si el dispositivo dice que no la tiene', async () => {
    expect((await cargar({ onLine: false })).conexionEstado.dispositivoSinConexion).toBe(true)
    expect((await cargar({ onLine: true })).conexionEstado.dispositivoSinConexion).toBe(false)
    expect((await cargar({})).conexionEstado.dispositivoSinConexion).toBe(false)
    expect((await cargar(undefined)).conexionEstado.dispositivoSinConexion).toBe(false)
  })

  it('«offline» y «online» del navegador cambian si hay conexión, y «offline» cancela el reintento que estaba programado', async () => {
    const escuchas = new Map<string, () => void>()
    const modulo = await cargar({ onLine: true }, escuchas)
    const { ErrorDeRed } = await import('../../src/adapters/errores')
    const leer = vi.fn().mockResolvedValue(undefined)
    modulo.alReintentarLaLectura(leer)
    modulo.marcarFalloDeLaRed(new ErrorDeRed('sin red'))
    escuchas.get('offline')!()
    expect(modulo.conexionEstado.dispositivoSinConexion).toBe(true)
    await vi.advanceTimersByTimeAsync(60_000)
    expect(leer).not.toHaveBeenCalled()
    escuchas.get('online')!()
    expect(modulo.conexionEstado.dispositivoSinConexion).toBe(false)
  })

  it('«offline» sin reintento programado no rompe', async () => {
    const escuchas = new Map<string, () => void>()
    const modulo = await cargar({ onLine: true }, escuchas)
    expect(() => escuchas.get('offline')!()).not.toThrow()
    expect(modulo.conexionEstado.dispositivoSinConexion).toBe(true)
  })

  it('«online» vuelve a empezar la espera del reintento desde 2 segundos', async () => {
    const escuchas = new Map<string, () => void>()
    const modulo = await cargar({ onLine: true }, escuchas)
    const { ErrorDeRed } = await import('../../src/adapters/errores')
    const leer = vi.fn().mockRejectedValue(new ErrorDeRed('sin red'))
    modulo.alReintentarLaLectura(async () => {
      try {
        await leer()
      } catch (error) {
        modulo.marcarFalloDeLaRed(error)
      }
    })
    modulo.marcarFalloDeLaRed(new ErrorDeRed('sin red'))
    await vi.advanceTimersByTimeAsync(2000)
    await vi.advanceTimersByTimeAsync(4000)
    expect(leer).toHaveBeenCalledTimes(2)
    escuchas.get('online')!()
    await vi.advanceTimersByTimeAsync(8000)
    expect(leer).toHaveBeenCalledTimes(3)
    // Después de «online» la espera empezó de nuevo: el siguiente es a los 2 segundos, no a los 8.
    await vi.advanceTimersByTimeAsync(2000)
    expect(leer).toHaveBeenCalledTimes(4)
  })
})
