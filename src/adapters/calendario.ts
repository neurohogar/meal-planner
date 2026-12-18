import { DIA_VACIO, type Dia, type NombreDeComida } from '../core/dia'
import { diasDelMes, fechaISO, type Fecha, type Mes } from '../core/mes'
import type { RecetaValidada } from '../core/receta'
import type { ResultadoDeGuardado } from './recetas'
import { escucharTablas } from './escuchar'
import { supabase } from './supabase'

/** Los días de un mes que tienen algo, por fecha «AAAA-MM-DD». */
export type DiasLeidos = Record<string, Dia>

interface FilaDeComida {
  fecha: string
  comida: NombreDeComida
  personas: number | null
  comida_recetas: { receta_id: string; orden: number }[]
}

/** Los días de ese mes que guarda el grupo. La base solo deja leer los del propio grupo. */
export async function leerElMes(mes: Mes): Promise<DiasLeidos> {
  const dias = diasDelMes(mes)
  const { data, error } = await supabase
    .from('comidas')
    .select('fecha, comida, personas, comida_recetas(receta_id, orden)')
    .gte('fecha', fechaISO(dias[0]))
    .lte('fecha', fechaISO(dias[dias.length - 1]))
    .order('orden', { referencedTable: 'comida_recetas', ascending: true })
  if (error) throw new Error(error.message)
  const leidos: DiasLeidos = {}
  for (const fila of data as unknown as FilaDeComida[]) {
    const dia = leidos[fila.fecha] ?? DIA_VACIO
    leidos[fila.fecha] = {
      ...dia,
      [fila.comida]: {
        recetas: [...fila.comida_recetas].sort((a, b) => a.orden - b.orden).map((r) => r.receta_id),
        personas: fila.personas === null ? null : Number(fila.personas),
      },
    }
  }
  return leidos
}

async function llamar(nombre: string, argumentos: Record<string, unknown>): Promise<unknown> {
  const { data, error } = await supabase.rpc(nombre, argumentos)
  if (error) throw new Error(error.message)
  return data
}

/** Agrega la receta al final de esa comida; falla si la receta ya no existe. */
export async function agregarALaComida(fecha: Fecha, comida: NombreDeComida, recetaId: string): Promise<void> {
  await llamar('agregar_a_la_comida', { p_fecha: fechaISO(fecha), p_comida: comida, p_receta: recetaId })
}

export async function quitarDeLaComida(fecha: Fecha, comida: NombreDeComida, recetaId: string): Promise<void> {
  await llamar('quitar_de_la_comida', { p_fecha: fechaISO(fecha), p_comida: comida, p_receta: recetaId })
}

/** null deja Personas vacío. */
export async function cambiarPersonas(fecha: Fecha, comida: NombreDeComida, personas: number | null): Promise<void> {
  await llamar('cambiar_personas', { p_fecha: fechaISO(fecha), p_comida: comida, p_personas: personas })
}

/** Crea la receta y la agrega al final de esa comida en una sola operación de la base. */
export async function crearYAgregarALaComida(
  fecha: Fecha,
  comida: NombreDeComida,
  receta: RecetaValidada,
): Promise<ResultadoDeGuardado> {
  const data = (await llamar('crear_y_agregar_a_la_comida', {
    p_fecha: fechaISO(fecha),
    p_comida: comida,
    p_receta: {
      nombre: receta.nombre,
      porciones: receta.porciones,
      carbohidratos_por_porcion: receta.carbohidratosPorPorcion,
      nota: receta.nota,
      ingredientes: receta.ingredientes,
    },
  })) as { id?: string; repetido?: string }
  if (typeof data.repetido === 'string') return { tipo: 'repetido', nombre: data.repetido }
  if (typeof data.id === 'string') return { tipo: 'guardada', id: data.id }
  throw new Error('respuesta inesperada')
}

/** S35: avisa cuando cambia algo de los días que esta persona puede leer. Devuelve la función para dejar de escuchar. */
export const alCambiarElCalendario = (alCambiar: () => void, alReconectar: () => void) =>
  escucharTablas('cambios-del-calendario', ['comidas', 'comida_recetas'], alCambiar, alReconectar)
