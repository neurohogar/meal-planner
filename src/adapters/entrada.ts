import { supabase } from './supabase'

export interface Sesion {
  personaId: string
}

function aSesion(s: { user: { id: string } } | null): Sesion | null {
  return s ? { personaId: s.user.id } : null
}

const CLAVE_DE_SESION = /^sb-.+-auth-token$/

/** Las claves donde Supabase guarda la sesión de este dispositivo. */
function clavesDeLaSesion(): string[] {
  try {
    const claves: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const clave = localStorage.key(i)
      if (clave !== null && CLAVE_DE_SESION.test(clave)) claves.push(clave)
    }
    return claves
  } catch {
    return []
  }
}

interface SesionGuardada {
  access_token?: string
  user?: { id?: string }
}

function leerLaSesionGuardada(): SesionGuardada | null {
  for (const clave of clavesDeLaSesion()) {
    try {
      const sesion = JSON.parse(localStorage.getItem(clave) ?? 'null') as SesionGuardada | null
      if (sesion?.user?.id) return sesion
    } catch {
      // Una sesión ilegible no es una sesión.
    }
  }
  return null
}

/**
 * La sesión que este dispositivo tiene guardada, sin llamar a Supabase: leerla no espera la red ni cierra nada.
 * Sirve para abrir la app sin conexión y para saber, sin esperar, de quién es lo guardado.
 */
export function sesionGuardada(): Sesion | null {
  const sesion = leerLaSesionGuardada()
  return sesion?.user?.id ? { personaId: sesion.user.id } : null
}

/** El error de Supabase por no llegar a la red (o a un servidor caído), que no dice nada sobre la sesión. */
const esFalloDeRed = (error: { name?: string } | null): boolean => error?.name === 'AuthRetryableFetchError'

/**
 * La sesión de este dispositivo. Sin conexión no se pregunta a Supabase (renovar un token vencido reintenta durante unos
 * 30 segundos): vale la guardada. Con conexión, un refresco que no llegó por la red tampoco cierra la sesión; solo uno
 * que Supabase rechazó la deja sin sesión (S29).
 */
export async function sesionActual(): Promise<Sesion | null> {
  if (!navigator.onLine) return sesionGuardada()
  const { data, error } = await supabase.auth.getSession()
  if (data.session) return aSesion(data.session)
  return esFalloDeRed(error) ? sesionGuardada() : null
}

/**
 * Avisa cada vez que cambia quién tiene la sesión abierta en este dispositivo. Una sesión que no se pudo renovar por la
 * red (Supabase avisa `INITIAL_SESSION` sin sesión) no es una sesión cerrada: sigue la guardada. Solo `SIGNED_OUT`, o no
 * tener ninguna guardada, es no tener sesión.
 */
export function alCambiarLaSesion(escuchar: (sesion: Sesion | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((evento, session) => {
    const sesion = session ? aSesion(session) : evento === 'SIGNED_OUT' ? null : sesionGuardada()
    // Sin llamar a Supabase desde adentro del callback: se difiere.
    setTimeout(() => escuchar(sesion), 0)
  })
  return () => data.subscription.unsubscribe()
}

/** Va a Google y vuelve a la misma app. Devuelve false si no se pudo empezar. */
export async function entrarConGoogle(): Promise<boolean> {
  // Sin conexión no hay a dónde ir: se queda en la pantalla de entrada, con la invitación guardada.
  if (!navigator.onLine) return false
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: location.origin + import.meta.env.BASE_URL },
    })
    return !error
  } catch {
    return false
  }
}

export async function entrarConClave(email: string, clave: string): Promise<boolean> {
  try {
    const { error } = await supabase.auth.signInWithPassword({ email, password: clave })
    return !error
  } catch {
    return false
  }
}

/**
 * S3, S18: cierra solo la sesión de este dispositivo, también sin conexión: la sesión guardada se saca primero y sin
 * esperar la red; avisar a Supabase para que la revoque se intenta después y, si no llega, no importa.
 */
export async function cerrarSesion(): Promise<boolean> {
  const sesion = leerLaSesionGuardada()
  try {
    for (const clave of clavesDeLaSesion()) localStorage.removeItem(clave)
    // Sin esperar: con la sesión ya sacada, esto solo avisa a las otras pestañas.
    void supabase.auth.signOut({ scope: 'local' }).catch(() => {})
    if (sesion?.access_token) void supabase.auth.admin.signOut(sesion.access_token, 'local').catch(() => {})
    return true
  } catch {
    return false
  }
}

/** Google devuelve `error=` en la URL si se cancela o falla la entrada. Se lo saca de la barra. */
export function huboErrorDeEntradaEnLaUrl(): boolean {
  const url = new URL(location.href)
  const hash = new URLSearchParams(url.hash.replace(/^#/, ''))
  const hubo = url.searchParams.has('error') || url.searchParams.has('error_description') || hash.has('error') || hash.has('error_description')
  if (hubo) {
    url.searchParams.delete('error')
    url.searchParams.delete('error_code')
    url.searchParams.delete('error_description')
    url.hash = ''
    history.replaceState(null, '', url)
  }
  return hubo
}
