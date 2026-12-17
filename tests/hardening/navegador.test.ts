import { afterEach, describe, expect, it, vi } from 'vitest'
import { alVolverALaApp, copiarAlPortapapeles } from '../../src/adapters/navegador'

afterEach(() => vi.unstubAllGlobals())

function entorno(visibilidad: string) {
  const win = new EventTarget()
  const doc = Object.assign(new EventTarget(), { visibilityState: visibilidad })
  vi.stubGlobal('addEventListener', win.addEventListener.bind(win))
  vi.stubGlobal('removeEventListener', win.removeEventListener.bind(win))
  vi.stubGlobal('document', doc)
  return { win, doc }
}

describe('adapters/navegador', () => {
  it('avisa al volver la conexión y al volverse visible, y no si queda oculta', () => {
    const { win, doc } = entorno('visible')
    const alVolver = vi.fn()
    alVolverALaApp(alVolver)
    win.dispatchEvent(new Event('online'))
    expect(alVolver).toHaveBeenCalledTimes(1)
    doc.dispatchEvent(new Event('visibilitychange'))
    expect(alVolver).toHaveBeenCalledTimes(2)
    doc.visibilityState = 'hidden'
    doc.dispatchEvent(new Event('visibilitychange'))
    expect(alVolver).toHaveBeenCalledTimes(2)
  })

  it('la función devuelta deja de escuchar los dos eventos', () => {
    const { win, doc } = entorno('visible')
    const alVolver = vi.fn()
    const dejar = alVolverALaApp(alVolver)
    expect(typeof dejar).toBe('function')
    dejar()
    win.dispatchEvent(new Event('online'))
    doc.dispatchEvent(new Event('visibilitychange'))
    expect(alVolver).not.toHaveBeenCalled()
  })

  it('copia el texto y devuelve true', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    expect(await copiarAlPortapapeles('hola')).toBe(true)
    expect(writeText).toHaveBeenCalledWith('hola')
  })

  it('devuelve false si el portapapeles falla', async () => {
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('no')) } })
    expect(await copiarAlPortapapeles('hola')).toBe(false)
  })
})
