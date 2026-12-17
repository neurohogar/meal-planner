import { expect, test } from 'vitest'
import { pantallaDe } from './pantalla'

test('sin sesión se ve la entrada, aunque la persona tenga grupo', () => {
  expect(pantallaDe({ conSesion: false, tieneGrupo: false })).toBe('entrada')
  expect(pantallaDe({ conSesion: false, tieneGrupo: true })).toBe('entrada')
})

test('con sesión se ve el grupo o la pantalla sin grupo', () => {
  expect(pantallaDe({ conSesion: true, tieneGrupo: false })).toBe('sin-grupo')
  expect(pantallaDe({ conSesion: true, tieneGrupo: true })).toBe('grupo')
})
