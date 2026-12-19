/** Un día del calendario, sin hora. `mes` va de 1 (enero) a 12 (diciembre). */
export interface Fecha {
  anio: number
  mes: number
  dia: number
}

/** Un mes del calendario. `mes` va de 1 (enero) a 12 (diciembre). */
export interface Mes {
  anio: number
  mes: number
}

/** Una semana de la grilla, de domingo a sábado: el número de cada día, o null en el lugar de un día de otro mes. */
export type Semana = (number | null)[]

const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

/** Empieza el domingo (S16). */
const DIAS_DE_LA_SEMANA = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

const DIAS_POR_MES = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

function esBisiesto(anio: number): boolean {
  return (anio % 4 === 0 && anio % 100 !== 0) || anio % 400 === 0
}

/** Cuántos días tiene el mes: su último día. */
export function cantidadDeDias({ anio, mes }: Mes): number {
  return mes === 2 && esBisiesto(anio) ? 29 : DIAS_POR_MES[mes - 1]
}

/** Desplazamiento de cada mes en el método de Sakamoto. */
const DESPLAZAMIENTO_DEL_MES = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4]

/** 0 es domingo y 6 es sábado, en el calendario gregoriano (método de Sakamoto). */
export function diaDeLaSemana({ anio, mes, dia }: Fecha): number {
  const y = mes < 3 ? anio - 1 : anio
  const suma = y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + DESPLAZAMIENTO_DEL_MES[mes - 1] + dia
  return ((suma % 7) + 7) % 7
}

function esElMes(mes: Mes, fecha: Fecha): boolean {
  return mes.anio === fecha.anio && mes.mes === fecha.mes
}

/** S13: el mes de una fecha; con hoy, el mes actual. */
export function mesDe({ anio, mes }: Fecha): Mes {
  return { anio, mes }
}

/** S14: ▶ pasa al mes siguiente, sin límite. */
export function mesSiguiente({ anio, mes }: Mes): Mes {
  return mes === 12 ? { anio: anio + 1, mes: 1 } : { anio, mes: mes + 1 }
}

/** S14: ◀ pasa al mes anterior, sin límite. */
export function mesAnterior({ anio, mes }: Mes): Mes {
  return mes === 1 ? { anio: anio - 1, mes: 12 } : { anio, mes: mes - 1 }
}

/** S15: el título del mes, en castellano: «Diciembre 2026». */
export function tituloDelMes({ anio, mes }: Mes): string {
  return `${MESES[mes - 1]} ${anio}`
}

/** S15: el número del día marcado como hoy, o null si hoy no es de ese mes. */
export function diaMarcado(mes: Mes, hoy: Fecha): number | null {
  return esElMes(mes, hoy) ? hoy.dia : null
}

/** S16, S17: las semanas de la grilla, de domingo a sábado, con lugares vacíos antes del 1 y después del último día. */
export function semanasDelMes(mes: Mes): Semana[] {
  const vaciosAntes = diaDeLaSemana({ ...mes, dia: 1 })
  const lugares: (number | null)[] = [
    ...Array<null>(vaciosAntes).fill(null),
    ...Array.from({ length: cantidadDeDias(mes) }, (_, i) => i + 1),
  ]
  const semanas: Semana[] = []
  for (let inicio = 0; inicio < lugares.length; inicio += 7) {
    const semana = lugares.slice(inicio, inicio + 7)
    semanas.push([...semana, ...Array<null>(7 - semana.length).fill(null)])
  }
  return semanas
}

/** S16: los nombres de las columnas de la grilla, de domingo a sábado: «Dom», «Lun», … */
export function titulosDeColumnas(): string[] {
  return DIAS_DE_LA_SEMANA.map((nombre) => nombre.slice(0, 3))
}

/** S18: todos los días del mes, del 1 al último, también los que no tienen nada. */
export function diasDelMes(mes: Mes): Fecha[] {
  return Array.from({ length: cantidadDeDias(mes) }, (_, i) => ({ ...mes, dia: i + 1 }))
}

/** S18: cómo se ve un día en la lista: «Jueves 17». */
export function nombreDelDiaEnLaLista(fecha: Fecha): string {
  return `${DIAS_DE_LA_SEMANA[diaDeLaSemana(fecha)]} ${fecha.dia}`
}

/** S18: en el mes actual la lista arranca mostrando hoy; en otro mes, null (arranca donde quiera la pantalla). */
export function diaDondeArrancaLaLista(mes: Mes, hoy: Fecha): number | null {
  return diaMarcado(mes, hoy)
}

/** El nombre del mes en minúscula, como va dentro de una fecha: «diciembre». */
export function nombreDelMesEnMinuscula(mes: number): string {
  return MESES[mes - 1].toLocaleLowerCase('es')
}

/** La fecha `dias` días después (o antes, si es negativo), pasando de mes y de año. */
export function sumarDias(fecha: Fecha, dias: number): Fecha {
  let { anio, mes, dia } = fecha
  dia += dias
  while (dia <= 0) {
    ;({ anio, mes } = mesAnterior({ anio, mes }))
    dia += cantidadDeDias({ anio, mes })
  }
  while (dia > cantidadDeDias({ anio, mes })) {
    dia -= cantidadDeDias({ anio, mes })
    ;({ anio, mes } = mesSiguiente({ anio, mes }))
  }
  return { anio, mes, dia }
}

/** S20: la fecha completa del detalle del día: «Jueves 17 de diciembre». */
export function fechaCompleta(fecha: Fecha): string {
  return `${nombreDelDiaEnLaLista(fecha)} de ${nombreDelMesEnMinuscula(fecha.mes)}`
}

const dosCifras = (numero: number): string => String(numero).padStart(2, '0')

/** La fecha como «AAAA-MM-DD», para guardarla y compararla. */
export function fechaISO({ anio, mes, dia }: Fecha): string {
  return `${String(anio).padStart(4, '0')}-${dosCifras(mes)}-${dosCifras(dia)}`
}

/** La fecha de un texto «AAAA-MM-DD». */
export function fechaDeISO(texto: string): Fecha {
  const [anio, mes, dia] = texto.split('-').map(Number)
  return { anio, mes, dia }
}
