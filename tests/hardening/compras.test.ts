import { describe, expect, it } from 'vitest'
import { CERO, cantidadExacta, textoDeCantidadExacta } from '../../src/core/cantidad-exacta'
import { destildar, periodoDeLosTildes, tildar, type ItemDeCompras } from '../../src/core/compras'
import { sumarDias } from '../../src/core/mes'

const f = (dia: number) => ({ anio: 2026, mes: 12, dia })
const ajo: ItemDeCompras = { clave: 'ajo', nombre: 'Ajo', unidad: null, cantidad: '', texto: 'Ajo' }

describe('core/cantidad-exacta', () => {
  it('guarda la fracción reducida y el cero se muestra como 0', () => {
    expect(cantidadExacta(2.5)).toEqual({ numerador: 5n, denominador: 2n })
    expect(cantidadExacta(300)).toEqual({ numerador: 300n, denominador: 1n })
    expect(cantidadExacta(1e21)).toEqual({ numerador: 10n ** 21n, denominador: 1n })
    expect(textoDeCantidadExacta(CERO)).toBe('0')
  })
})

describe('core/compras tildes de rangos que comparten una fecha', () => {
  it('un tilde con el mismo inicio y otro fin, o al revés, no es del rango', () => {
    const rango = { inicio: f(13), fin: f(19) }
    const mismoInicio = { inicio: '2026-12-13', fin: '2026-12-20', item: 'ajo', cantidad: '' }
    const mismoFin = { inicio: '2026-12-12', fin: '2026-12-19', item: 'ajo', cantidad: '' }
    expect(destildar([mismoInicio, mismoFin], rango, ajo)).toEqual([mismoInicio, mismoFin])
    expect(tildar([mismoInicio, mismoFin], rango, ajo)).toHaveLength(3)
  })

  it('el período va del primer inicio al último fin, vengan como vengan', () => {
    const t = (inicio: string, fin: string) => ({ inicio, fin, item: 'x', cantidad: '' })
    expect(periodoDeLosTildes([t('2026-12-05', '2026-12-06'), t('2026-12-01', '2026-12-09'), t('2026-12-03', '2026-12-30')])).toEqual({
      inicio: f(1),
      fin: f(30),
    })
  })
})

describe('core/mes sumarDias', () => {
  it('restar un día desde el primero pasa al mes anterior', () => {
    expect(sumarDias({ anio: 2026, mes: 3, dia: 1 }, -1)).toEqual({ anio: 2026, mes: 2, dia: 28 })
    expect(sumarDias({ anio: 2026, mes: 3, dia: 1 }, 0)).toEqual({ anio: 2026, mes: 3, dia: 1 })
  })
})
