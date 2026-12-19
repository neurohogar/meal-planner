import { expect, test } from 'vitest'
import { pantallaAlAbrir, pantallaDe, PESTANAS } from './pantalla'

test('sin sesión se ve la entrada, aunque la persona tenga grupo', () => {
  expect(pantallaDe({ conSesion: false, tieneGrupo: false })).toBe('entrada')
  expect(pantallaDe({ conSesion: false, tieneGrupo: true })).toBe('entrada')
})

test('con sesión se ve el grupo o la pantalla sin grupo', () => {
  expect(pantallaDe({ conSesion: true, tieneGrupo: false })).toBe('sin-grupo')
  expect(pantallaDe({ conSesion: true, tieneGrupo: true })).toBe('grupo')
})

test('con grupo, al abrir la app se ve la pestaña Calendario', () => {
  expect(pantallaAlAbrir({ conSesion: true, tieneGrupo: true })).toBe('calendario')
})

test('al abrir la app sin sesión o sin grupo se ve lo mismo que siempre', () => {
  expect(pantallaAlAbrir({ conSesion: false, tieneGrupo: true })).toBe('entrada')
  expect(pantallaAlAbrir({ conSesion: true, tieneGrupo: false })).toBe('sin-grupo')
})

test('la barra de navegación muestra Calendario, Recetas y Compras, en ese orden', () => {
  expect(PESTANAS).toEqual(['calendario', 'recetas', 'compras'])
})
