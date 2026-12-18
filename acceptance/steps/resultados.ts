import assert from 'node:assert/strict'
import { accionesEnElGrupo, aQuienesPuedeSacar, quienPuedeSacar } from '../../src/core/grupo'
import { ACCION_FALLIDA, COMO_SUMARSE, ENTRADA_FALLIDA } from '../../src/core/textos'
import { escrito, mensajeVisto } from './recetas'
import { grupoDe, grupoNombrado, recibido, vista } from './repositorio'
import type { StepDefinition, World } from './world'

/** S21: el mensaje de un link que ya no sirve. */
const LINK_YA_NO_SIRVE = 'Este link de invitación ya no sirve. Pedí uno nuevo.'

function miembrosVistos(w: World, persona: string): string[] {
  const { grupo } = recibido(w, persona)
  assert.ok(grupo, `${persona} no ve la pantalla del grupo`)
  return grupo.miembros
}

function quitarComillas(valor: string): string | null {
  if (valor === 'ningún grupo') return null
  const m = /^"([^"]+)"$/.exec(valor)
  if (!m) throw new Error(`Valor desconocido: "${valor}"`)
  return m[1]
}

function avisoVisto(w: World, persona: string, aviso: string): void {
  const v = vista(w, persona)
  if (aviso === 'no pudo entrar') assert.equal(v.aviso, ENTRADA_FALLIDA)
  else if (aviso === 'la acción falló') assert.equal(v.aviso, ACCION_FALLIDA)
  else if (aviso === 'el link ya no sirve') assert.equal(v.mensaje, LINK_YA_NO_SIRVE)
  else throw new Error(`Aviso desconocido: "${aviso}"`)
}

function nadaDelGrupo(w: World, persona: string, nombreDelGrupo: string): void {
  const g = grupoNombrado(w, nombreDelGrupo)
  const { grupo } = recibido(w, persona)
  if (!grupo) return
  assert.notEqual(grupo.id, g.id)
  assert.notEqual(grupo.nombre, g.nombre)
  assert.notEqual(grupo.codigo, g.codigo)
  for (const m of g.miembros) assert.ok(!grupo.miembros.includes(m.nombre), `${persona} ve a ${m.nombre}, de "${nombreDelGrupo}"`)
}

function soloPuedeSacar(w: World, nombreDelGrupo: string, quien: string): void {
  const g = grupoNombrado(w, nombreDelGrupo)
  assert.equal(quienPuedeSacar(g)?.nombre, quien)
  for (const m of g.miembros) {
    const botones = aQuienesPuedeSacar(g, m.id).map((o) => o.nombre)
    const otros = g.miembros.filter((o) => o.id !== m.id).map((o) => o.nombre)
    assert.deepEqual(botones, m.nombre === quien ? otros : [], `botones "Sacar" de ${m.nombre}`)
  }
}

export const pasosDeResultados: StepDefinition[] = [
  { pattern: /^(\S+) ve la pantalla de entrada$/, run: (w, p) => assert.equal(recibido(w, p).pantalla, 'entrada') },
  { pattern: /^(\S+) ve la pantalla sin grupo$/, run: (w, p) => assert.equal(recibido(w, p).pantalla, 'sin-grupo') },
  {
    pattern: /^(\S+) ve la pantalla del grupo "(.+)"$/,
    run: (w, p, nombre) => {
      const { pantalla, grupo } = recibido(w, p)
      assert.equal(pantalla, 'grupo')
      assert.equal(grupo?.nombre, nombre)
    },
  },
  { pattern: /^(\S+) ve la opción "Crear un grupo"$/, run: (w, p) => assert.equal(recibido(w, p).pantalla, 'sin-grupo') },
  {
    pattern: /^(\S+) ve que para sumarse a un grupo existente tiene que abrir su link$/,
    run: (w, p) => {
      assert.equal(recibido(w, p).pantalla, 'sin-grupo')
      assert.equal(COMO_SUMARSE.includes('link'), true)
    },
  },
  { pattern: /^(\S+) ve estos miembros: (.+)$/, run: (w, p, lista) => assert.deepEqual(miembrosVistos(w, p), lista.split(', ')) },
  {
    pattern: /^(\S+) queda en (.+)$/,
    run: (w, p, grupo) => assert.equal(grupoDe(w, p)?.nombre ?? null, quitarComillas(grupo)),
  },
  {
    pattern: /^el grupo "([^"]+)" ya no existe$/,
    run: (w, nombre) => {
      assert.equal([...w.grupos.values()].some((g) => g.nombre === nombre), false)
      const borrado = w.borrados.find((b) => b.nombre === nombre)
      assert.ok(borrado, `"${nombre}" nunca existió`)
      assert.equal([...w.grupos.values()].some((g) => g.codigo === borrado.codigo), false)
    },
  },
  { pattern: /^(\S+) ve la pregunta "(.+)"$/, run: (w, p, texto) => assert.equal(vista(w, p).pregunta, texto) },
  { pattern: /^(\S+) ve el aviso de borrado "(.+)"$/, run: (w, p, texto) => assert.equal(vista(w, p).avisoDeBorrado, texto) },
  { pattern: /^(\S+) ve el mensaje "(.+)"$/, run: (w, p, texto) => assert.equal(mensajeVisto(w, p), escrito(texto)) },
  { pattern: /^(\S+) no ve ningún aviso de borrado$/, run: (w, p) => assert.equal(vista(w, p).avisoDeBorrado, null) },
  {
    pattern: /^(\S+) no ve ninguna pregunta ni aviso$/,
    run: (w, p) => {
      const v = vista(w, p)
      assert.deepEqual([v.pregunta, v.avisoDeBorrado, v.mensaje, v.aviso], [null, null, null, null])
    },
  },
  { pattern: /^(\S+) ve un aviso de que (.+)$/, run: avisoVisto },
  { pattern: /^(\S+) ve un error en el nombre$/, run: (w, p) => assert.ok(vista(w, p).errorNombre) },
  {
    pattern: /^(\S+) ve el link nuevo de "([^"]+)"$/,
    run: (w, p, nombre) => {
      const g = grupoNombrado(w, nombre)
      assert.equal(recibido(w, p).grupo?.codigo, g.codigo)
      assert.notEqual(g.codigo, w.codigosIniciales.get(g.id))
    },
  },
  {
    pattern: /^el link de "([^"]+)" sigue siendo el mismo$/,
    run: (w, nombre) => {
      const g = grupoNombrado(w, nombre)
      assert.equal(g.codigo, w.codigosIniciales.get(g.id))
    },
  },
  {
    pattern: /^(\S+) y (\S+) ven links de invitación distintos$/,
    run: (w, a, b) => {
      const codigoA = recibido(w, a).grupo?.codigo
      const codigoB = recibido(w, b).grupo?.codigo
      assert.ok(codigoA && codigoB)
      assert.notEqual(codigoA, codigoB)
    },
  },
  {
    pattern: /^(\S+) ve el botón "Sacar" junto a: (.+)$/,
    run: (w, p, lista) => {
      const g = grupoDe(w, p)
      assert.ok(g)
      const esperados = lista === 'nadie' ? [] : lista.split(', ')
      assert.deepEqual(aQuienesPuedeSacar(g, p).map((m) => m.nombre), esperados)
    },
  },
  { pattern: /^en "([^"]+)" solo (\S+) puede sacar a otros$/, run: (w, grupo, quien) => soloPuedeSacar(w, grupo, quien) },
  {
    pattern: /^(\S+) puede copiar el link, generar uno nuevo y salir del grupo$/,
    run: (w, p) => {
      const g = grupoDe(w, p)
      assert.ok(g)
      assert.deepEqual([...accionesEnElGrupo(g, p)].sort(), ['copiar-link', 'nuevo-link', 'salir'])
    },
  },
  {
    pattern: /^(\S+) no puede cambiar el nombre del grupo$/,
    run: (w, p) => {
      const g = grupoDe(w, p)
      assert.ok(g)
      assert.equal(accionesEnElGrupo(g, p).some((a) => /nombre/.test(a)), false)
    },
  },
  { pattern: /^(\S+) no ve el nombre, los miembros ni el link de "([^"]+)"$/, run: nadaDelGrupo },
]
