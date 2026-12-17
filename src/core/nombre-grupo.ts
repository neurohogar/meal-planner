import { ERROR_NOMBRE_LARGO, ERROR_NOMBRE_VACIO } from './textos'

export const MAXIMO_NOMBRE_DE_GRUPO = 40

export type ResultadoNombre = { ok: true; nombre: string } | { ok: false; error: string }

/** S8: el nombre se recorta en las puntas y después tiene entre 1 y 40 caracteres (un emoji simple cuenta como uno). */
export function validarNombreDeGrupo(escrito: string): ResultadoNombre {
  const nombre = escrito.trim()
  if (nombre === '') return { ok: false, error: ERROR_NOMBRE_VACIO }
  if ([...nombre].length > MAXIMO_NOMBRE_DE_GRUPO) return { ok: false, error: ERROR_NOMBRE_LARGO }
  return { ok: true, nombre }
}
