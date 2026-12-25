import { describe, expect, test } from 'vitest'
import { pistaDelCalendario, pistaDelGrupo, textosDeLaEntrada, type RecetasConocidas } from './pistas'
import {
  ELEGIR_LA_PRIMERA_COMIDA,
  ENTRADA_DESTACADO,
  ENTRADA_TEXTO,
  GRUPO_LISTO,
  GRUPO_LISTO_TEXTO,
  INVITACION_DESTACADO,
  INVITACION_TEXTO,
  PISTA_DEL_CALENDARIO,
} from './textos'

const conocidas = (cambios: Partial<RecetasConocidas<{ id: string }>> = {}): RecetasConocidas<{ id: string }> => ({
  recetas: [],
  sabidas: true,
  conConexion: true,
  ...cambios,
})

describe('pantalla de entrada', () => {
  test('sin invitación pendiente dice para qué sirve la app', () => {
    expect(textosDeLaEntrada(false)).toEqual({ destacado: ENTRADA_DESTACADO, texto: ENTRADA_TEXTO })
  })

  test('con una invitación pendiente dice que invitaron a la persona', () => {
    expect(textosDeLaEntrada(true)).toEqual({ destacado: INVITACION_DESTACADO, texto: INVITACION_TEXTO })
  })
})

describe('pista de la pantalla del grupo', () => {
  test('se ve con las recetas sabidas, ninguna y con conexión', () => {
    expect(pistaDelGrupo(conocidas())).toEqual({ destacado: GRUPO_LISTO, texto: GRUPO_LISTO_TEXTO, boton: ELEGIR_LA_PRIMERA_COMIDA })
  })

  test('no se ve mientras las recetas no se saben', () => {
    expect(pistaDelGrupo(conocidas({ sabidas: false }))).toBeNull()
  })

  test('no se ve si el grupo tiene una receta', () => {
    expect(pistaDelGrupo(conocidas({ recetas: [{ id: 'r1' }] }))).toBeNull()
  })

  test('no se ve sin conexión', () => {
    expect(pistaDelGrupo(conocidas({ conConexion: false }))).toBeNull()
  })
})

describe('pista del calendario', () => {
  test('se ve con las recetas sabidas, ninguna y con conexión', () => {
    expect(pistaDelCalendario(conocidas())).toBe(PISTA_DEL_CALENDARIO)
  })

  test('no se ve mientras las recetas no se saben, con recetas ni sin conexión (donde un mes puede no tener días)', () => {
    expect(pistaDelCalendario(conocidas({ sabidas: false }))).toBeNull()
    expect(pistaDelCalendario(conocidas({ recetas: [{ id: 'r1' }] }))).toBeNull()
    expect(pistaDelCalendario(conocidas({ conConexion: false }))).toBeNull()
  })
})
