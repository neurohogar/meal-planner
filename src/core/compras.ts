import { ajustar, cantidadExacta, sumar, textoDeCantidadExacta, type CantidadExacta } from './cantidad-exacta'
import { claveDeComparacion } from './comparacion'
import { COMIDAS, recetasDeLaComida, type Comida, type Dia } from './dia'
import { fechaDeISO, fechaISO } from './mes'
import { claveDelRango, estaEnElRango, type Rango } from './rango'
import type { Ingrediente, Receta } from './receta'
import { RECETAS_SIN_INGREDIENTES, SIN_COMIDAS_EN_EL_RANGO, Y_MAS } from './textos'

/** Los días del calendario del grupo: fecha «AAAA-MM-DD» y su día. Un `Map` sirve tal cual; un objeto, con `Object.entries`. */
export type DiasDelCalendario = Iterable<readonly [string, Dia]>

/** Lo que la lista de compras usa de cada receta del grupo, como está ahora (S7). */
export type RecetaDeCompras = Pick<Receta, 'id' | 'ingredientes' | 'porciones'>

/** Un ítem de la lista de compras: los ingredientes del rango con el mismo nombre y la misma unidad. */
export interface ItemDeCompras {
  /** Nombre y unidad comparados como el nombre único de las recetas (S15): identifica el ítem y su tilde. */
  clave: string
  /** Tal como está guardado en la primera aparición del rango (S21). */
  nombre: string
  /** Tal como está guardada en la primera aparición del rango, o null si no tiene (S21). */
  unidad: string | null
  /** Lo que se ve después del nombre sin la unidad: la cantidad redondeada y «y más» («2 y más», «300», «»). Lo que confirma un tilde (S27). */
  cantidad: string
  /** Cómo se ve el ítem: «Pechuga de pollo 700 g», «Perejil 1 atado y más», «Ajo» (S20, S23). */
  texto: string
}

/** Un tilde del grupo: vale solo para ese rango exacto y ese ítem, con lo que se veía después del nombre al tildarlo (S25, S27). */
export interface TildeDeCompras {
  /** Fecha de inicio del rango, «AAAA-MM-DD». */
  inicio: string
  /** Fecha de fin del rango, «AAAA-MM-DD». */
  fin: string
  /** La `clave` del ítem. */
  item: string
  /** La `cantidad` del ítem cuando se tildó. */
  cantidad: string
}

/** Un renglón de la lista: el ítem y si se ve tildado (tachado, en la parte de los tildados). */
export interface LineaDeCompras {
  item: ItemDeCompras
  tildado: boolean
}

export type AccionDeCompras = 'tildar' | 'destildar'

/** S6: la lista no tiene acciones propias: no se agregan ni quitan ítems, no hay «Destildar todo» y no se comparte ni se copia. */
export const ACCIONES_DE_LA_LISTA: readonly AccionDeCompras[] = []

interface Acumulado {
  nombre: string
  unidad: string | null
  /** La suma exacta de las apariciones con cantidad, o null si ninguna tiene. */
  suma: CantidadExacta | null
  haySinCantidad: boolean
}

type IngredienteDeCompras = Pick<Ingrediente, 'nombre' | 'cantidad' | 'unidad'>

function claveDelItem({ nombre, unidad }: Pick<IngredienteDeCompras, 'nombre' | 'unidad'>): string {
  return JSON.stringify([claveDeComparacion(nombre), claveDeComparacion(unidad ?? '')])
}

/** S17: × Personas de la comida ÷ Porciones de la receta, si las dos están; si falta alguna, como está cargada. */
function cantidadEnLaComida(cantidad: number, comida: Comida, receta: RecetaDeCompras): CantidadExacta {
  const exacta = cantidadExacta(cantidad)
  return comida.personas !== null && receta.porciones !== null ? ajustar(exacta, comida.personas, receta.porciones) : exacta
}

/** Las comidas de los días del rango, por fecha y almuerzo antes que cena. */
function* comidasDelRango(rango: Rango, dias: DiasDelCalendario): Generator<Comida> {
  const delRango = [...dias].filter(([fecha]) => estaEnElRango(fechaDeISO(fecha), rango)).sort(([a], [b]) => a.localeCompare(b))
  for (const [, dia] of delRango) {
    for (const nombreDeComida of COMIDAS) yield dia[nombreDeComida]
  }
}

/** S14, S21: cada aparición de un ingrediente en el rango, por fecha, almuerzo antes que cena y orden en la comida. */
function* aparicionesDelRango(rango: Rango, dias: DiasDelCalendario, recetas: readonly RecetaDeCompras[]) {
  for (const comida of comidasDelRango(rango, dias)) {
    for (const receta of recetasDeLaComida(comida, recetas)) {
      for (const ingrediente of receta.ingredientes) {
        const cantidad = ingrediente.cantidad === null ? null : cantidadEnLaComida(ingrediente.cantidad, comida, receta)
        yield { ingrediente, cantidad }
      }
    }
  }
}

function itemDe(clave: string, { nombre, unidad, suma, haySinCantidad }: Acumulado): ItemDeCompras {
  const numero = suma === null ? '' : textoDeCantidadExacta(suma)
  const yMas = suma !== null && haySinCantidad ? Y_MAS : ''
  const juntar = (...partes: (string | null)[]): string => partes.filter((parte) => parte).join(' ')
  return { clave, nombre, unidad, cantidad: juntar(numero, yMas), texto: juntar(nombre, numero, unidad, yMas) }
}

const comparar = (a: string, b: string): number => claveDeComparacion(a).localeCompare(claveDeComparacion(b), 'es')

/** S24: alfabético por el nombre que se ve; con el mismo nombre, primero sin unidad y después por la unidad. */
function compararItems(a: ItemDeCompras, b: ItemDeCompras): number {
  return comparar(a.nombre, b.nombre) || comparar(a.unidad ?? '', b.unidad ?? '')
}

/**
 * S14 a S17, S20 a S24: los ítems de la lista de un rango, en orden alfabético. Entran todas las recetas del almuerzo y
 * la cena de los días del rango, una vez por comida; cada aparición de un ingrediente cuenta. Mismo nombre y unidad
 * (sin mayúsculas ni acentos) es un solo ítem, con la suma exacta de las cantidades ajustadas a las personas.
 */
export function itemsDelRango(rango: Rango, dias: DiasDelCalendario, recetas: readonly RecetaDeCompras[]): ItemDeCompras[] {
  const porClave = new Map<string, Acumulado>()
  for (const { ingrediente, cantidad } of aparicionesDelRango(rango, dias, recetas)) {
    const clave = claveDelItem(ingrediente)
    const acumulado = porClave.get(clave) ?? { nombre: ingrediente.nombre, unidad: ingrediente.unidad, suma: null, haySinCantidad: false }
    if (cantidad === null) acumulado.haySinCantidad = true
    else acumulado.suma = acumulado.suma === null ? cantidad : sumar(acumulado.suma, cantidad)
    porClave.set(clave, acumulado)
  }
  return [...porClave].map(([clave, acumulado]) => itemDe(clave, acumulado)).sort(compararItems)
}

/** S14 (§9): si alguna comida de los días del rango está elegida: tiene al menos una receta del grupo (Personas no cuenta). */
export function hayComidaElegida(rango: Rango, dias: DiasDelCalendario, recetas: readonly RecetaDeCompras[]): boolean {
  return [...comidasDelRango(rango, dias)].some((comida) => recetasDeLaComida(comida, recetas).length > 0)
}

/**
 * S14, S15 (§9, §10): si el rango no tiene ningún ítem, por qué: sin ninguna comida elegida (`hayComidaElegida`), «No hay
 * comidas en estas fechas. …»; con alguna, «Las recetas de estas fechas no tienen ingredientes. …». Con ítems, null. Es igual
 * con o sin conexión y con o sin recetas en el grupo; el rango al revés o sin guardar lo resuelve `rangoParaMostrar`.
 */
export function mensajeDeLaLista(items: readonly ItemDeCompras[], conComidaElegida: boolean): string | null {
  if (items.length > 0) return null
  return conComidaElegida ? RECETAS_SIN_INGREDIENTES : SIN_COMIDAS_EN_EL_RANGO
}

const esDelRango = (tilde: TildeDeCompras, { inicio, fin }: Rango): boolean =>
  tilde.inicio === fechaISO(inicio) && tilde.fin === fechaISO(fin)

const esDelItem = (tilde: TildeDeCompras, rango: Rango, item: ItemDeCompras): boolean =>
  esDelRango(tilde, rango) && tilde.item === item.clave

/** S25, S27: el tilde que se guarda al tildar el ítem en ese rango, con lo que se ve después del nombre. */
export function tildeDe({ inicio, fin }: Rango, item: ItemDeCompras): TildeDeCompras {
  return { inicio: fechaISO(inicio), fin: fechaISO(fin), item: item.clave, cantidad: item.cantidad }
}

/** S26: tildar guarda el tilde del ítem en ese rango; si ya había uno, queda el último. */
export function tildar(tildes: readonly TildeDeCompras[], rango: Rango, item: ItemDeCompras): TildeDeCompras[] {
  return [...destildar(tildes, rango, item), tildeDe(rango, item)]
}

/** S26: destildar borra el tilde del ítem en ese rango. */
export function destildar(tildes: readonly TildeDeCompras[], rango: Rango, item: ItemDeCompras): TildeDeCompras[] {
  return tildes.filter((tilde) => !esDelItem(tilde, rango, item))
}

/** S25, S27, S29: el ítem se ve tildado si hay un tilde de ese rango exacto y ese ítem, con la cantidad que se ve ahora. */
export function estaTildado(item: ItemDeCompras, rango: Rango, tildes: readonly TildeDeCompras[]): boolean {
  return tildes.some((tilde) => esDelItem(tilde, rango, item) && tilde.cantidad === item.cantidad)
}

/**
 * S27 a S29: los tildes que siguen después de un cambio en el calendario o las recetas, con `items` la lista nueva de
 * ese rango. Se borra el tilde de un ítem que se ve con otra cantidad (también si aparece o desaparece «y más»), aunque
 * nadie mire la lista. Un ítem que no está en la lista conserva su tilde; los de otros rangos no se tocan.
 */
export function tildesQueQuedan(tildes: readonly TildeDeCompras[], rango: Rango, items: readonly ItemDeCompras[]): TildeDeCompras[] {
  const cantidadVisible = new Map(items.map((item) => [item.clave, item.cantidad]))
  return tildes.filter((tilde) => {
    if (!esDelRango(tilde, rango) || !cantidadVisible.has(tilde.item)) return true
    return cantidadVisible.get(tilde.item) === tilde.cantidad
  })
}

const rangoDelTilde = (tilde: TildeDeCompras): Rango => ({ inicio: fechaDeISO(tilde.inicio), fin: fechaDeISO(tilde.fin) })

/** Desde el primer inicio hasta el último fin de los rangos con tildes, o null si no hay ninguno: las fechas a leer para revisarlos. */
export function periodoDeLosTildes(tildes: readonly TildeDeCompras[]): Rango | null {
  if (tildes.length === 0) return null
  const inicios = tildes.map((t) => t.inicio).sort()
  const fines = tildes.map((t) => t.fin).sort()
  return { inicio: fechaDeISO(inicios[0]!), fin: fechaDeISO(fines.at(-1)!) }
}

/** S27: `tildesQueQuedan` aplicado a cada rango que tiene tildes, con los días y recetas actuales del grupo. */
export function tildesQueQuedanEnTodosLosRangos(
  tildes: readonly TildeDeCompras[],
  dias: DiasDelCalendario,
  recetas: readonly RecetaDeCompras[],
): TildeDeCompras[] {
  const entradas = [...dias]
  const rangos = new Map([...tildes].map((t) => [claveDelRango(rangoDelTilde(t)), rangoDelTilde(t)]))
  let quedan = [...tildes]
  for (const rango of rangos.values()) quedan = tildesQueQuedan(quedan, rango, itemsDelRango(rango, entradas, recetas))
  return quedan
}

/** S24: primero los ítems sin tildar y después los tildados, cada parte en el orden alfabético de `items`. */
export function lineasDeLaLista(items: readonly ItemDeCompras[], rango: Rango, tildes: readonly TildeDeCompras[]): LineaDeCompras[] {
  const lineas = [...items].sort(compararItems).map((item) => ({ item, tildado: estaTildado(item, rango, tildes) }))
  return [...lineas.filter(({ tildado }) => !tildado), ...lineas.filter(({ tildado }) => tildado)]
}

/** S6, S26: lo único que se puede hacer con un ítem es tildarlo o, si está tildado, destildarlo. */
export function accionesDeLaLinea({ tildado }: LineaDeCompras): readonly AccionDeCompras[] {
  return tildado ? ['destildar'] : ['tildar']
}
