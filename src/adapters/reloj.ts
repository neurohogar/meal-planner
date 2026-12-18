import type { Fecha } from '../core/mes'

/** S13: «hoy» es la fecha del dispositivo. */
export function hoy(): Fecha {
  const ahora = new Date()
  return { anio: ahora.getFullYear(), mes: ahora.getMonth() + 1, dia: ahora.getDate() }
}
