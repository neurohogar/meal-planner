import assert from 'node:assert/strict'
import {
  ACCIONES_DE_LA_LISTA,
  accionesDeLaLinea,
  destildar,
  hayComidaElegida,
  itemsDelRango,
  lineasDeLaLista,
  mensajeDeLaLista,
  tildar,
  type LineaDeCompras,
  type TildeDeCompras,
} from '../../src/core/compras'
import { elegirFechas, NOMBRE_DE_RANGO, OPCIONES_DE_RANGO, rangoDe, textoDelRango, type FechasElegidas, type OpcionDeRango, type Rango } from '../../src/core/rango'
import { anotarPendiente, rangoParaMostrar, siFallaElEnvio } from '../../src/core/sin-conexion'
import { conConexion, conexionDe, dispositivo, loVisto, sincronizar } from './dispositivo'
import { fechaEscrita } from './diario'
import { focoAlTildar } from '../../src/core/lugar'
import { abrirLaApp, aplicar, grupoDe, grupoNombrado, limpiar, recibido, vista } from './repositorio'
import type { StepDefinition, Vista, World } from './world'

const COLUMNA = '<[A-Za-z0-9_]+>'

function opcionEscrita(nombre: string): OpcionDeRango {
  const opcion = OPCIONES_DE_RANGO.find((o) => NOMBRE_DE_RANGO[o] === nombre)
  if (!opcion) throw new Error(`Rango desconocido: "${nombre}"`)
  return opcion
}

// Pantalla

/** Abre Compras: lo que la persona tenía de otra pantalla se cierra; el rango elegido se conserva. */
export function tocarLaPestanaCompras(w: World, persona: string): void {
  if (recibido(w, persona).pantalla === 'compras') return
  const v = limpiar(w, persona)
  v.destino = 'compras'
  v.recetaId = null
  v.formulario = null
  v.dia = null
  v.buscadorDia = null
  v.sugiriendo = null
}

/** «P tiene abierta la pestaña Compras»: abrió la app y tocó Compras. */
export function tenerAbiertaLaPestanaCompras(w: World, persona: string): void {
  abrirLaApp(w, persona)
  tocarLaPestanaCompras(w, persona)
}

function enCompras(w: World, persona: string): Vista {
  assert.equal(recibido(w, persona).pantalla, 'compras', `${persona} no ve la pestaña Compras`)
  return vista(w, persona)
}

// Lo que cada persona recibe

/** Lo que eligió la persona: «Elegir fechas» al revés es un error y ningún rango. */
function elegidasDe(w: World, v: Vista): FechasElegidas {
  if (v.compras.opcion !== 'elegir-fechas') return { ok: true, rango: rangoDe(v.compras.opcion, w.hoy) }
  return v.compras.fechas ? { ok: true, rango: v.compras.fechas } : { ok: false, error: v.compras.error ?? '' }
}

/** El rango que ve la persona, o null si «Elegir fechas» está al revés. */
function rangoVisto(w: World, v: Vista): Rango | null {
  const elegidas = elegidasDe(w, v)
  return elegidas.ok ? elegidas.rango : null
}

interface ListaRecibida {
  rango: Rango | null
  lineas: LineaDeCompras[]
  tildes: TildeDeCompras[]
  /** El error o el mensaje que se ve en lugar de la lista, si hay. */
  error: string | null
  /** Si algún día del rango tiene una comida con recetas. */
  conComidaElegida: boolean
}

/** Lo que recibe la persona: la lista y los tildes de su grupo (o de lo guardado, sin conexión), y nada si no tiene sesión o grupo. */
function listaDeLaPersona(w: World, persona: string): ListaRecibida {
  const v = vista(w, persona)
  const lo = loVisto(w, persona)
  const mostrada = rangoParaMostrar(elegidasDe(w, v), lo.guardados, conConexion(w, persona))
  if (!mostrada.ok) return { rango: null, lineas: [], tildes: [], error: mostrada.error, conComidaElegida: false }
  if (!lo.grupo) return { rango: mostrada.rango, lineas: [], tildes: [], error: null, conComidaElegida: false }
  const items = itemsDelRango(mostrada.rango, lo.dias, lo.recetas)
  return {
    rango: mostrada.rango,
    lineas: lineasDeLaLista(items, mostrada.rango, lo.tildes),
    tildes: lo.tildes,
    error: null,
    conComidaElegida: hayComidaElegida(mostrada.rango, lo.dias, lo.recetas),
  }
}

export function mensajeDeCompras(w: World, persona: string): string | null {
  const lista = listaDeLaPersona(w, persona)
  if (lista.error !== null) return lista.error
  return mensajeDeLaLista(lista.lineas.map((l) => l.item), lista.conComidaElegida)
}

// Acciones

function elegirElRango(w: World, persona: string, nombre: string): void {
  enCompras(w, persona)
  const v = limpiar(w, persona)
  v.compras = { opcion: opcionEscrita(nombre), fechas: null, error: null }
}

function elegirLasFechas(w: World, persona: string, inicio: string, fin: string): void {
  enCompras(w, persona)
  const v = limpiar(w, persona)
  const elegidas = elegirFechas(fechaEscrita(inicio), fechaEscrita(fin))
  v.compras = elegidas.ok
    ? { opcion: 'elegir-fechas', fechas: elegidas.rango, error: null }
    : { opcion: 'elegir-fechas', fechas: null, error: elegidas.error }
}

function elegir(w: World, persona: string, columna: string): void {
  let m = /^el rango "([^"]+)"$/.exec(columna)
  if (m) return elegirElRango(w, persona, m[1])
  m = /^las fechas del (.+) al (.+)$/.exec(columna)
  if (m) return elegirLasFechas(w, persona, m[1], m[2])
  throw new Error(`Valor desconocido: "${columna}"`)
}

type Llegada = 'normal' | 'sin-llegar' | 'rechazado'

/** P tilda o destilda en Compras: sin conexión queda pendiente; con conexión, llega al grupo salvo que no llegue o lo rechacen. */
function cambiarTilde(w: World, persona: string, texto: string, accion: 'tildar' | 'destildar', llegada: Llegada = 'normal'): void {
  enCompras(w, persona)
  const { rango, lineas } = listaDeLaPersona(w, persona)
  assert.ok(rango, `${persona} no ve ninguna lista`)
  const linea = lineas.find((l) => l.item.texto === texto && l.tildado === (accion === 'destildar'))
  assert.ok(linea, `${persona} no ve el ítem "${texto}" para ${accion}`)
  assert.ok(accionesDeLaLinea(linea).includes(accion), `${persona} no puede ${accion} "${texto}"`)
  const d = dispositivo(w, persona)
  const v = limpiar(w, persona)
  v.foco = focoAlTildar(linea.item)
  const pendiente = (): void => {
    assert.ok(d.guardado, `${persona} no tiene nada guardado donde anotar el tilde`)
    d.guardado = { ...d.guardado, pendientes: anotarPendiente(d.guardado.pendientes, accion, rango, linea.item) }
  }
  if (llegada === 'sin-llegar') {
    pendiente()
    v.aviso = siFallaElEnvio('sin-conexion', d.guardado?.pendientes ?? []).aviso
    return
  }
  if (llegada === 'rechazado') {
    v.aviso = siFallaElEnvio('rechazado', []).aviso
    return
  }
  if (conexionDe(w, persona) === 'no') return pendiente()
  const g = grupoDe(w, persona)
  assert.ok(g, `${persona} no tiene grupo`)
  aplicar(w, persona, () => {
    const tildes = w.tildes.get(g.id) ?? []
    w.tildes.set(g.id, accion === 'tildar' ? tildar(tildes, rango, linea.item) : destildar(tildes, rango, linea.item))
  })
}

function quiere(w: World, persona: string, accion: string, llegada: Llegada): void {
  const m = /^(tildar|destildar) "(.+)"$/.exec(accion)
  if (!m) throw new Error(`Acción desconocida: "${accion}"`)
  cambiarTilde(w, persona, m[2], m[1] as 'tildar' | 'destildar', llegada)
  if (llegada === 'sin-llegar') sincronizar(w, persona)
}

// Resultados

function notada(lineas: LineaDeCompras[]): string {
  return lineas.length === 0 ? 'nada' : lineas.map((l) => `${l.tildado ? '✓ ' : ''}${l.item.texto}`).join('; ')
}

function veLaLista(w: World, persona: string, esperada: string): void {
  enCompras(w, persona)
  assert.equal(notada(listaDeLaPersona(w, persona).lineas), esperada)
}

/** La clave del ítem que se ve con ese texto, tildado o no. */
export function claveDelItem(w: World, persona: string, texto: string): string {
  enCompras(w, persona)
  const linea = listaDeLaPersona(w, persona).lineas.find((l) => l.item.texto === texto)
  assert.ok(linea, `${persona} no ve el ítem "${texto}"`)
  return linea.item.clave
}

function noVeNingunaLista(w: World, persona: string): void {
  enCompras(w, persona)
  const { rango, lineas } = listaDeLaPersona(w, persona)
  assert.equal(rango, null)
  assert.deepEqual(lineas, [])
}

function veLaPestanaEn(w: World, persona: string, nombre: string): void {
  const v = enCompras(w, persona)
  assert.equal(NOMBRE_DE_RANGO[v.compras.opcion], nombre)
}

function veLasFechas(w: World, persona: string, texto: string): void {
  const v = enCompras(w, persona)
  const rango = rangoVisto(w, v)
  assert.ok(rango, `${persona} no ve fechas`)
  assert.equal(textoDelRango(rango), texto)
}

function veLosRangos(w: World, persona: string, lista: string): void {
  enCompras(w, persona)
  assert.deepEqual(OPCIONES_DE_RANGO.map((o) => NOMBRE_DE_RANGO[o]), lista.split(', '))
}

function noVeComoCambiarLaLista(w: World, persona: string): void {
  enCompras(w, persona)
  assert.deepEqual(ACCIONES_DE_LA_LISTA, [])
  for (const linea of listaDeLaPersona(w, persona).lineas) {
    assert.deepEqual(accionesDeLaLinea(linea), linea.tildado ? ['destildar'] : ['tildar'])
  }
}

function noVeLaListaDe(w: World, persona: string, nombreDelGrupo: string): void {
  const ajeno = grupoNombrado(w, nombreDelGrupo)
  const propio = loVisto(w, persona).grupo
  assert.notEqual(propio?.id, ajeno.id, `${persona} es de "${nombreDelGrupo}"`)
  const recibida = listaDeLaPersona(w, persona)
  for (const tilde of w.tildes.get(ajeno.id) ?? []) {
    assert.equal(recibida.tildes.some((t) => JSON.stringify(t) === JSON.stringify(tilde)), false)
  }
  // Los ítems salen de las recetas y los días que la persona recibe: ninguno puede ser del grupo ajeno.
  const lo = loVisto(w, persona)
  const recetasAjenas = new Set((w.recetas.get(ajeno.id) ?? []).map((r) => r.id))
  assert.deepEqual(lo.recetas.filter((r) => recetasAjenas.has(r.id)), [], `${persona} recibe recetas de "${nombreDelGrupo}"`)
  for (const [fecha, dia] of w.calendarios.get(ajeno.id) ?? []) {
    if (recibida.rango && lo.dias.has(fecha)) assert.notDeepEqual(lo.dias.get(fecha), dia, `${persona} recibe el ${fecha} de "${nombreDelGrupo}"`)
  }
}

function noQuedaNingunTilde(w: World, nombreDelGrupo: string): void {
  const borrado = w.borrados.find((b) => b.nombre === nombreDelGrupo)
  assert.ok(borrado, `"${nombreDelGrupo}" nunca existió`)
  assert.equal(w.tildes.has(borrado.id), false)
}

export const pasosDeCompras: StepDefinition[] = [
  // Acciones
  { pattern: new RegExp(`^(\\S+) elige (${COLUMNA})$`), run: elegir },
  { pattern: /^(\S+) elige el rango "([^"]+)"$/, run: elegirElRango },
  { pattern: /^(\S+) elige las fechas del (.+) al (.+)$/, run: elegirLasFechas },
  { pattern: /^(\S+) quiere (.+) y no llega por falta de conexión$/, run: (w, p, a) => quiere(w, p, a, 'sin-llegar') },
  { pattern: /^(\S+) quiere (.+) y es rechazado$/, run: (w, p, a) => quiere(w, p, a, 'rechazado') },
  { pattern: /^(\S+) tilda "([^"]+)"$/, run: (w, p, x) => cambiarTilde(w, p, x, 'tildar') },
  { pattern: /^(\S+) destilda "([^"]+)"$/, run: (w, p, x) => cambiarTilde(w, p, x, 'destildar') },
  // Resultados
  { pattern: /^(\S+) ve la pestaña Compras en "([^"]+)"$/, run: veLaPestanaEn },
  { pattern: /^(\S+) ve los rangos: (.+)$/, run: veLosRangos },
  { pattern: /^(\S+) ve las fechas "([^"]+)"$/, run: veLasFechas },
  { pattern: /^(\S+) ve la lista: (.+)$/, run: veLaLista },
  { pattern: /^(\S+) no ve ninguna lista$/, run: noVeNingunaLista },
  { pattern: /^(\S+) no ve cómo agregar ni quitar ítems, destildar todo, compartir ni copiar la lista$/, run: noVeComoCambiarLaLista },
  { pattern: /^(\S+) no ve la lista de compras ni los tildes de "([^"]+)"$/, run: noVeLaListaDe },
  { pattern: /^no queda ningún tilde de "([^"]+)"$/, run: noQuedaNingunTilde },
]
