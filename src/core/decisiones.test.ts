import { describe, expect, test } from 'vitest'
import { abrirLink, confirmarCambio, confirmarSalida, preguntarSacar, preguntarSalida } from './decisiones'
import type { Grupo, Persona } from './grupo'
import {
  avisoDeBorradoAlCambiar,
  avisoDeBorradoAlSalir,
  LINK_NO_SIRVE,
  preguntaDeCambio,
  preguntaDeSacar,
  preguntaDeSalir,
} from './textos'

const persona = (nombre: string): Persona => ({ id: nombre.toLowerCase(), nombre, foto: null })
const [ana, beto, caro] = ['Ana', 'Beto', 'Caro'].map(persona)
const grupo = (id: string, nombre: string, ...miembros: Persona[]): Grupo => ({ id, nombre, codigo: id, miembros })
const casa = grupo('g1', 'Casa', ana, beto)
const casaSolaAna = grupo('g1', 'Casa', ana)
const oficina = { id: 'g2', nombre: 'Oficina' }

const pregunta = preguntaDeCambio('Casa', 'Oficina')
const preguntaSinAviso = { tipo: 'preguntar', confirmacion: { pregunta, avisoDeBorrado: null } }
const preguntaConAviso = {
  tipo: 'preguntar',
  confirmacion: { pregunta, avisoDeBorrado: avisoDeBorradoAlCambiar('Casa', 'Oficina') },
}
const noSirve = { tipo: 'link-no-sirve', mensaje: LINK_NO_SIRVE }

describe('abrir un link', () => {
  test('sin sesión se guarda la invitación, sin decir si el link sirve', () => {
    expect(abrirLink({ personaId: null, grupoActual: null, grupoDelLink: oficina })).toEqual({ tipo: 'guardar-invitacion' })
    expect(abrirLink({ personaId: null, grupoActual: null, grupoDelLink: null })).toEqual({ tipo: 'guardar-invitacion' })
  })

  test('sin grupo se une directo', () => {
    expect(abrirLink({ personaId: ana.id, grupoActual: null, grupoDelLink: oficina })).toEqual({ tipo: 'unirse' })
  })

  test('el link del propio grupo no cambia nada', () => {
    expect(abrirLink({ personaId: ana.id, grupoActual: casa, grupoDelLink: casa })).toEqual({ tipo: 'ya-es-miembro' })
  })

  test('otro grupo con el mismo nombre es otro grupo', () => {
    const otraCasa = { id: 'g3', nombre: 'Casa' }
    expect(abrirLink({ personaId: ana.id, grupoActual: casa, grupoDelLink: otraCasa }).tipo).toBe('preguntar')
  })

  test('con otro grupo pregunta, y avisa el borrado solo a la última persona', () => {
    expect(abrirLink({ personaId: ana.id, grupoActual: casa, grupoDelLink: oficina })).toEqual(preguntaSinAviso)
    expect(abrirLink({ personaId: ana.id, grupoActual: casaSolaAna, grupoDelLink: oficina })).toEqual(preguntaConAviso)
  })

  test.each([null, casa])('un link que no sirve lo dice, con o sin grupo', (grupoActual) => {
    expect(abrirLink({ personaId: ana.id, grupoActual, grupoDelLink: null })).toEqual(noSirve)
  })
})

describe('confirmar el cambio de grupo', () => {
  const confirmar = (grupoActual: Grupo | null, grupoDelLink: typeof oficina | null, vioAvisoDeBorrado: boolean) =>
    confirmarCambio({ personaId: ana.id, grupoActual, grupoDelLink, vioAvisoDeBorrado })

  test.each([true, false])('si quedan otros se cambia sin borrar, haya visto el aviso o no (%s)', (vio) => {
    expect(confirmar(casa, oficina, vio)).toEqual({ tipo: 'cambiar', borraElAnterior: false })
  })

  test('la última persona que vio el aviso se cambia y su grupo se borra', () => {
    expect(confirmar(casaSolaAna, oficina, true)).toEqual({ tipo: 'cambiar', borraElAnterior: true })
  })

  test('la última persona que no vio el aviso lo ve antes de seguir', () => {
    expect(confirmar(casaSolaAna, oficina, false)).toEqual(preguntaConAviso)
  })

  test.each([true, false])('si el link dejó de servir no cambia nada (aviso visto: %s)', (vio) => {
    expect(confirmar(casaSolaAna, null, vio)).toEqual(noSirve)
  })

  test('si mientras tanto quedó sin grupo, se une directo', () => {
    expect(confirmar(null, oficina, false)).toEqual({ tipo: 'unirse' })
  })
})

describe('salir del grupo', () => {
  const comun = { pregunta: preguntaDeSalir('Casa'), avisoDeBorrado: null }
  const borrado = { pregunta: null, avisoDeBorrado: avisoDeBorradoAlSalir('Casa') }

  test('la última persona ve el aviso de borrado en lugar de la pregunta', () => {
    expect(preguntarSalida(casa, ana.id)).toEqual(comun)
    expect(preguntarSalida(casaSolaAna, ana.id)).toEqual(borrado)
  })

  test.each([true, false])('si quedan otros sale sin borrar, haya visto el aviso o no (%s)', (vio) => {
    expect(confirmarSalida(casa, ana.id, vio)).toEqual({ tipo: 'salir', borraElGrupo: false })
  })

  test('la última persona que vio el aviso sale y el grupo se borra', () => {
    expect(confirmarSalida(casaSolaAna, ana.id, true)).toEqual({ tipo: 'salir', borraElGrupo: true })
  })

  test('la última persona que no vio el aviso lo ve antes de seguir', () => {
    expect(confirmarSalida(casaSolaAna, ana.id, false)).toEqual({ tipo: 'preguntar', confirmacion: borrado })
  })
})

test('sacar pregunta con el nombre de la persona, sin aviso de borrado', () => {
  expect(preguntarSacar(caro)).toEqual({ pregunta: preguntaDeSacar('Caro'), avisoDeBorrado: null })
})
