import { claveDeComparacion } from './comparacion'
import { enteroOpcional, errorDeNombreRepetido, recetasDeLaLista, type Receta } from './receta'
import { BUSCADOR_SIN_RECETAS, crearReceta, ERROR_PERSONAS, noHayRecetasCon, TODAVIA_NO_HAY_RECETAS } from './textos'
import { sinRecetasSabido, type RecetasConocidas } from './pistas'

export type NombreDeComida = 'almuerzo' | 'cena'

/** Una comida de un día. */
export interface Comida {
  /** Ids de las recetas, en el orden en que se agregaron. */
  recetas: readonly string[]
  /** Para cuántas personas es, o null si está vacío. */
  personas: number | null
}

/** Un día del calendario del grupo: siempre almuerzo y cena. */
export type Dia = Readonly<Record<NombreDeComida, Comida>>

/** S5: cada día tiene dos comidas, almuerzo y cena, siempre en ese orden. */
export const COMIDAS: readonly NombreDeComida[] = ['almuerzo', 'cena']

/** S5: cómo se llama cada comida en la pantalla. */
export const TITULO_DE_COMIDA: Readonly<Record<NombreDeComida, string>> = { almuerzo: 'Almuerzo', cena: 'Cena' }

/** S5, S31: un día sin recetas y con Personas vacío en las dos comidas. */
export const DIA_VACIO: Dia = { almuerzo: { recetas: [], personas: null }, cena: { recetas: [], personas: null } }

const MAXIMO_PERSONAS = 50

type RecetaDelGrupo = Pick<Receta, 'id' | 'nombre' | 'ingredientes' | 'nota'>

function cambiarComida(dia: Dia, nombre: NombreDeComida, cambio: (comida: Comida) => Comida): Dia {
  return { ...dia, [nombre]: cambio(dia[nombre]) }
}

/** S6, S7, S26: agrega la receta al final de esa comida; si ya está en ella, queda una sola vez, en su lugar. */
export function agregarALaComida(dia: Dia, comida: NombreDeComida, recetaId: string): Dia {
  return cambiarComida(dia, comida, (c) => (c.recetas.includes(recetaId) ? c : { ...c, recetas: [...c.recetas, recetaId] }))
}

/** S22, S33: quita la receta solo de esa comida; las demás quedan en orden y las personas no cambian. */
export function quitarDeLaComida(dia: Dia, comida: NombreDeComida, recetaId: string): Dia {
  return cambiarComida(dia, comida, (c) => ({ ...c, recetas: c.recetas.filter((id) => id !== recetaId) }))
}

/** S3, S10: una receta borrada se quita de las dos comidas del día. */
export function quitarRecetaDelDia(dia: Dia, recetaId: string): Dia {
  return COMIDAS.reduce((resultado, comida) => quitarDeLaComida(resultado, comida, recetaId), dia)
}

/** S32, S33: cambia las personas de esa comida (null la deja vacía) sin tocar sus recetas. */
export function cambiarPersonas(dia: Dia, comida: NombreDeComida, personas: number | null): Dia {
  return cambiarComida(dia, comida, (c) => ({ ...c, personas }))
}

/** S6, S10: las recetas de la comida en el orden en que se agregaron, como están ahora en el grupo; las borradas no están. */
export function recetasDeLaComida<R extends Pick<Receta, 'id'>>(comida: Comida, recetasDelGrupo: readonly R[]): R[] {
  const porId = new Map(recetasDelGrupo.map((receta) => [receta.id, receta]))
  return comida.recetas.flatMap((id) => porId.get(id) ?? [])
}

/** S31: lo que muestra el campo Personas de una comida: vacío si no hay número. */
export function textoDePersonas(comida: Comida): string {
  return comida.personas === null ? '' : String(comida.personas)
}

export type PersonasValidadas = { ok: true; personas: number | null } | { ok: false; error: string }

/** S31: Personas es vacío (null) o un número entero de 1 a 50, como Porciones; si no, un error. */
export function validarPersonas(escrito: string): PersonasValidadas {
  const validado = enteroOpcional(escrito, 1, MAXIMO_PERSONAS, ERROR_PERSONAS)
  return 'error' in validado ? { ok: false, error: validado.error } : { ok: true, personas: validado.valor }
}

/** S23, S24: las recetas del buscador de una comida, como en la lista de Recetas, sin las que ya están en esa comida. */
export function resultadosDelBuscador<R extends RecetaDelGrupo>(recetasDelGrupo: readonly R[], comida: Comida, buscado: string): R[] {
  return recetasDeLaLista(recetasDelGrupo, buscado).filter(({ id }) => !comida.recetas.includes(id))
}

const tieneTexto = (buscado: string): boolean => claveDeComparacion(buscado) !== ''

/**
 * S8, S10, S13 (§8): el mensaje del buscador de una comida. Sin recetas en el grupo: con el buscador vacío, «Todavía no hay
 * recetas. Escribí un nombre para crear la primera.»; con texto o sin conexión, «Todavía no hay recetas.». Con recetas,
 * con texto y sin resultados, «No hay recetas con «texto».». Si no, o mientras no se sabe si hay recetas, null.
 */
export function mensajeDelBuscador(conocidas: RecetasConocidas<RecetaDelGrupo>, comida: Comida, buscado: string): string | null {
  const { recetas, conConexion } = conocidas
  if (recetas.length === 0) {
    if (!sinRecetasSabido(conocidas)) return null
    return conConexion && !tieneTexto(buscado) ? BUSCADOR_SIN_RECETAS : TODAVIA_NO_HAY_RECETAS
  }
  const sinResultados = resultadosDelBuscador(recetas, comida, buscado).length === 0
  return sinResultados && tieneTexto(buscado) ? noHayRecetasCon(buscado) : null
}

/**
 * S27: «Crear «texto»» con el texto tal como se escribió, si el buscador tiene texto, no muestra ningún resultado y
 * ninguna receta del grupo tiene ese nombre según la regla de nombre único. Si no, null.
 */
export function opcionDeCrear(recetasDelGrupo: readonly RecetaDelGrupo[], comida: Comida, buscado: string): string | null {
  if (!tieneTexto(buscado) || resultadosDelBuscador(recetasDelGrupo, comida, buscado).length > 0) return null
  const yaExiste = errorDeNombreRepetido(buscado, recetasDelGrupo, null) !== null
  return yaExiste ? null : crearReceta(buscado)
}
