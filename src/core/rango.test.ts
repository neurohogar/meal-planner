import { expect, test } from 'vitest'
import type { Fecha } from './mes'
import { elegirFechas, estaEnElRango, NOMBRE_DE_RANGO, OPCIONES_DE_RANGO, RANGO_AL_ABRIR, rangoDe, type Rango, textoDelRango } from './rango'
import { ERROR_FECHAS_AL_REVES } from './textos'

const f = (dia: number, mes: number, anio = 2026): Fecha => ({ anio, mes, dia })
const r = (inicio: Fecha, fin: Fecha): Rango => ({ inicio, fin })

test('los rangos son Esta semana, Semana que viene, Este mes y Elegir fechas, en ese orden', () => {
  expect(OPCIONES_DE_RANGO.map((opcion) => NOMBRE_DE_RANGO[opcion])).toEqual([
    'Esta semana',
    'Semana que viene',
    'Este mes',
    'Elegir fechas',
  ])
})

test('al abrir la app, Compras muestra Esta semana', () => {
  expect(NOMBRE_DE_RANGO[RANGO_AL_ABRIR]).toBe('Esta semana')
})

test('Esta semana va de domingo a sábado de la semana de hoy, también el domingo y el sábado', () => {
  expect(rangoDe('esta-semana', f(17, 12))).toEqual(r(f(13, 12), f(19, 12)))
  expect(rangoDe('esta-semana', f(13, 12))).toEqual(r(f(13, 12), f(19, 12)))
  expect(rangoDe('esta-semana', f(19, 12))).toEqual(r(f(13, 12), f(19, 12)))
})

test('la semana puede cruzar de mes y de año', () => {
  expect(rangoDe('esta-semana', f(1, 12))).toEqual(r(f(29, 11), f(5, 12)))
  expect(rangoDe('esta-semana', f(29, 12))).toEqual(r(f(27, 12), f(2, 1, 2027)))
  expect(rangoDe('esta-semana', f(29, 2, 2028))).toEqual(r(f(27, 2, 2028), f(4, 3, 2028)))
})

test('Semana que viene es la semana siguiente, de domingo a sábado', () => {
  expect(rangoDe('semana-que-viene', f(17, 12))).toEqual(r(f(20, 12), f(26, 12)))
  expect(rangoDe('semana-que-viene', f(19, 12))).toEqual(r(f(20, 12), f(26, 12)))
  expect(rangoDe('semana-que-viene', f(25, 12))).toEqual(r(f(27, 12), f(2, 1, 2027)))
  expect(rangoDe('semana-que-viene', f(29, 12))).toEqual(r(f(3, 1, 2027), f(9, 1, 2027)))
})

test('Este mes va del 1 al último día del mes de hoy', () => {
  expect(rangoDe('este-mes', f(17, 12))).toEqual(r(f(1, 12), f(31, 12)))
  expect(rangoDe('este-mes', f(10, 2, 2027))).toEqual(r(f(1, 2, 2027), f(28, 2, 2027)))
  expect(rangoDe('este-mes', f(29, 2, 2028))).toEqual(r(f(1, 2, 2028), f(29, 2, 2028)))
  expect(rangoDe('este-mes', f(15, 4, 2027))).toEqual(r(f(1, 4, 2027), f(30, 4, 2027)))
})

test('Elegir fechas acepta un solo día y cualquier largo, hacia atrás o adelante', () => {
  expect(elegirFechas(f(13, 12), f(13, 12))).toEqual({ ok: true, rango: r(f(13, 12), f(13, 12)) })
  expect(elegirFechas(f(1, 1, 2020), f(31, 12, 2030))).toEqual({ ok: true, rango: r(f(1, 1, 2020), f(31, 12, 2030)) })
})

test('Elegir fechas con el fin antes del inicio es un error', () => {
  expect(ERROR_FECHAS_AL_REVES).toBe('La fecha de fin no puede ser anterior a la de inicio.')
  expect(elegirFechas(f(18, 12), f(17, 12))).toEqual({ ok: false, error: ERROR_FECHAS_AL_REVES })
  expect(elegirFechas(f(1, 1, 2027), f(31, 12))).toEqual({ ok: false, error: ERROR_FECHAS_AL_REVES })
  expect(elegirFechas(f(1, 12), f(30, 11))).toEqual({ ok: false, error: ERROR_FECHAS_AL_REVES })
})

test('las fechas de un rango dentro del mismo mes', () => {
  expect(textoDelRango(r(f(13, 12), f(19, 12)))).toBe('Del 13 al 19 de diciembre')
  expect(textoDelRango(r(f(13, 12), f(13, 12)))).toBe('Del 13 al 13 de diciembre')
  expect(textoDelRango(r(f(1, 2, 2028), f(29, 2, 2028)))).toBe('Del 1 al 29 de febrero')
})

test('las fechas de un rango que cruza de mes llevan los dos meses', () => {
  expect(textoDelRango(r(f(29, 11), f(5, 12)))).toBe('Del 29 de noviembre al 5 de diciembre')
  expect(textoDelRango(r(f(1, 11), f(1, 12)))).toBe('Del 1 de noviembre al 1 de diciembre')
})

test('las fechas de un rango que cruza de año llevan el año de cada fecha', () => {
  expect(textoDelRango(r(f(27, 12), f(2, 1, 2027)))).toBe('Del 27 de diciembre de 2026 al 2 de enero de 2027')
  expect(textoDelRango(r(f(1, 1, 2020), f(31, 12, 2030)))).toBe('Del 1 de enero de 2020 al 31 de diciembre de 2030')
  expect(textoDelRango(r(f(5, 12, 2026), f(5, 12, 2027)))).toBe('Del 5 de diciembre de 2026 al 5 de diciembre de 2027')
})

test('un rango incluye sus dos bordes y nada más', () => {
  const semana = r(f(13, 12), f(19, 12))
  expect(estaEnElRango(f(13, 12), semana)).toBe(true)
  expect(estaEnElRango(f(19, 12), semana)).toBe(true)
  expect(estaEnElRango(f(12, 12), semana)).toBe(false)
  expect(estaEnElRango(f(20, 12), semana)).toBe(false)
  expect(estaEnElRango(f(15, 12, 2027), semana)).toBe(false)
})
