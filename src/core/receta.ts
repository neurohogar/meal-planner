import { claveDeComparacion, contiene } from './comparacion'
import {
  ERROR_CANTIDAD,
  ERROR_CARBOHIDRATOS_POR_PORCION,
  ERROR_INGREDIENTE_LARGO,
  ERROR_INGREDIENTE_SIN_NOMBRE,
  ERROR_NOMBRE_DE_RECETA_LARGO,
  ERROR_NOMBRE_DE_RECETA_VACIO,
  ERROR_NOTA_LARGA,
  ERROR_PORCIONES,
  ERROR_UNIDAD_LARGA,
  noHayRecetasCon,
  RECETAS_SIN_NINGUNA,
  TODAVIA_NO_HAY_RECETAS,
  yaHayUnaReceta,
} from './textos'
import { sinRecetasSabido, type RecetasConocidas } from './pistas'

export interface Ingrediente {
  /** Identidad de la fila: se conserva entre guardados aunque cambien sus datos. */
  id: string
  nombre: string
  cantidad: number | null
  unidad: string | null
}

export interface Receta {
  id: string
  nombre: string
  /** En el orden en que se cargaron. */
  ingredientes: readonly Ingrediente[]
  porciones: number | null
  carbohidratosPorPorcion: number | null
  nota: string | null
}

export type CampoDeReceta = 'nombre' | 'porciones' | 'carbohidratosPorPorcion' | 'nota'
export type CampoDeFila = 'nombre' | 'cantidad' | 'unidad'

/** Una fila de ingrediente tal como está escrita en el formulario. */
export interface FilaEscrita {
  /** Distingue la fila dentro del formulario. */
  clave: string
  /** Id del ingrediente guardado del que viene, o null si es nueva. */
  origen: string | null
  nombre: string
  cantidad: string
  unidad: string
}

export interface RecetaEscrita {
  campos: Readonly<Record<CampoDeReceta, string>>
  filas: readonly FilaEscrita[]
}

export interface IngredienteValidado {
  origen: string | null
  nombre: string
  cantidad: number | null
  unidad: string | null
}

/** Lo que se guarda: los textos recortados y lo vacío como null. */
export interface RecetaValidada {
  nombre: string
  ingredientes: IngredienteValidado[]
  porciones: number | null
  carbohidratosPorPorcion: number | null
  nota: string | null
}

export interface ErroresDeReceta {
  campos: Partial<Record<CampoDeReceta, string>>
  /** Por clave de fila. */
  filas: Record<string, Partial<Record<CampoDeFila, string>>>
}

export type ResultadoDeValidacion = { ok: true; receta: RecetaValidada } | { ok: false; errores: ErroresDeReceta }

const MAXIMO_NOMBRE_DE_RECETA = 80
const MAXIMO_NOMBRE_DE_INGREDIENTE = 60
const MAXIMO_UNIDAD = 20
const MAXIMO_NOTA = 1000
const MAXIMO_PORCIONES = 50

const ENTERO = /^\d+$/
const DECIMAL = /^(\d+([.,]\d+)?|[.,]\d+)$/

/** Un dato ya validado, o el error que lo impide. */
export type Validado<T> = { valor: T } | { error: string }

function largo(texto: string): number {
  return [...texto].length
}

function textoOpcional(escrito: string, maximo: number, error: string): Validado<string | null> {
  const texto = escrito.trim()
  if (largo(texto) > maximo) return { error }
  return { valor: texto === '' ? null : texto }
}

function nombreObligatorio(escrito: string, maximo: number, vacio: string, largoDeMas: string): Validado<string> {
  const nombre = escrito.trim()
  if (nombre === '') return { error: vacio }
  if (largo(nombre) > maximo) return { error: largoDeMas }
  return { valor: nombre }
}

/** S36 (§7), S31 (§8): vacío es null; si no, un entero de `minimo` a `maximo`, o el error. */
export function enteroOpcional(escrito: string, minimo: number, maximo: number, error: string): Validado<number | null> {
  const texto = escrito.trim()
  if (texto === '') return { valor: null }
  const numero = Number(texto)
  if (!ENTERO.test(texto) || !Number.isSafeInteger(numero) || numero < minimo || numero > maximo) return { error }
  return { valor: numero }
}

function cantidad(escrita: string): Validado<number | null> {
  const texto = escrita.trim()
  if (texto === '') return { valor: null }
  const numero = Number(texto.replace(',', '.'))
  if (!DECIMAL.test(texto) || !(numero > 0) || !Number.isFinite(numero)) return { error: ERROR_CANTIDAD }
  return { valor: numero }
}

/** S6: una fila sin nada escrito, ni siquiera espacios que cuenten. */
export function esFilaVacia(fila: Pick<FilaEscrita, 'nombre' | 'cantidad' | 'unidad'>): boolean {
  return fila.nombre.trim() === '' && fila.cantidad.trim() === '' && fila.unidad.trim() === ''
}

/** Junta los datos validados en `valores` y los errores en `errores`. */
function separar<K extends string>(
  validados: Record<K, Validado<unknown>>,
): { valores: Partial<Record<K, unknown>>; errores: Partial<Record<K, string>> } {
  const valores: Partial<Record<K, unknown>> = {}
  const errores: Partial<Record<K, string>> = {}
  for (const clave of Object.keys(validados) as K[]) {
    const validado = validados[clave]
    if ('error' in validado) errores[clave] = validado.error
    else valores[clave] = validado.valor
  }
  return { valores, errores }
}

function validarFila(fila: FilaEscrita) {
  return separar<CampoDeFila>({
    nombre: nombreObligatorio(fila.nombre, MAXIMO_NOMBRE_DE_INGREDIENTE, ERROR_INGREDIENTE_SIN_NOMBRE, ERROR_INGREDIENTE_LARGO),
    cantidad: cantidad(fila.cantidad),
    unidad: textoOpcional(fila.unidad, MAXIMO_UNIDAD, ERROR_UNIDAD_LARGA),
  })
}

/**
 * S3 a S6, S28 a S35: valida lo escrito al guardar. Devuelve la receta con los textos recortados,
 * sin las filas vacías y con las demás en orden, o los errores de cada campo y de cada fila.
 */
export function validarReceta({ campos, filas }: RecetaEscrita): ResultadoDeValidacion {
  const receta = separar<CampoDeReceta>({
    nombre: nombreObligatorio(campos.nombre, MAXIMO_NOMBRE_DE_RECETA, ERROR_NOMBRE_DE_RECETA_VACIO, ERROR_NOMBRE_DE_RECETA_LARGO),
    porciones: enteroOpcional(campos.porciones, 1, MAXIMO_PORCIONES, ERROR_PORCIONES),
    carbohidratosPorPorcion: enteroOpcional(campos.carbohidratosPorPorcion, 0, Infinity, ERROR_CARBOHIDRATOS_POR_PORCION),
    nota: textoOpcional(campos.nota, MAXIMO_NOTA, ERROR_NOTA_LARGA),
  })
  const errores: ErroresDeReceta = { campos: receta.errores, filas: {} }
  const ingredientes: IngredienteValidado[] = []
  for (const fila of filas.filter((f) => !esFilaVacia(f))) {
    const validada = validarFila(fila)
    if (Object.keys(validada.errores).length > 0) errores.filas[fila.clave] = validada.errores
    else ingredientes.push({ origen: fila.origen, ...(validada.valores as Omit<IngredienteValidado, 'origen'>) })
  }
  if (Object.keys(errores.campos).length > 0 || Object.keys(errores.filas).length > 0) return { ok: false, errores }
  return { ok: true, receta: { ...(receta.valores as Omit<RecetaValidada, 'ingredientes'>), ingredientes } }
}

/** S33: la cantidad se muestra con coma decimal. */
export function formatearCantidad(cantidad: number): string {
  return String(cantidad).replace('.', ',')
}

/** S25, S33: la línea de un ingrediente en la receta: nombre, cantidad con coma y unidad, sin lo que no tiene. */
export function textoDeIngrediente({ nombre, cantidad, unidad }: Pick<Ingrediente, 'nombre' | 'cantidad' | 'unidad'>): string {
  return [nombre, cantidad === null ? '' : formatearCantidad(cantidad), unidad ?? ''].filter((parte) => parte !== '').join(' ')
}

/** S25: la línea de los carbohidratos por porción, o null si la receta no los tiene. */
export function textoDeCarbohidratos(carbohidratosPorPorcion: number | null): string | null {
  return carbohidratosPorPorcion === null ? null : `Carbohidratos por porción: ${carbohidratosPorPorcion} g`
}

/** S25, S36: «Rinde N porciones», «Rinde 1 porción» con una, y nada sin porciones. */
export function textoDePorciones(porciones: number | null): string | null {
  if (porciones === null) return null
  return porciones === 1 ? 'Rinde 1 porción' : `Rinde ${porciones} porciones`
}

/**
 * S8, S9: el nombre choca con otra receta del grupo con la misma clave; la que se edita (`idPropio`) no cuenta.
 * Devuelve «Ya hay una receta «X».» con X tal como está guardado, o null.
 */
export function errorDeNombreRepetido(
  nombre: string,
  recetasDelGrupo: readonly Pick<Receta, 'id' | 'nombre'>[],
  idPropio: string | null,
): string | null {
  const clave = claveDeComparacion(nombre)
  const otra = recetasDelGrupo.find((r) => r.id !== idPropio && claveDeComparacion(r.nombre) === clave)
  return otra ? yaHayUnaReceta(otra.nombre) : null
}

type RecetaBuscable = Pick<Receta, 'nombre' | 'ingredientes' | 'nota'>

function tieneElTexto(receta: RecetaBuscable, buscado: string): boolean {
  const textos = [receta.nombre, receta.nota ?? '', ...receta.ingredientes.map(({ nombre }) => nombre)]
  return textos.some((texto) => contiene(texto, buscado))
}

/**
 * S12 a S14: las recetas de la lista en orden alfabético sin distinguir mayúsculas ni acentos, filtradas por
 * el buscador en el nombre, los nombres de ingredientes y la nota. Con el buscador vacío, todas.
 */
export function recetasDeLaLista<R extends RecetaBuscable>(recetas: readonly R[], buscado: string): R[] {
  return recetas
    .filter((receta) => tieneElTexto(receta, buscado))
    .sort((a, b) => claveDeComparacion(a.nombre).localeCompare(claveDeComparacion(b.nombre), 'es'))
}

/**
 * S6, S8, S10 (§7): el mensaje de la lista cuando no muestra ninguna receta, o null si muestra alguna o si todavía no se
 * sabe si el grupo tiene recetas. Sin recetas, «Todavía no hay recetas. Tocá + para agregar la primera.» escriba o no algo
 * (sin conexión, solo «Todavía no hay recetas.»); con recetas y sin resultados, «No hay recetas con «texto».».
 */
export function mensajeDeLista(conocidas: RecetasConocidas<RecetaBuscable>, buscado: string): string | null {
  const { recetas, conConexion } = conocidas
  if (recetas.length > 0) return recetasDeLaLista(recetas, buscado).length === 0 ? noHayRecetasCon(buscado) : null
  if (!sinRecetasSabido(conocidas)) return null
  return conConexion ? RECETAS_SIN_NINGUNA : TODAVIA_NO_HAY_RECETAS
}

/**
 * S16, S17: los nombres de ingredientes (o las unidades) de las recetas del grupo que tienen lo escrito en
 * cualquier parte, una vez por clave y tal como están guardados. Sin nada escrito, ninguna.
 */
export function sugerencias(
  recetasDelGrupo: readonly Pick<Receta, 'ingredientes'>[],
  campo: 'nombre' | 'unidad',
  escrito: string,
): string[] {
  if (claveDeComparacion(escrito) === '') return []
  const porClave = new Map<string, string>()
  for (const { ingredientes } of recetasDelGrupo) {
    for (const ingrediente of ingredientes) {
      const texto = ingrediente[campo]
      if (texto && contiene(texto, escrito) && !porClave.has(claveDeComparacion(texto))) {
        porClave.set(claveDeComparacion(texto), texto)
      }
    }
  }
  return [...porClave.values()]
}
