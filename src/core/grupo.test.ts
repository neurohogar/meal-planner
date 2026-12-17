import { expect, test } from 'vitest'
import {
  accionesEnElGrupo,
  aQuienesPuedeSacar,
  esLaUltimaPersona,
  inicialDe,
  quienPuedeSacar,
  quitarMiembro,
  sacarMiembro,
  sumarMiembro,
  type Grupo,
  type Persona,
} from './grupo'

const persona = (nombre: string): Persona => ({ id: nombre.toLowerCase(), nombre, foto: null })
const [ana, beto, caro, dani] = ['Ana', 'Beto', 'Caro', 'Dani'].map(persona)
const casa = (...miembros: Persona[]): Grupo => ({ id: 'g1', nombre: 'Casa', codigo: 'viejo', miembros })

test('quien se suma queda al final y el link no cambia', () => {
  expect(sumarMiembro(casa(beto, caro), ana)).toEqual(casa(beto, caro, ana))
})

test('sumarse de nuevo no duplica ni cambia el orden', () => {
  expect(sumarMiembro(casa(ana, beto), ana)).toEqual(casa(ana, beto))
})

test('quien se va deja a los demás en orden, con el mismo link', () => {
  expect(quitarMiembro(casa(ana, beto, caro), beto.id)).toEqual(casa(ana, caro))
})

test('sacar a alguien además cambia el link', () => {
  expect(sacarMiembro(casa(ana, beto, caro), beto.id, 'nuevo')).toEqual({ ...casa(ana, caro), codigo: 'nuevo' })
})

test('las operaciones no modifican el grupo que reciben', () => {
  const original = casa(ana, beto)
  sumarMiembro(original, caro)
  quitarMiembro(original, beto.id)
  sacarMiembro(original, beto.id, 'nuevo')
  expect(original).toEqual(casa(ana, beto))
})

test('puede sacar quien creó el grupo', () => {
  expect(quienPuedeSacar(casa(ana, beto))).toEqual(ana)
})

test('si quien puede sacar se va, sigue quien lleva más tiempo, y volver no devuelve el permiso', () => {
  const sinAna = quitarMiembro(casa(ana, beto, caro), ana.id)
  expect(quienPuedeSacar(sinAna)).toEqual(beto)
  expect(quienPuedeSacar(sumarMiembro(sinAna, ana))).toEqual(beto)
})

test('quien tiene el permiso puede sacar a todos los demás, no a sí', () => {
  expect(aQuienesPuedeSacar(casa(ana, beto, caro), ana.id)).toEqual([beto, caro])
})

test('un miembro sin permiso y alguien de afuera no pueden sacar a nadie', () => {
  expect(aQuienesPuedeSacar(casa(ana, beto, caro), beto.id)).toEqual([])
  expect(aQuienesPuedeSacar(casa(ana, beto, caro), dani.id)).toEqual([])
})

test('todos los miembros tienen las mismas acciones y alguien de afuera, ninguna', () => {
  const acciones = ['copiar-link', 'nuevo-link', 'salir']
  expect(accionesEnElGrupo(casa(ana, beto), ana.id)).toEqual(acciones)
  expect(accionesEnElGrupo(casa(ana, beto), beto.id)).toEqual(acciones)
  expect(accionesEnElGrupo(casa(ana, beto), dani.id)).toEqual([])
})

test('es la última persona solo si es miembro y no queda nadie más', () => {
  expect(esLaUltimaPersona(casa(ana), ana.id)).toBe(true)
  expect(esLaUltimaPersona(casa(ana, beto), ana.id)).toBe(false)
  expect(esLaUltimaPersona(casa(ana), beto.id)).toBe(false)
})

test.each([
  ['Ana', 'A'],
  ['  élida', 'É'],
  ['🍕 Beto', '🍕'],
  ['', '?'],
])('la inicial de «%s» es «%s»', (nombre, inicial) => {
  expect(inicialDe(nombre)).toBe(inicial)
})
