/** S7: línea de la pantalla sin grupo. */
export const COMO_SUMARSE = 'Para sumarte a un grupo que ya existe, abrí su link de invitación.'

/** S4: la entrada con Google se canceló o falló. */
export const ENTRADA_FALLIDA = 'No se pudo entrar. Probá de nuevo.'

/** S4: falló cualquier otra acción y no cambió nada. */
export const ACCION_FALLIDA = 'Algo falló y no se cambió nada. Probá de nuevo.'

/** S8: nombre vacío o de solo espacios. */
export const ERROR_NOMBRE_VACIO = 'Poné un nombre para el grupo.'

/** S8: nombre de más de 40 caracteres. */
export const ERROR_NOMBRE_LARGO = 'El nombre puede tener hasta 40 caracteres.'

/** S21, S22: link inexistente, reemplazado o de un grupo borrado. */
export const LINK_NO_SIRVE = 'Este link de invitación ya no sirve. Pedí uno nuevo.'

/** S18: pregunta de cambio de grupo. */
export function preguntaDeCambio(actual: string, nuevo: string): string {
  return `Vas a dejar «${actual}» y pasar a «${nuevo}». ¿Seguro?`
}

/** S19: se suma a la pregunta de cambio si es la última persona. */
export function avisoDeBorradoAlCambiar(actual: string, nuevo: string): string {
  return avisoDeBorrado(actual, `pasás a «${nuevo}»`)
}

/** S29: pregunta de «Salir del grupo» cuando quedan otros miembros. */
export function preguntaDeSalir(grupo: string): string {
  return `¿Salir de «${grupo}»? Vas a quedar sin grupo y vas a poder volver solo con un link de invitación.`
}

/** S30: reemplaza a la pregunta de «Salir del grupo» si es la última persona. */
export function avisoDeBorradoAlSalir(grupo: string): string {
  return avisoDeBorrado(grupo, 'salís')
}

/** S25: pregunta de «Sacar». */
export function preguntaDeSacar(nombre: string): string {
  return `¿Sacar a «${nombre}» del grupo? Se genera un link de invitación nuevo y el anterior deja de servir. «${nombre}» solo puede volver si alguien le pasa el link nuevo.`
}

/** S27: solo para quien fue sacado con la app abierta. */
export function avisoDeSacado(grupo: string): string {
  return `Ya no estás en el grupo «${grupo}».`
}

function avisoDeBorrado(grupo: string, accion: string): string {
  return `Sos la última persona de «${grupo}». Si ${accion}, «${grupo}» y todo lo cargado se borran y no se pueden recuperar.`
}
