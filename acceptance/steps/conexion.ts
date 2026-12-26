import assert from 'node:assert/strict'
import { aQuienesPuedeSacar } from '../../src/core/grupo'
import { ACCION_FALLIDA } from '../../src/core/textos'
import { avisoDeArriba, estaPrendido, type Control } from '../../src/core/sin-conexion'
import { conConexion, dispositivo, idDelDispositivo, loVisto, ponerseAlDia, sincronizar, tieneGrupoSabido } from './dispositivo'
import { diaDeLaPersona } from './diario'
import { alLlegarLosDatos, recetasDeLaPersona } from './recetas'
import { abrirLinkConCodigo, codigoAnterior, codigoVigente, confirmar, entrar, recibido, reiniciarVista, vista } from './repositorio'
import type { StepDefinition, World } from './world'

// Estado

function seQuedaSinConexion(w: World, persona: string): void {
  sincronizar(w, persona)
  dispositivo(w, persona).conexion = 'no'
}

/** Vuelve la conexión (o llegan los datos de una lenta): con la app abierta llega todo, se mandan los pendientes y se aplica lo de §5. */
function llegaLaConexion(w: World, persona: string, rechazado: boolean): void {
  const eraSoloAviso = recibido(w, persona).pantalla === 'solo-aviso'
  dispositivo(w, persona).conexion = 'si'
  const enviado = vista(w, persona).enviando
  vista(w, persona).enviando = null
  enviado?.()
  ponerseAlDia(w, persona, { conAviso: true, rechazado })
  alLlegarLosDatos(w, persona)
  if (eraSoloAviso && vista(w, persona).appAbierta) reiniciarVista(w, persona)
}

function sinNadaGuardado(w: World, persona: string): void {
  vista(w, persona)
  const d = dispositivo(w, persona)
  d.guardado = null
  d.tieneGrupo = null
  d.recibiendo = false
  d.recetasSinLeer = false
}

/** P, sin nada guardado, recibe todo lo del grupo menos las recetas. */
function lasRecetasTardan(w: World, persona: string): void {
  sinNadaGuardado(w, persona)
  dispositivo(w, persona).recetasSinLeer = true
}

function llegan(w: World, persona: string): void {
  dispositivo(w, persona).recetasSinLeer = false
  sincronizar(w, persona)
}

/** Abre el link del grupo desde otro dispositivo de P y confirma; el dispositivo de siempre queda como estaba. */
function pasarseDesdeOtroDispositivo(w: World, persona: string, grupo: string): void {
  const antes = structuredClone(vista(w, persona))
  w.dispositivoDe.set(persona, `${persona} (otro)`)
  try {
    abrirLinkConCodigo(w, persona, codigoVigente(w, grupo))
    if (vista(w, persona).pendiente) confirmar(w, persona)
  } finally {
    w.dispositivoDe.delete(persona)
    w.vistas.set(persona, antes)
  }
}

function entraEnElDispositivoDe(w: World, quien: string, dueno: string): void {
  w.dispositivoDe.set(quien, idDelDispositivo(w, dueno))
  entrar(w, quien, 'elige su cuenta')
}

// Resultados

function veArriba(w: World, persona: string, texto: string): void {
  assert.equal(avisoDe(w, persona), texto)
}

function avisoDe(w: World, persona: string): string | null {
  return avisoDeArriba({ conSesion: w.sesiones.has(persona), tieneGrupo: tieneGrupoSabido(w, persona), conConexion: conConexion(w, persona) })
}

function veSoloElAviso(w: World, persona: string, texto: string): void {
  assert.equal(recibido(w, persona).pantalla, 'solo-aviso', `${persona} ve algo más que el aviso`)
  veArriba(w, persona, texto)
}

function veElLinkAnterior(w: World, persona: string, grupo: string): void {
  assert.equal(recibido(w, persona).grupo?.codigo, codigoAnterior(w, grupo))
}

/** Los controles de la pantalla: el texto de cada uno en los pasos y el control de `core` al que corresponde. */
const CONTROLES: [RegExp, Control, string[]][] = [
  [/^"\+"$/, 'agregar-receta', ['recetas']],
  [/^el buscador$/, 'buscar-recetas', ['recetas']],
  [/^"Editar"$/, 'editar-receta', ['receta']],
  [/^"Borrar"$/, 'borrar-receta', ['receta']],
  [/^volver$/, 'volver', ['receta', 'dia']],
  [/^el buscador del almuerzo$/, 'buscador-de-comida', ['dia']],
  [/^el buscador de la cena$/, 'buscador-de-comida', ['dia']],
  [/^la cruz de "[^"]+"$/, 'quitar-de-comida', ['dia']],
  [/^Personas del almuerzo$/, 'personas', ['dia']],
  [/^Personas de la cena$/, 'personas', ['dia']],
  [/^la receta "[^"]+"$/, 'abrir-receta', ['dia', 'recetas']],
  [/^"Nuevo link"$/, 'nuevo-link', ['grupo']],
  [/^"Sacar" junto a \S+$/, 'sacar', ['grupo']],
  [/^"Salir del grupo"$/, 'salir-del-grupo', ['grupo']],
  [/^copiar el link$/, 'copiar-link', ['grupo']],
  [/^"Cerrar sesión"$/, 'cerrar-sesion', ['grupo']],
  [/^"Guardar"$/, 'guardar-receta', ['formulario']],
  [/^"Cancelar"$/, 'cancelar', ['formulario']],
  [/^los campos$/, 'campos-del-formulario', ['formulario']],
]

function vistoEnLaPantalla(w: World, persona: string, texto: string, pantallas: string[]): void {
  const { pantalla } = recibido(w, persona)
  assert.ok(pantallas.includes(pantalla), `${persona} no ve ${texto} en la pantalla ${pantalla}`)
  const v = vista(w, persona)
  const receta = /"([^"]+)"/.exec(texto)?.[1]
  if (receta && pantalla === 'dia') {
    const dia = diaDeLaPersona(w, persona, v.dia!)
    const vista_ = recetasDeLaPersona(w, persona).find((r) => r.nombre === receta)
    assert.ok(vista_ && [...dia.almuerzo.recetas, ...dia.cena.recetas].includes(vista_.id), `${persona} no ve "${receta}" en el día`)
  }
  const sacar = /^"Sacar" junto a (\S+)$/.exec(texto)?.[1]
  if (sacar) {
    const g = loVisto(w, persona).grupo
    assert.ok(g && aQuienesPuedeSacar(g, persona).some((m) => m.nombre === sacar), `${persona} no ve "Sacar" junto a ${sacar}`)
  }
}

function controlesVistos(w: World, persona: string, lista: string, prendidos: boolean): void {
  for (const texto of lista.split(/, (?=["a-zA-Z])/)) {
    const encontrado = CONTROLES.find(([forma]) => forma.test(texto))
    assert.ok(encontrado, `Control desconocido: "${texto}"`)
    const [, control, pantallas] = encontrado
    vistoEnLaPantalla(w, persona, texto, pantallas)
    assert.equal(estaPrendido(control, conConexion(w, persona)), prendidos, `${texto} de ${persona}`)
  }
}

export const pasosDeConexion: StepDefinition[] = [
  { pattern: /^(\S+) se queda sin conexión$/, run: seQuedaSinConexion },
  { pattern: /^(\S+) vuelve a tener conexión$/, run: (w, p) => llegaLaConexion(w, p, false) },
  { pattern: /^(\S+) vuelve a tener conexión y lo que manda es rechazado$/, run: (w, p) => llegaLaConexion(w, p, true) },
  { pattern: /^la conexión de (\S+) es lenta$/, run: (w, p) => void (dispositivo(w, p).conexion = 'lenta') },
  { pattern: /^a (\S+) le llegan los datos$/, run: (w, p) => llegaLaConexion(w, p, false) },
  { pattern: /^(\S+) no tiene nada guardado en el dispositivo$/, run: sinNadaGuardado },
  { pattern: /^las recetas tardan en llegar a (\S+)$/, run: lasRecetasTardan },
  { pattern: /^a (\S+) le llegan las recetas$/, run: llegan },
  { pattern: /^la sesión de (\S+) deja de servir$/, run: (w, p) => void (dispositivo(w, p).sesionSirve = false) },
  { pattern: /^(\S+) se pasa a "([^"]+)" desde otro dispositivo$/, run: pasarseDesdeOtroDispositivo },
  { pattern: /^(\S+) entra con Google en el dispositivo de (\S+)$/, run: entraEnElDispositivoDe },
  // Resultados
  { pattern: /^(\S+) ve arriba el aviso "(.+)"$/, run: veArriba },
  { pattern: /^(\S+) no ve ningún aviso arriba$/, run: (w, p) => assert.equal(avisoDe(w, p), null) },
  { pattern: /^(\S+) ve solo el aviso "(.+)"$/, run: veSoloElAviso },
  { pattern: /^(\S+) ve el link anterior de "([^"]+)"$/, run: veElLinkAnterior },
  { pattern: /^(\S+) no ve un aviso de que la acción falló$/, run: (w, p) => assert.notEqual(vista(w, p).aviso, ACCION_FALLIDA) },
  { pattern: /^(\S+) ve apagados: (.+)$/, run: (w, p, l) => controlesVistos(w, p, l, false) },
  { pattern: /^(\S+) ve prendidos: (.+)$/, run: (w, p, l) => controlesVistos(w, p, l, true) },
]
