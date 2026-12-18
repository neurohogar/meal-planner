import { expect, test } from 'vitest'
import { claveDeComparacion, contiene } from './comparacion'

test('la clave no distingue mayúsculas, acentos ni espacios de los bordes', () => {
  expect(claveDeComparacion('  Pollo al LIMÓN ')).toBe('pollo al limon')
  expect(claveDeComparacion('Pingüino')).toBe(claveDeComparacion('pinguino'))
})

test('la clave conserva los espacios del medio', () => {
  expect(claveDeComparacion('Tarta  de zapallo')).not.toBe(claveDeComparacion('Tarta de zapallo'))
})

test('la eñe es una letra, no un acento', () => {
  expect(claveDeComparacion('Año')).toBe('año')
  expect(claveDeComparacion('Ñoquis')).not.toBe(claveDeComparacion('Noquis'))
})

test('un acento escrito como marca aparte también se ignora', () => {
  expect(claveDeComparacion('Limo\u0301n')).toBe('limon')
})

test('encuentra el texto en cualquier parte, con la clave', () => {
  expect(contiene('Tarta de Zapallo', 'ZAPA')).toBe(true)
  expect(contiene('Limón', 'limon')).toBe(true)
  expect(contiene('Limón', 'lima')).toBe(false)
})
