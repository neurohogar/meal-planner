import type { ItemDeCompras } from './compras'
import type { NombreDeComida } from './dia'
import { preguntaAlCancelar, type Formulario } from './formulario'
import type { Fecha } from './mes'
import type { Pestana } from './pantalla'
import type { CampoDeFila, CampoDeReceta, ErroresDeReceta, FilaEscrita } from './receta'

/**
 * La pantalla que se ve, con lo que hace falta para saber adónde vuelve. Las pestañas son sin nada abierto; el mes,
 * el rango y lo escrito en un buscador no son parte del lugar (S21). `dia` es el día desde donde se abrió la receta
 * o su edición, o null si se abrió desde la lista de Recetas.
 */
export type Lugar =
  | { pantalla: 'entrada' | 'sin-grupo' | 'crear-grupo' | 'receta-nueva' | Pestana }
  | { pantalla: 'grupo'; pestanaAnterior: Pestana | null }
  | { pantalla: 'dia'; fecha: Fecha }
  | { pantalla: 'receta' | 'editar'; recetaId: string; dia: Fecha | null }
  | { pantalla: 'crear-desde-el-buscador'; dia: Fecha }

/** Lo que se ve cuando se usa el atrás. */
export interface SituacionDelAtras {
  lugar: Lugar
  /** Algo se está guardando o borrando, con los botones bloqueados. */
  ocupado: boolean
  /** Hay una pregunta abierta: «¿Descartar los cambios?», «¿Borrar «X»?», salir, sacar o cambio de grupo. */
  hayPregunta: boolean
  /** La comida cuyo buscador del día está abierto, o null. */
  buscadorDelDia: NombreDeComida | null
  /** El formulario de receta abierto, o null. */
  formulario: Formulario | null
}

export type Atras =
  | { tipo: 'nada' }
  | { tipo: 'cerrar-pregunta' }
  | { tipo: 'cerrar-buscador'; comida: NombreDeComida }
  | { tipo: 'preguntar'; pregunta: string }
  | { tipo: 'volver'; a: Lugar }
  | { tipo: 'salir' }

/** Adónde va el foco. `titulo` es el título de la pantalla que queda a la vista. */
export type Foco =
  | { en: 'titulo' }
  | { en: 'campo'; campo: CampoDeReceta }
  | { en: 'fila'; clave: string; campo: CampoDeFila }
  | { en: 'dia'; fecha: Fecha }
  | { en: 'receta'; recetaId: string }
  | { en: 'boton'; boton: 'Editar' | '+' }
  | { en: 'buscador'; comida: NombreDeComida }
  | { en: 'item'; clave: string }

/**
 * S20, S21, S25: la pantalla anterior, la que hoy deshacen «Volver» y «Cancelar»; null en el Calendario sin nada
 * abierto y en las primeras pantallas (la de entrada y la sin grupo), donde el atrás queda para el navegador.
 */
export function pantallaAnterior(lugar: Lugar): Lugar | null {
  return anteriorFija(lugar.pantalla) ?? anteriorSegunDondeSeAbrio(lugar)
}

const PESTANAS_Y_GRUPO: readonly Lugar['pantalla'][] = ['calendario', 'recetas', 'compras', 'grupo']

/** S20: las pantallas que se cierran al volver de `desde` hasta `hasta`; null si `hasta` no está en ese camino. */
export function pantallasHasta(desde: Lugar, hasta: Lugar): Lugar[] | null {
  if (PESTANAS_Y_GRUPO.includes(desde.pantalla)) return null
  const cerradas = [desde]
  let actual = pantallaAnterior(desde)
  while (actual) {
    if (actual.pantalla === hasta.pantalla) return cerradas
    if (PESTANAS_Y_GRUPO.includes(actual.pantalla)) return null
    cerradas.push(actual)
    actual = pantallaAnterior(actual)
  }
  return null
}

/** Las pantallas que siempre vuelven al mismo lugar. */
function anteriorFija(pantalla: Lugar['pantalla']): Lugar | null {
  switch (pantalla) {
    case 'crear-grupo':
      return { pantalla: 'sin-grupo' }
    case 'recetas':
    case 'compras':
    case 'dia':
      return { pantalla: 'calendario' }
    case 'receta-nueva':
      return { pantalla: 'recetas' }
    default:
      return null
  }
}

/** Las que vuelven según de dónde se abrieron; las primeras pantallas y el Calendario no tienen anterior. */
function anteriorSegunDondeSeAbrio(lugar: Lugar): Lugar | null {
  switch (lugar.pantalla) {
    case 'grupo':
      return { pantalla: lugar.pestanaAnterior ?? 'calendario' }
    case 'receta':
      return lugar.dia ? { pantalla: 'dia', fecha: lugar.dia } : { pantalla: 'recetas' }
    case 'editar':
      return { pantalla: 'receta', recetaId: lugar.recetaId, dia: lugar.dia }
    case 'crear-desde-el-buscador':
      return { pantalla: 'dia', fecha: lugar.dia }
    default:
      return null
  }
}

/**
 * S19 a S25: qué hace el atrás, en este orden: mientras algo se guarda o se borra, nada; con una pregunta abierta,
 * cerrarla como «Cancelar»; con el buscador del día abierto, cerrarlo como «Escape»; en el formulario con cambios,
 * preguntar «¿Descartar los cambios?»; si no, volver a la pantalla anterior, o dejar el atrás al navegador. Nunca confirma nada.
 */
export function queHaceElAtras({ lugar, ocupado, hayPregunta, buscadorDelDia, formulario }: SituacionDelAtras): Atras {
  if (ocupado) return { tipo: 'nada' }
  if (hayPregunta) return { tipo: 'cerrar-pregunta' }
  if (buscadorDelDia) return { tipo: 'cerrar-buscador', comida: buscadorDelDia }
  const pregunta = formulario ? preguntaAlCancelar(formulario) : null
  if (pregunta) return { tipo: 'preguntar', pregunta }
  const anterior = pantallaAnterior(lugar)
  return anterior ? { tipo: 'volver', a: anterior } : { tipo: 'salir' }
}

/** S25: el atrás queda para el navegador (sale de la app) solo si la app no tiene nada que deshacer con él. */
export function atrasQuedaParaElNavegador(situacion: SituacionDelAtras): boolean {
  return queHaceElAtras(situacion).tipo === 'salir'
}

/** S17, S11: al abrir un día o una receta, el foco va a su título; al abrir un formulario de receta, al campo nombre. */
export function focoAlAbrir(lugar: Lugar): Foco | null {
  switch (lugar.pantalla) {
    case 'dia':
    case 'receta':
      return { en: 'titulo' }
    case 'editar':
    case 'receta-nueva':
    case 'crear-desde-el-buscador':
      return { en: 'campo', campo: 'nombre' }
    default:
      return null
  }
}

/**
 * S17: al volver de `desde`, el foco va a lo que se tocó para abrirla: el día en el mes, la receta en la lista o en
 * el día, «Editar» o «+». Si eso ya no está (`laRecetaSigue` en false, o «Crear «texto»», que se fue con el buscador
 * del día), va al título de la pantalla a la que se volvió.
 */
export function focoAlVolver(desde: Lugar, laRecetaSigue: boolean): Foco | null {
  switch (desde.pantalla) {
    case 'dia':
      return { en: 'dia', fecha: desde.fecha }
    case 'receta':
      return laRecetaSigue ? { en: 'receta', recetaId: desde.recetaId } : { en: 'titulo' }
    case 'editar':
      return laRecetaSigue ? { en: 'boton', boton: 'Editar' } : { en: 'titulo' }
    case 'receta-nueva':
      return { en: 'boton', boton: '+' }
    case 'crear-desde-el-buscador':
      return { en: 'titulo' }
    default:
      return null
  }
}

/** S7, S23: al cerrar el buscador del día con «Escape» o con el atrás, el foco queda en su campo «Buscar o crear receta». */
export function focoAlCerrarElBuscador(comida: NombreDeComida): Foco {
  return { en: 'buscador', comida }
}

/** S18: al tildar o destildar, el foco sigue en el mismo ítem (su nombre y unidad) aunque pase a la otra parte de la lista. */
export function focoAlTildar(item: ItemDeCompras): Foco {
  return { en: 'item', clave: item.clave }
}

const CAMPOS_DE_FILA: readonly CampoDeFila[] = ['nombre', 'cantidad', 'unidad']
const CAMPOS_DESPUES_DE_LAS_FILAS: readonly CampoDeReceta[] = ['porciones', 'carbohidratosPorPorcion', 'nota']

/**
 * S16: el campo con error de más arriba, en el orden del formulario: nombre, cada fila de ingrediente en su orden
 * (nombre, cantidad, unidad), porciones, carbohidratos por porción y nota; null si no hay errores.
 */
export function primerError(errores: ErroresDeReceta, filas: readonly FilaEscrita[]): Foco | null {
  if (errores.campos.nombre) return { en: 'campo', campo: 'nombre' }
  for (const { clave } of filas) {
    const campo = CAMPOS_DE_FILA.find((c) => errores.filas[clave]?.[c])
    if (campo) return { en: 'fila', clave, campo }
  }
  const campo = CAMPOS_DESPUES_DE_LAS_FILAS.find((c) => errores.campos[c])
  return campo ? { en: 'campo', campo } : null
}
