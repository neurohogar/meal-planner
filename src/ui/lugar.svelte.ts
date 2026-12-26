import { tick, untrack } from 'svelte'
import {
  alDesplazarse,
  alTocarAlgoQueSeRecuerda,
  alturaActual,
  elFocoSePerdio,
  enfocar,
  irALaAltura,
  llevarALaVistaYEnfocar,
  marcado,
  marcadoQueEmpieza,
} from '../adapters/pantalla'
import { enPantallaAncha } from '../adapters/navegador'
import type { NombreDeComida } from '../core/dia'
import { fechaISO } from '../core/mes'
import {
  atrasQuedaParaElNavegador,
  focoAlAbrir,
  focoAlCerrarElBuscador,
  focoAlVolver,
  pantallaAnterior,
  primerError,
  queHaceElAtras,
  type Foco,
  type Lugar,
  type SituacionDelAtras,
} from '../core/lugar'
import { calendarioEstado, cerrarElBuscadorDeLaComida, volverAlMes } from './calendario.svelte'
import { alturaGuardada, guardarLaAltura, olvidarLaAltura, olvidarLasAlturas, ALTURA_DEL_CALENDARIO } from './alturas'
import { cancelar, cancelarCrear, estado, pantalla, verElCalendario, volverDelGrupo } from './estado.svelte'
import {
  cancelarLaPregunta,
  pedirCancelar,
  recetaAbierta,
  recetasEstado,
  volverALaListaDeRecetas,
} from './recetas.svelte'

const PANTALLAS_CON_FORMULARIO = ['editar', 'receta-nueva', 'crear-desde-el-buscador']
const PANTALLAS_DE_RECETA = ['receta', ...PANTALLAS_CON_FORMULARIO]
const PESTANAS_Y_GRUPO = ['calendario', 'recetas', 'compras', 'grupo']

/** Qué pantalla se ve, con lo que `core` necesita para saber adónde vuelve (S20). */
export function lugarActual(): Lugar {
  const visible = pantalla()
  if (visible === 'entrada') return { pantalla: 'entrada' }
  if (visible === 'solo-aviso' || visible === 'sin-grupo') {
    return { pantalla: estado.creando && estado.pendiente === null && visible === 'sin-grupo' ? 'crear-grupo' : 'sin-grupo' }
  }
  if (visible === 'grupo') {
    return { pantalla: 'grupo', pestanaAnterior: estado.vista === 'grupo' ? estado.pestanaAnterior : estado.vista }
  }
  const e = recetasEstado
  if (visible === 'recetas') {
    if (e.origen !== null) return { pantalla: 'recetas' }
    if (e.vista === 'formulario') {
      return e.abierta === null ? { pantalla: 'receta-nueva' } : { pantalla: 'editar', recetaId: e.abierta, dia: null }
    }
    if (e.vista === 'receta' && e.abierta !== null && recetaAbierta()) return { pantalla: 'receta', recetaId: e.abierta, dia: null }
    return { pantalla: 'recetas' }
  }
  if (visible === 'compras') return { pantalla: 'compras' }
  const origen = e.origen
  if (origen !== null && e.vista === 'formulario') {
    return origen.crearEn !== null || e.abierta === null
      ? { pantalla: 'crear-desde-el-buscador', dia: origen.fecha }
      : { pantalla: 'editar', recetaId: e.abierta, dia: origen.fecha }
  }
  if (origen !== null && e.vista === 'receta' && e.abierta !== null && recetaAbierta()) {
    return { pantalla: 'receta', recetaId: e.abierta, dia: origen.fecha }
  }
  if (calendarioEstado.dia) return { pantalla: 'dia', fecha: calendarioEstado.dia }
  return { pantalla: 'calendario' }
}

/** Qué pregunta se ve ahora: la de la receta o la del grupo. */
function preguntaVisible(lugar: Lugar): 'receta' | 'grupo' | null {
  if (recetasEstado.pregunta !== null && PANTALLAS_DE_RECETA.includes(lugar.pantalla)) return 'receta'
  if (estado.pendiente !== null && ['grupo', 'sin-grupo', 'crear-grupo'].includes(lugar.pantalla)) return 'grupo'
  return null
}

function situacion(): SituacionDelAtras {
  const lugar = lugarActual()
  return {
    lugar,
    ocupado: estado.ocupado || recetasEstado.ocupado,
    hayPregunta: preguntaVisible(lugar) !== null,
    buscadorDelDia: lugar.pantalla === 'dia' ? calendarioEstado.buscando : null,
    formulario: PANTALLAS_CON_FORMULARIO.includes(lugar.pantalla) ? recetasEstado.formulario : null,
  }
}

/** La app tiene algo que deshacer con el atrás: hace falta la entrada extra del historial. */
export function hacenFaltaEntradasDelHistorial(): boolean {
  // Mientras algo se guarda el atrás no hace nada (S24), pero en una primera pantalla no hay nada que deshacer: es del navegador (S25).
  return !atrasQuedaParaElNavegador({ ...situacion(), ocupado: false })
}

/** S19 a S25: lo que hace el atrás de la persona. Pregunta a `core` y ejecuta lo que dice. */
export function alAtras(): void {
  const situacionActual = situacion()
  const atras = queHaceElAtras(situacionActual)
  switch (atras.tipo) {
    case 'nada':
    case 'salir':
      return
    case 'cerrar-pregunta':
      if (preguntaVisible(situacionActual.lugar) === 'receta') cancelarLaPregunta()
      else cancelar()
      return
    case 'cerrar-buscador':
      cerrarConFoco(atras.comida)
      return
    case 'preguntar':
      pedirCancelar()
      return
    case 'volver':
      volverUnaPantalla(situacionActual.lugar)
  }
}

/** S7, S23: Escape y el atrás cierran el buscador del día y el foco queda en su campo. */
export function cerrarConFoco(comida: NombreDeComida): void {
  // Primero el foco: el campo, al recibirlo, solo abre el buscador (que ya está abierto); después se cierra.
  enfocarEn(focoAlCerrarElBuscador(comida))
  cerrarElBuscadorDeLaComida()
}

/** Lo mismo que hacen «Volver» y «Cancelar» (S20); el formulario sin cambios sale como «Cancelar». */
function volverUnaPantalla(lugar: Lugar): void {
  switch (lugar.pantalla) {
    case 'crear-grupo':
      cancelarCrear()
      return
    case 'recetas':
    case 'compras':
      verElCalendario()
      return
    case 'dia':
      volverAlMes()
      return
    case 'grupo':
      volverDelGrupo()
      return
    case 'receta':
      volverALaListaDeRecetas()
      return
    case 'editar':
    case 'receta-nueva':
    case 'crear-desde-el-buscador':
      pedirCancelar()
      return
    default:
      return
  }
}

// --- Altura y foco al cambiar de pantalla (S11 a S14, S17) -------------------------------------------------------

const claveDeAltura = (lugar: Lugar): string => (lugar.pantalla === 'calendario' ? ALTURA_DEL_CALENDARIO : lugar.pantalla)
const esPestana = (lugar: Lugar): boolean => PESTANAS_Y_GRUPO.includes(lugar.pantalla)

/** Las pantallas que se cierran para llegar de `desde` a `hasta` yendo para atrás; null si `hasta` no está en ese camino. */
function pantallasHasta(desde: Lugar, hasta: Lugar): Lugar[] | null {
  if (esPestana(desde)) return null
  const cerradas = [desde]
  let actual = pantallaAnterior(desde)
  while (actual) {
    if (actual.pantalla === hasta.pantalla) return cerradas
    if (esPestana(actual)) return null
    cerradas.push(actual)
    actual = pantallaAnterior(actual)
  }
  return null
}

const SIN_GRUPO = ['entrada', 'sin-grupo']
const empiezaOTerminaSinGrupo = (a: Lugar, b: Lugar): boolean =>
  SIN_GRUPO.some((p) => a.pantalla === p || b.pantalla === p) && !(a.pantalla === 'crear-grupo' || b.pantalla === 'crear-grupo')

let ultimoLugar: Lugar | null = null
/** Lo último que se tocó y se recuerda (`data-vuelve`): a eso vuelve el foco. */
let ultimoToque: string | null = null

export function recordarLosToques(): () => void {
  return alTocarAlgoQueSeRecuerda((valor) => (ultimoToque = valor))
}

function selectorDe(foco: Foco): string {
  switch (foco.en) {
    case 'titulo':
      return marcado('foco', 'titulo')
    case 'campo':
      return marcado('foco', `campo:${foco.campo}`)
    case 'fila':
      return marcado('foco', `fila:${foco.clave}:${foco.campo}`)
    case 'dia':
      return marcado('vuelve', `dia:${fechaISO(foco.fecha)}`)
    case 'receta': {
      const propio = `receta:${foco.recetaId}`
      return ultimoToque?.startsWith(propio) ? marcado('vuelve', ultimoToque) : marcadoQueEmpieza('vuelve', propio)
    }
    case 'boton':
      return marcado('foco', `boton:${foco.boton}`)
    case 'buscador':
      return marcado('foco', `buscador:${foco.comida}`)
    case 'item':
      return marcado('foco', `item:${foco.clave}`)
  }
}

/** Da el foco sin mover la pantalla (S14). Si eso ya no está, `alternativa` (el título de la pantalla). */
export function enfocarEn(foco: Foco | null, alternativa: Foco | null = { en: 'titulo' }): void {
  if (!foco) return
  if (enfocar(selectorDe(foco))) return
  if (alternativa) enfocar(selectorDe(alternativa))
}

/**
 * Se llama antes de que cambie lo que se ve (`$effect.pre`): ahí todavía está dibujada la pantalla de la que se sale y se
 * lee a qué altura estaba. Después de dibujar la nueva se la acomoda: desde arriba si se abre, donde estaba si se vuelve.
 */
export function alCambiarElLugar(siguiente: Lugar): void {
  const anterior = ultimoLugar
  ultimoLugar = siguiente
  if (!anterior) return
  const altura = alturaActual()

  if (empiezaOTerminaSinGrupo(anterior, siguiente)) {
    olvidarLasAlturas()
    // En pantalla angosta el mes arranca mostrando hoy (S5): lo acomoda el propio mes.
    if (!(siguiente.pantalla === 'calendario' && !enPantallaAncha())) void acomodar(() => irALaAltura(0))
    return
  }

  const cerradas = pantallasHasta(anterior, siguiente)
  const abierta = pantallasHasta(siguiente, anterior) !== null
  if (cerradas) {
    // Se vuelve: lo que se cierra se olvida y se ve la pantalla de atrás donde estaba.
    for (const lugar of cerradas) olvidarLaAltura(claveDeAltura(lugar))
  } else {
    guardarLaAltura(claveDeAltura(anterior), altura)
    if (abierta) olvidarLaAltura(claveDeAltura(siguiente))
  }

  const guardada = alturaGuardada(claveDeAltura(siguiente))
  // En pantalla angosta el mes sin altura guardada arranca mostrando hoy (S5): lo acomoda el propio mes.
  const loAcomodaElMes = siguiente.pantalla === 'calendario' && guardada === null && !enPantallaAncha()
  void acomodar(() => {
    if (!loAcomodaElMes) irALaAltura(guardada ?? 0)
    if (abierta) enfocarEn(focoAlAbrir(siguiente))
    else if (cerradas) {
      const sigue = recetasEstado.recetas.some((receta) => 'recetaId' in anterior && receta.id === anterior.recetaId)
      enfocarEn(focoAlVolver(anterior, sigue))
    }
    if (!loAcomodaElMes) irALaAltura(guardada ?? 0)
  })
}

async function acomodar(hacer: () => void): Promise<void> {
  await tick()
  untrack(hacer)
}

/** S16: al tocar «Guardar» con errores, la pantalla va al primero y el foco queda en su campo. */
export async function irAlPrimerError(): Promise<void> {
  await tick()
  const e = recetasEstado
  const foco = e.errores && e.formulario ? primerError(e.errores, e.formulario.filas) : e.errorDeNombre ? ({ en: 'campo', campo: 'nombre' } as const) : null
  if (foco) llevarALaVistaYEnfocar(selectorDe(foco))
}

/** S18: al tildar o destildar, el foco sigue en ese ítem aunque haya cambiado de lugar, y la pantalla no se mueve. */
export async function conservarElLugarAlTildar(hacer: () => Promise<void>, foco: Foco): Promise<void> {
  // La altura que vale es la última en que la persona dejó la pantalla, no la del toque: con mala señal la respuesta tarda y
  // ella puede seguir desplazándose mientras tanto.
  let altura = alturaActual()
  const dejarDeSeguir = alDesplazarse(() => (altura = alturaActual()))
  const lugar = ultimoLugar
  try {
    await hacer()
    await tick()
  } finally {
    dejarDeSeguir()
  }
  // Si en el medio la persona pasó a otra pantalla, esa ya se acomodó sola.
  if (ultimoLugar !== lugar) return
  if (Math.abs(alturaActual() - altura) > 1) irALaAltura(altura)
  // El foco solo se repone si se perdió (el navegador lo suelta al mover el ítem): si la persona tocó otro ítem o control, es de él.
  if (elFocoSePerdio()) {
    enfocarEn(foco, null)
    if (Math.abs(alturaActual() - altura) > 1) irALaAltura(altura)
  }
}
