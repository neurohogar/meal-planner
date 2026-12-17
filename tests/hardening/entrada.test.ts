import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const auth = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signInWithOAuth: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
}))
vi.mock('../../src/adapters/supabase', () => ({ supabase: { auth } }))

import {
  alCambiarLaSesion,
  cerrarSesion,
  entrarConClave,
  entrarConGoogle,
  huboErrorDeEntradaEnLaUrl,
  sesionActual,
} from '../../src/adapters/entrada'

beforeEach(() => vi.clearAllMocks())
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('adapters/entrada', () => {
  it('sesionActual devuelve la persona o null', async () => {
    auth.getSession.mockResolvedValueOnce({ data: { session: { user: { id: 'p1' } } } })
    expect(await sesionActual()).toEqual({ personaId: 'p1' })
    auth.getSession.mockResolvedValueOnce({ data: { session: null } })
    expect(await sesionActual()).toBeNull()
  })

  it('alCambiarLaSesion avisa diferido y devuelve cómo dejar de escuchar', () => {
    vi.useFakeTimers()
    const unsubscribe = vi.fn()
    auth.onAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe } } })
    const escuchar = vi.fn()
    const dejar = alCambiarLaSesion(escuchar)
    const callback = auth.onAuthStateChange.mock.calls[0][0]
    callback('SIGNED_IN', { user: { id: 'p2' } })
    expect(escuchar).not.toHaveBeenCalled()
    vi.runAllTimers()
    expect(escuchar).toHaveBeenCalledWith({ personaId: 'p2' })
    callback('SIGNED_OUT', null)
    vi.runAllTimers()
    expect(escuchar).toHaveBeenLastCalledWith(null)
    expect(unsubscribe).not.toHaveBeenCalled()
    dejar()
    expect(unsubscribe).toHaveBeenCalledTimes(1)
  })

  it('entrarConGoogle vuelve a la misma app y devuelve true/false', async () => {
    vi.stubGlobal('location', { origin: 'https://app.test' })
    auth.signInWithOAuth.mockResolvedValueOnce({ error: null })
    expect(await entrarConGoogle()).toBe(true)
    expect(auth.signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: `https://app.test${import.meta.env.BASE_URL}` },
    })
    auth.signInWithOAuth.mockResolvedValueOnce({ error: new Error('x') })
    expect(await entrarConGoogle()).toBe(false)
    auth.signInWithOAuth.mockRejectedValueOnce(new Error('red'))
    expect(await entrarConGoogle()).toBe(false)
  })

  it('entrarConClave pasa email y clave y devuelve true/false', async () => {
    auth.signInWithPassword.mockResolvedValueOnce({ error: null })
    expect(await entrarConClave('a@b.c', 'k')).toBe(true)
    expect(auth.signInWithPassword).toHaveBeenCalledWith({ email: 'a@b.c', password: 'k' })
    auth.signInWithPassword.mockResolvedValueOnce({ error: new Error('x') })
    expect(await entrarConClave('a@b.c', 'k')).toBe(false)
    auth.signInWithPassword.mockRejectedValueOnce(new Error('red'))
    expect(await entrarConClave('a@b.c', 'k')).toBe(false)
  })

  it('cerrarSesion cierra solo la de este dispositivo', async () => {
    auth.signOut.mockResolvedValueOnce({ error: null })
    expect(await cerrarSesion()).toBe(true)
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' })
    auth.signOut.mockResolvedValueOnce({ error: new Error('x') })
    expect(await cerrarSesion()).toBe(false)
    auth.signOut.mockRejectedValueOnce(new Error('red'))
    expect(await cerrarSesion()).toBe(false)
  })

  describe('huboErrorDeEntradaEnLaUrl', () => {
    let replaceState: ReturnType<typeof vi.fn>
    const en = (href: string) => {
      vi.stubGlobal('location', { href })
      replaceState = vi.fn()
      vi.stubGlobal('history', { replaceState })
    }

    it.each([
      ['https://a.test/?error=access_denied'],
      ['https://a.test/?error_description=x'],
      ['https://a.test/#error=access_denied'],
      ['https://a.test/#error_description=x'],
    ])('detecta el error en %s y limpia la barra', (href) => {
      en(href)
      expect(huboErrorDeEntradaEnLaUrl()).toBe(true)
      expect(replaceState).toHaveBeenCalledTimes(1)
      expect(String(replaceState.mock.calls[0][2])).toBe('https://a.test/')
    })

    it('saca error, error_code y error_description y deja el resto', () => {
      en('https://a.test/?error=a&error_code=b&error_description=c&otro=1#error=z')
      expect(huboErrorDeEntradaEnLaUrl()).toBe(true)
      expect(String(replaceState.mock.calls[0][2])).toBe('https://a.test/?otro=1')
    })

    it('sin error devuelve false y no toca la barra', () => {
      en('https://a.test/?otro=1#algo=2')
      expect(huboErrorDeEntradaEnLaUrl()).toBe(false)
      expect(replaceState).not.toHaveBeenCalled()
    })
  })
})
