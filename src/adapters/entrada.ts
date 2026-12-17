import { supabase } from './supabase'

export interface Sesion {
  personaId: string
}

function aSesion(s: { user: { id: string } } | null): Sesion | null {
  return s ? { personaId: s.user.id } : null
}

export async function sesionActual(): Promise<Sesion | null> {
  const { data } = await supabase.auth.getSession()
  return aSesion(data.session)
}

/** Avisa cada vez que cambia quién tiene la sesión abierta en este dispositivo. */
export function alCambiarLaSesion(escuchar: (sesion: Sesion | null) => void): () => void {
  const { data } = supabase.auth.onAuthStateChange((_evento, session) => {
    // Sin llamar a Supabase desde adentro del callback: se difiere.
    setTimeout(() => escuchar(aSesion(session)), 0)
  })
  return () => data.subscription.unsubscribe()
}

/** Va a Google y vuelve a la misma app. Devuelve false si no se pudo empezar. */
export async function entrarConGoogle(): Promise<boolean> {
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

/** S3: cierra solo la sesión de este dispositivo. */
export async function cerrarSesion(): Promise<boolean> {
  try {
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    return !error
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
