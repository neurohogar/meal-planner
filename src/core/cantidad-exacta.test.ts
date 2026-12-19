import { expect, test } from 'vitest'
import { ajustar, CERO, cantidadExacta, sumar, textoDeCantidadExacta } from './cantidad-exacta'

const ajustada = (cantidad: number, personas: number, porciones: number): string =>
  textoDeCantidadExacta(ajustar(cantidadExacta(cantidad), personas, porciones))

test('una cantidad cargada se muestra con coma y sin ceros de más', () => {
  expect(textoDeCantidadExacta(cantidadExacta(1.5))).toBe('1,5')
  expect(textoDeCantidadExacta(cantidadExacta(225))).toBe('225')
  expect(textoDeCantidadExacta(cantidadExacta(0.25))).toBe('0,25')
})

test('sin separador de miles', () => {
  expect(textoDeCantidadExacta(cantidadExacta(1250000))).toBe('1250000')
})

test('el ajuste multiplica por personas y divide por porciones, sin redondear a enteros', () => {
  expect(ajustada(1, 3, 4)).toBe('0,75')
  expect(ajustada(150, 3, 2)).toBe('225')
  expect(ajustada(0.25, 50, 1)).toBe('12,5')
})

test('se redondea a 2 decimales, la mitad para arriba', () => {
  expect(ajustada(1, 1, 3)).toBe('0,33')
  expect(ajustada(2, 1, 3)).toBe('0,67')
  expect(ajustada(1, 1, 8)).toBe('0,13')
})

test('la mitad para arriba se hace con la cantidad exacta: 2,01 ÷ 2 es 1,005 y se ve 1,01', () => {
  expect(ajustada(2.01, 1, 2)).toBe('1,01')
  expect(ajustada(1.15, 1, 2)).toBe('0,58')
})

test('lo que es mayor que cero pero redondeado da 0 se ve 0,01', () => {
  expect(ajustada(0.01, 1, 50)).toBe('0,01')
  expect(ajustada(0.001, 1, 1)).toBe('0,01')
})

test('la suma es exacta y se redondea solo al mostrarla', () => {
  const tercio = ajustar(cantidadExacta(1), 1, 3)
  expect(textoDeCantidadExacta(sumar(sumar(tercio, tercio), tercio))).toBe('1')
  expect(textoDeCantidadExacta(sumar(cantidadExacta(0.1), cantidadExacta(0.2)))).toBe('0,3')
  expect(textoDeCantidadExacta(sumar(CERO, cantidadExacta(7)))).toBe('7')
})

test('cantidades muy chicas o muy grandes también son exactas', () => {
  expect(textoDeCantidadExacta(cantidadExacta(1e-7))).toBe('0,01')
  expect(textoDeCantidadExacta(cantidadExacta(1e21))).toBe('1000000000000000000000')
})
