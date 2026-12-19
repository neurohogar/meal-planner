import { cantidadDeDias, diaDeLaSemana, fechaISO, nombreDelMesEnMinuscula, sumarDias, type Fecha } from './mes'
import { ERROR_FECHAS_AL_REVES } from './textos'

/** Un rango de la lista de compras: de `inicio` a `fin`, los dos incluidos. Se define solo por sus fechas. */
export interface Rango {
  inicio: Fecha
  fin: Fecha
}

export type OpcionDeRango = 'esta-semana' | 'semana-que-viene' | 'este-mes' | 'elegir-fechas'

/** Las opciones que se calculan con la fecha de hoy. */
export type RangoDeHoy = Exclude<OpcionDeRango, 'elegir-fechas'>

/** S32, S34: los rangos que se pueden elegir, en este orden. */
export const OPCIONES_DE_RANGO: readonly OpcionDeRango[] = ['esta-semana', 'semana-que-viene', 'este-mes', 'elegir-fechas']

/** S34: cómo se llama cada rango en la pantalla. */
export const NOMBRE_DE_RANGO: Readonly<Record<OpcionDeRango, string>> = {
  'esta-semana': 'Esta semana',
  'semana-que-viene': 'Semana que viene',
  'este-mes': 'Este mes',
  'elegir-fechas': 'Elegir fechas',
}

/** S11: al abrir la app, Compras muestra «Esta semana». */
export const RANGO_AL_ABRIR: OpcionDeRango = 'esta-semana'

function semanaDe(fecha: Fecha): Rango {
  const domingo = sumarDias(fecha, -diaDeLaSemana(fecha))
  return { inicio: domingo, fin: sumarDias(domingo, 6) }
}

/**
 * S9, S10, S34: el rango según hoy (la fecha del dispositivo). «Esta semana», de domingo a sábado de la semana de hoy;
 * «Semana que viene», la siguiente; «Este mes», del 1 al último día del mes de hoy. Incluyen los días que ya pasaron.
 */
export function rangoDe(opcion: RangoDeHoy, hoy: Fecha): Rango {
  if (opcion === 'esta-semana') return semanaDe(hoy)
  if (opcion === 'semana-que-viene') return semanaDe(sumarDias(hoy, 7))
  return { inicio: { ...hoy, dia: 1 }, fin: { ...hoy, dia: cantidadDeDias(hoy) } }
}

export type FechasElegidas = { ok: true; rango: Rango } | { ok: false; error: string }

/** S12: «Elegir fechas» acepta un solo día y cualquier largo; con el fin antes del inicio, el error y ninguna lista. */
export function elegirFechas(inicio: Fecha, fin: Fecha): FechasElegidas {
  return fechaISO(fin) < fechaISO(inicio) ? { ok: false, error: ERROR_FECHAS_AL_REVES } : { ok: true, rango: { inicio, fin } }
}

/** Identifica un rango por sus fechas, para compararlo o usarlo de clave. */
export function claveDelRango({ inicio, fin }: Rango): string {
  return `${fechaISO(inicio)}|${fechaISO(fin)}`
}

/** S14: el día está entre el inicio y el fin del rango, los dos incluidos. */
export function estaEnElRango(fecha: Fecha, { inicio, fin }: Rango): boolean {
  const dia = fechaISO(fecha)
  return fechaISO(inicio) <= dia && dia <= fechaISO(fin)
}

/**
 * S13: las fechas del rango: «Del 13 al 19 de diciembre»; si cruza de mes, «Del 29 de noviembre al 5 de diciembre»;
 * si cruza de año, con el año de cada fecha. Un solo día, «Del 13 al 13 de diciembre».
 */
export function textoDelRango({ inicio, fin }: Rango): string {
  const conMes = (fecha: Fecha): string => `${fecha.dia} de ${nombreDelMesEnMinuscula(fecha.mes)}`
  if (inicio.anio !== fin.anio) return `Del ${conMes(inicio)} de ${inicio.anio} al ${conMes(fin)} de ${fin.anio}`
  if (inicio.mes !== fin.mes) return `Del ${conMes(inicio)} al ${conMes(fin)}`
  return `Del ${inicio.dia} al ${conMes(fin)}`
}
