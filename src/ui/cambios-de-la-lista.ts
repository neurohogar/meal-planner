/**
 * S27: lo que cambia una persona en el calendario o en las recetas puede dejar un ítem con otra cantidad visible. Quien
 * hace el cambio avisa acá cuando la base lo confirmó, y Compras revisa los tildes de todo el grupo, tenga o no la
 * pestaña abierta. Es un módulo aparte para que calendario y recetas no dependan de Compras.
 */
let alCambiar: (() => void) | null = null

export function alCambiarLoQueAlimentaLaLista(accion: () => void): void {
  alCambiar = accion
}

export function avisarQueCambioLaLista(): void {
  alCambiar?.()
}
