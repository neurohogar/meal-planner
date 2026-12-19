import { describe, expect, test } from 'vitest'
import {
  diaDondeArrancaLaLista,
  diaMarcado,
  diasDelMes,
  fechaCompleta,
  fechaDeISO,
  fechaISO,
  mesAnterior,
  mesDe,
  mesSiguiente,
  nombreDelDiaEnLaLista,
  semanasDelMes,
  sumarDias,
  tituloDelMes,
  type Fecha,
} from './mes'

const fecha = (anio: number, mes: number, dia: number): Fecha => ({ anio, mes, dia })

describe('el mes actual y la navegación', () => {
  test('el mes actual es el de hoy', () => {
    expect(mesDe(fecha(2026, 12, 17))).toEqual({ anio: 2026, mes: 12 })
  })

  test('▶ suma un mes y cruza al año siguiente', () => {
    expect(mesSiguiente({ anio: 2026, mes: 11 })).toEqual({ anio: 2026, mes: 12 })
    expect(mesSiguiente({ anio: 2026, mes: 12 })).toEqual({ anio: 2027, mes: 1 })
  })

  test('◀ resta un mes y cruza al año anterior', () => {
    expect(mesAnterior({ anio: 2026, mes: 2 })).toEqual({ anio: 2026, mes: 1 })
    expect(mesAnterior({ anio: 2027, mes: 1 })).toEqual({ anio: 2026, mes: 12 })
  })

  test('sin límite: 1200 veces ▶ desde diciembre de 2026 llega a diciembre de 2126', () => {
    let mes = { anio: 2026, mes: 12 }
    for (let i = 0; i < 1200; i++) mes = mesSiguiente(mes)
    expect(mes).toEqual({ anio: 2126, mes: 12 })
    for (let i = 0; i < 2400; i++) mes = mesAnterior(mes)
    expect(mes).toEqual({ anio: 1926, mes: 12 })
  })
})

describe('el título', () => {
  test.each([
    [1, 'Enero'],
    [2, 'Febrero'],
    [3, 'Marzo'],
    [4, 'Abril'],
    [5, 'Mayo'],
    [6, 'Junio'],
    [7, 'Julio'],
    [8, 'Agosto'],
    [9, 'Septiembre'],
    [10, 'Octubre'],
    [11, 'Noviembre'],
    [12, 'Diciembre'],
  ])('el mes %i se llama %s', (mes, nombre) => {
    expect(tituloDelMes({ anio: 2027, mes })).toBe(`${nombre} 2027`)
  })
})

describe('el día marcado', () => {
  test('en el mes de hoy se marca hoy', () => {
    expect(diaMarcado({ anio: 2026, mes: 12 }, fecha(2026, 12, 17))).toBe(17)
  })

  test('en otro mes, aunque sea el mismo número de mes de otro año, no se marca ningún día', () => {
    expect(diaMarcado({ anio: 2026, mes: 11 }, fecha(2026, 12, 17))).toBeNull()
    expect(diaMarcado({ anio: 2025, mes: 12 }, fecha(2026, 12, 17))).toBeNull()
  })
})

describe('la grilla, de domingo a sábado', () => {
  test('diciembre de 2026 empieza un martes y tiene 5 semanas', () => {
    const semanas = semanasDelMes({ anio: 2026, mes: 12 })
    expect(semanas).toHaveLength(5)
    expect(semanas[0]).toEqual([null, null, 1, 2, 3, 4, 5])
    expect(semanas[4]).toEqual([27, 28, 29, 30, 31, null, null])
  })

  test('febrero de 2026 empieza un domingo y ocupa justo 4 semanas', () => {
    const semanas = semanasDelMes({ anio: 2026, mes: 2 })
    expect(semanas).toHaveLength(4)
    expect(semanas[0]).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(semanas[3]).toEqual([22, 23, 24, 25, 26, 27, 28])
  })

  test('agosto de 2026 empieza un sábado y necesita 6 semanas', () => {
    const semanas = semanasDelMes({ anio: 2026, mes: 8 })
    expect(semanas).toHaveLength(6)
    expect(semanas[0]).toEqual([null, null, null, null, null, null, 1])
    expect(semanas[5]).toEqual([30, 31, null, null, null, null, null])
  })

  test('febrero de un año bisiesto tiene 29 días', () => {
    const semanas = semanasDelMes({ anio: 2028, mes: 2 })
    expect(semanas[4]).toEqual([27, 28, 29, null, null, null, null])
  })

  test('cada semana tiene 7 lugares y aparecen todos los días del mes una vez, en orden', () => {
    const semanas = semanasDelMes({ anio: 2027, mes: 4 })
    expect(semanas.every((semana) => semana.length === 7)).toBe(true)
    expect(semanas.flat().filter((dia) => dia !== null)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1))
  })
})

describe('la lista', () => {
  test('todos los días del mes, del 1 al último', () => {
    const dias = diasDelMes({ anio: 2026, mes: 12 })
    expect(dias).toHaveLength(31)
    expect(dias[0]).toEqual(fecha(2026, 12, 1))
    expect(dias[30]).toEqual(fecha(2026, 12, 31))
    expect(diasDelMes({ anio: 2026, mes: 2 })).toHaveLength(28)
    expect(diasDelMes({ anio: 2028, mes: 2 })).toHaveLength(29)
    expect(diasDelMes({ anio: 2100, mes: 2 })).toHaveLength(28)
    expect(diasDelMes({ anio: 2000, mes: 2 })).toHaveLength(29)
  })

  test.each([
    [fecha(2026, 12, 17), 'Jueves 17'],
    [fecha(2026, 12, 1), 'Martes 1'],
    [fecha(2026, 2, 1), 'Domingo 1'],
    [fecha(2026, 8, 31), 'Lunes 31'],
    [fecha(2027, 5, 19), 'Miércoles 19'],
    [fecha(2027, 7, 2), 'Viernes 2'],
    [fecha(2026, 8, 1), 'Sábado 1'],
  ])('%o se ve «%s»', (dia, texto) => {
    expect(nombreDelDiaEnLaLista(dia)).toBe(texto)
  })

  test('en el mes actual la lista arranca en hoy; en otro mes, en ningún día en especial', () => {
    expect(diaDondeArrancaLaLista({ anio: 2026, mes: 12 }, fecha(2026, 12, 17))).toBe(17)
    expect(diaDondeArrancaLaLista({ anio: 2027, mes: 1 }, fecha(2026, 12, 17))).toBeNull()
  })
})

describe('la fecha completa del detalle', () => {
  test.each([
    [fecha(2026, 12, 17), 'Jueves 17 de diciembre'],
    [fecha(2027, 1, 1), 'Viernes 1 de enero'],
    [fecha(2027, 3, 7), 'Domingo 7 de marzo'],
    [fecha(2026, 9, 2), 'Miércoles 2 de septiembre'],
    [fecha(2028, 2, 29), 'Martes 29 de febrero'],
  ])('%o se ve «%s»', (dia, texto) => {
    expect(fechaCompleta(dia)).toBe(texto)
  })
})

describe('la fecha como texto ISO, para guardarla', () => {
  test('va y vuelve con ceros a la izquierda', () => {
    expect(fechaISO(fecha(2027, 1, 5))).toBe('2027-01-05')
    expect(fechaISO(fecha(2026, 12, 17))).toBe('2026-12-17')
    expect(fechaDeISO('2027-01-05')).toEqual(fecha(2027, 1, 5))
  })
})

test('sumar días pasa de mes y de año, y respeta los bisiestos', () => {
  expect(sumarDias({ anio: 2026, mes: 12, dia: 29 }, 5)).toEqual({ anio: 2027, mes: 1, dia: 3 })
  expect(sumarDias({ anio: 2026, mes: 12, dia: 1 }, -2)).toEqual({ anio: 2026, mes: 11, dia: 29 })
  expect(sumarDias({ anio: 2028, mes: 2, dia: 28 }, 1)).toEqual({ anio: 2028, mes: 2, dia: 29 })
  expect(sumarDias({ anio: 2027, mes: 2, dia: 28 }, 1)).toEqual({ anio: 2027, mes: 3, dia: 1 })
})
