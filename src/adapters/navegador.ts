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
