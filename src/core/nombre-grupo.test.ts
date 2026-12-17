import { expect, test } from 'vitest'
import { validarNombreDeGrupo } from './nombre-grupo'

const CUARENTA = 'Asado de los domingos en la casa de Beto'

test('guarda el nombre sin los espacios de las puntas y conserva los del medio', () => {
  expect(validarNombreDeGrupo('  Casa de Ana  ')).toEqual({ ok: true, nombre: 'Casa de Ana' })
})

test('acepta un nombre de un solo carácter', () => {
  expect(validarNombreDeGrupo('A')).toEqual({ ok: true, nombre: 'A' })
})

test.each(['', '   '])('rechaza el nombre sin contenido «%s»', (escrito) => {
  expect(validarNombreDeGrupo(escrito)).toEqual({ ok: false, error: 'Poné un nombre para el grupo.' })
})

test('cuenta los 40 caracteres después de recortar', () => {
  expect(validarNombreDeGrupo(`  ${CUARENTA}  `)).toEqual({ ok: true, nombre: CUARENTA })
})

test('rechaza 41 caracteres', () => {
  expect(validarNombreDeGrupo(`${CUARENTA}s`)).toEqual({
    ok: false,
    error: 'El nombre puede tener hasta 40 caracteres.',
  })
})

test('un emoji cuenta como un carácter', () => {
  expect(validarNombreDeGrupo('🍕'.repeat(40)).ok).toBe(true)
  expect(validarNombreDeGrupo('🍕'.repeat(41)).ok).toBe(false)
})
