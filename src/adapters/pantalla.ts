/** Lo que la app hace con la ventana: el desplazamiento, el foco y lo fijo de arriba. */

export function alturaActual(): number {
  return window.scrollY
}

export function irALaAltura(y: number): void {
  window.scrollTo(0, y)
}

const comillas = (valor: string) => valor.replace(/["\\]/g, '\\$&')

/** Selector de un elemento marcado con `data-<atributo>="valor"`. */
export function marcado(atributo: string, valor: string): string {
  return `[data-${atributo}="${comillas(valor)}"]`
}

export function marcadoQueEmpieza(atributo: string, valor: string): string {
  return `[data-${atributo}^="${comillas(valor)}"]`
}

/** Mover el foco no desplaza la pantalla (S14): se usa preventScroll. */
export function enfocar(selector: string): boolean {
  const elemento = document.querySelector<HTMLElement>(selector)
  if (!elemento) return false
  elemento.focus({ preventScroll: true })
  return document.activeElement === elemento
}

/** S16: lleva el campo a la vista, entero, y le da el foco. Es el único movimiento de foco que desplaza la pantalla. */
export function llevarALaVistaYEnfocar(selector: string): boolean {
  const elemento = document.querySelector<HTMLElement>(selector)
  if (!elemento) return false
  elemento.scrollIntoView({ block: 'center' })
  elemento.focus({ preventScroll: true })
  return true
}

/** Llama con el valor de `data-vuelve` del último elemento tocado que lo tiene (a eso se vuelve el foco). */
export function alTocarAlgoQueSeRecuerda(alTocar: (valor: string) => void): () => void {
  const escuchar = (evento: MouseEvent) => {
    const origen = evento.target instanceof Element ? evento.target.closest<HTMLElement>('[data-vuelve]') : null
    if (origen?.dataset.vuelve) alTocar(origen.dataset.vuelve)
  }
  document.addEventListener('click', escuchar, true)
  return () => document.removeEventListener('click', escuchar, true)
}

/** Nada tiene el foco (el navegador lo pierde cuando se mueve el elemento que lo tenía). */
export function elFocoSePerdio(): boolean {
  return document.activeElement === null || document.activeElement === document.body
}

/** El campo con foco suelta el foco. */
export function soltarElFoco(): void {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
}

/** Llama cada vez que se desplaza la ventana. */
export function alDesplazarse(alDesplazar: () => void): () => void {
  addEventListener('scroll', alDesplazar, { passive: true })
  return () => removeEventListener('scroll', alDesplazar)
}
