const CLAVE = 'menu.invitacion'

/** Arma el link de invitación a partir del código vigente. */
export function linkDeInvitacion(codigo: string): string {
  return `${location.origin}${import.meta.env.BASE_URL}?unirse=${encodeURIComponent(codigo)}`
}

/** Si la URL trae `?unirse=`, guarda la invitación y la saca de la barra. Sobrevive a la ida a Google. */
export function guardarInvitacionDeLaUrl(): void {
  const url = new URL(location.href)
  const codigo = url.searchParams.get('unirse')
  if (codigo === null) return
  if (codigo !== '') localStorage.setItem(CLAVE, codigo)
  url.searchParams.delete('unirse')
  history.replaceState(null, '', url)
}

export function invitacionPendiente(): string | null {
  return localStorage.getItem(CLAVE)
}

export function descartarInvitacion(): void {
  localStorage.removeItem(CLAVE)
}
