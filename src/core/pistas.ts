import {
  ELEGIR_LA_PRIMERA_COMIDA,
  ENTRADA_DESTACADO,
  ENTRADA_TEXTO,
  GRUPO_LISTO,
  GRUPO_LISTO_TEXTO,
  INVITACION_DESTACADO,
  INVITACION_TEXTO,
  PISTA_DEL_CALENDARIO,
} from './textos'

/** Lo que el dispositivo sabe de las recetas del grupo, y si hay conexión (S8, S10). */
export interface RecetasConocidas<R> {
  /** Las recetas del grupo, leídas o guardadas en el dispositivo. */
  recetas: readonly R[]
  /** Si ya se leyeron o hay guardadas en el dispositivo: hasta entonces no se sabe si el grupo tiene recetas. */
  sabidas: boolean
  conConexion: boolean
}

/** S8: que el grupo no tiene recetas se sabe recién cuando las recetas se leyeron o están guardadas. */
export function sinRecetasSabido({ recetas, sabidas }: RecetasConocidas<unknown>): boolean {
  return sabidas && recetas.length === 0
}

/** Dos textos arriba de un botón o de una pantalla: el primero se ve destacado. */
export interface TextosDestacados {
  destacado: string
  texto: string
}

/** S1, S2, S3: los textos de la entrada según haya una invitación pendiente; no dependen de si el link sirve ni de una entrada fallida. */
export function textosDeLaEntrada(invitacionPendiente: boolean): TextosDestacados {
  return invitacionPendiente
    ? { destacado: INVITACION_DESTACADO, texto: INVITACION_TEXTO }
    : { destacado: ENTRADA_DESTACADO, texto: ENTRADA_TEXTO }
}

/** La pista de la pantalla del grupo: sus dos textos y el botón que abre la pestaña Calendario. */
export interface PistaDelGrupo extends TextosDestacados {
  boton: string
}

const seVenLasPistasDeArriba = (conocidas: RecetasConocidas<unknown>): boolean =>
  sinRecetasSabido(conocidas) && conocidas.conConexion

/** S4, S8, S10: la pista de la pantalla del grupo si se sabe que no tiene recetas y hay conexión; si no, null. */
export function pistaDelGrupo(conocidas: RecetasConocidas<unknown>): PistaDelGrupo | null {
  if (!seVenLasPistasDeArriba(conocidas)) return null
  return { destacado: GRUPO_LISTO, texto: GRUPO_LISTO_TEXTO, boton: ELEGIR_LA_PRIMERA_COMIDA }
}

/**
 * S11, S8, S10: la pista del calendario, en cualquier mes, si se sabe que el grupo no tiene recetas y hay conexión; si no,
 * null. Un mes sin días («Sin conexión no se puede ver este mes.») solo se da sin conexión, así que ahí tampoco se ve.
 */
export function pistaDelCalendario(conocidas: RecetasConocidas<unknown>): string | null {
  return seVenLasPistasDeArriba(conocidas) ? PISTA_DEL_CALENDARIO : null
}
