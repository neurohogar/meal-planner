/** Llama cuando el navegador recupera la conexión o la persona vuelve a la app. */
export function alVolverALaApp(alVolver: () => void): () => void {
  const alVisible = () => {
    if (document.visibilityState === 'visible') alVolver()
  }
  addEventListener('online', alVolver)
  document.addEventListener('visibilitychange', alVisible)
  return () => {
    removeEventListener('online', alVolver)
    document.removeEventListener('visibilitychange', alVisible)
  }
}

export async function copiarAlPortapapeles(texto: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    return false
  }
}

const PANTALLA_ANCHA = '(min-width: 768px)'

/** S17, S18: la grilla se ve desde 768 px de ancho; por debajo, la lista. */
export function enPantallaAncha(): boolean {
  return matchMedia(PANTALLA_ANCHA).matches
}

/** Llama cuando la ventana pasa de angosta a ancha o al revés. */
export function alCambiarElAncho(alCambiar: (ancha: boolean) => void): () => void {
  const consulta = matchMedia(PANTALLA_ANCHA)
  const escuchar = () => alCambiar(consulta.matches)
  consulta.addEventListener('change', escuchar)
  return () => consulta.removeEventListener('change', escuchar)
}
