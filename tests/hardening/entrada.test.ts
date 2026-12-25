import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const auth = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signInWithOAuth: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  admin: { signOut: vi.fn() },
}))
vi.mock('../../src/adapters/supabase', () => ({ supabase: { auth } }))

import {
  alCambiarLaSesion,
  cerrarSesion,
  entrarConClave,
  entrarConGoogle,
  huboErrorDeEntradaEnLaUrl,
  sesionActual,
  sesionGuardada,
} from '../../src/adapters/entrada'

/** Un localStorage de mentira con la API de verdad (length, key, getItem, setItem, removeItem). */
function almacenamiento(inicial: Record<string, string> = {}) {
  const datos = new Map(Object.entries(inicial))
  return {
    datos,
    get length() {
      return datos.size
    },
    key: (i: number) => [...datos.keys()][i] ?? null,
    getItem: (clave: string) => datos.get(clave) ?? null,
    setItem: (clave: string, valor: string) => void datos.set(clave, valor),
    removeItem: (clave: string) => void datos.delete(clave),
  }
}
const SESION = JSON.stringify({ access_token: 'jwt', refresh_token: 'r', user: { id: 'p1' } })
const conectado = (onLine = true) => vi.stubGlobal('navigator', { onLine })

beforeEach(() => {
  vi.clearAllMocks()
  conectado()
  vi.stubGlobal('localStorage', almacenamiento())
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('adapters/entrada', () => {
  it('sesionActual devuelve la persona o null', async () => {
    auth.getSession.mockResolvedValueOnce({ data: { session: { user: { id: 'p1' } } } })
    expect(await sesionActual()).toEqual({ personaId: 'p1' })
    auth.getSession.mockResolvedValueOnce({ data: { session: null }, error: null })
    expect(await sesionActual()).toBeNull()
  })

  it('sesionGuardada lee la sesión que Supabase guardó, sin llamarlo, y no confunde otras claves', () => {
    vi.stubGlobal(
      'localStorage',
      almacenamiento({ 'sb-abc-auth-token-user': '{"user":{"id":"otra"}}', 'sb-abc-auth-token': SESION, 'menu.invitacion': 'x' }),
    )
    expect(sesionGuardada()).toEqual({ personaId: 'p1' })
    expect(auth.getSession).not.toHaveBeenCalled()
    vi.stubGlobal('localStorage', almacenamiento({ 'sb-abc-auth-token': 'no es json' }))
    expect(sesionGuardada()).toBeNull()
    vi.stubGlobal('localStorage', almacenamiento())
    expect(sesionGuardada()).toBeNull()
  })

  it('sin conexión la sesión es la guardada y no se espera a Supabase (renovar un token vencido sin red tarda)', async () => {
    conectado(false)
    vi.stubGlobal('localStorage', almacenamiento({ 'sb-abc-auth-token': SESION }))
    expect(await sesionActual()).toEqual({ personaId: 'p1' })
    expect(auth.getSession).not.toHaveBeenCalled()
  })

  it('un refresco que no llegó por la red no cierra la sesión; uno que Supabase rechazó, sí', async () => {
    vi.stubGlobal('localStorage', almacenamiento({ 'sb-abc-auth-token': SESION }))
    auth.getSession.mockResolvedValueOnce({ data: { session: null }, error: { name: 'AuthRetryableFetchError' } })
    expect(await sesionActual()).toEqual({ personaId: 'p1' })
    auth.getSession.mockResolvedValueOnce({ data: { session: null }, error: { name: 'AuthApiError' } })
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
    // Supabase avisa «INITIAL_SESSION» sin sesión cuando no pudo renovarla por la red: sigue la guardada.
    vi.stubGlobal('localStorage', almacenamiento({ 'sb-abc-auth-token': SESION }))
    callback('INITIAL_SESSION', null)
    vi.runAllTimers()
    expect(escuchar).toHaveBeenLastCalledWith({ personaId: 'p1' })
    // Y sin ninguna guardada, no hay sesión.
    vi.stubGlobal('localStorage', almacenamiento())
    callback('INITIAL_SESSION', null)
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

  it('sin conexión «Entrar con Google» falla sin ir a ningún lado', async () => {
    conectado(false)
    expect(await entrarConGoogle()).toBe(false)
    expect(auth.signInWithOAuth).not.toHaveBeenCalled()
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

  it('cerrarSesion saca la sesión de este dispositivo sin esperar la red, también sin conexión', async () => {
    conectado(false)
    const almacen = almacenamiento({ 'sb-abc-auth-token': SESION, 'sb-abc-auth-token-code-verifier': 'v', 'menu.invitacion': 'x' })
    vi.stubGlobal('localStorage', almacen)
    // Supabase no responde (sin red, renovando un token vencido): cerrar no espera.
    auth.signOut.mockReturnValue(new Promise(() => {}))
    auth.admin.signOut.mockReturnValue(new Promise(() => {}))
    expect(await cerrarSesion()).toBe(true)
    expect(sesionGuardada()).toBeNull()
    expect([...almacen.datos.keys()]).toEqual(['sb-abc-auth-token-code-verifier', 'menu.invitacion'])
    expect(auth.signOut).toHaveBeenCalledWith({ scope: 'local' })
    // Se intenta que Supabase revoque la sesión, y si no llega no importa.
    expect(auth.admin.signOut).toHaveBeenCalledWith('jwt', 'local')
  })

  it('cerrarSesion no falla porque Supabase falle', async () => {
    vi.stubGlobal('localStorage', almacenamiento({ 'sb-abc-auth-token': SESION }))
    auth.signOut.mockRejectedValue(new Error('red'))
    auth.admin.signOut.mockRejectedValue(new Error('red'))
    expect(await cerrarSesion()).toBe(true)
    expect(sesionGuardada()).toBeNull()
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

describe('adapters/entrada: sesionGuardada con un localStorage que no se puede leer', () => {
  it('no es una sesión (null), no un error', () => {
    vi.stubGlobal('localStorage', {
      get length(): number {
        throw new Error('bloqueado')
      },
    })
    expect(sesionGuardada()).toBeNull()
  })
})
