import type { Receta, RecetaValidada } from '../core/receta'
import { supabase } from './supabase'

export type ResultadoDeGuardado =
  | { tipo: 'guardada'; id: string }
  /** Ya hay otra con ese nombre; `nombre` es el que tiene guardado. */
  | { tipo: 'repetido'; nombre: string }
  /** La receta que se editaba ya no existe en el grupo. */
  | { tipo: 'borrada' }

interface FilaDeReceta {
  id: string
  nombre: string
  porciones: number | null
  carbohidratos_por_porcion: number | null
  nota: string | null
  ingredientes: { id: string; nombre: string; cantidad: number | null; unidad: string | null; posicion: number }[]
}

/** Las recetas de mi grupo, con los ingredientes en el orden en que se cargaron. La base solo deja leer las propias. */
export async function leerRecetas(): Promise<Receta[]> {
  const { data, error } = await supabase
    .from('recetas')
    .select('id, nombre, porciones, carbohidratos_por_porcion, nota, ingredientes(id, nombre, cantidad, unidad, posicion)')
    .order('posicion', { referencedTable: 'ingredientes', ascending: true })
  if (error) throw new Error(error.message)
  return (data as unknown as FilaDeReceta[]).map((fila) => ({
    id: fila.id,
    nombre: fila.nombre,
    porciones: fila.porciones,
    carbohidratosPorPorcion: fila.carbohidratos_por_porcion,
    nota: fila.nota,
    ingredientes: fila.ingredientes.map(({ id, nombre, cantidad, unidad }) => ({
      id,
      nombre,
      cantidad: cantidad === null ? null : Number(cantidad),
      unidad,
    })),
  }))
}

/** Agrega (`id` nulo) o edita una receta con todos sus ingredientes, en una sola operación de la base. */
export async function guardarReceta(id: string | null, receta: RecetaValidada): Promise<ResultadoDeGuardado> {
  const { data, error } = await supabase.rpc('guardar_receta', {
    p_id: id,
    p_receta: {
      nombre: receta.nombre,
      porciones: receta.porciones,
      carbohidratos_por_porcion: receta.carbohidratosPorPorcion,
      nota: receta.nota,
      ingredientes: receta.ingredientes,
    },
  })
  if (error) throw new Error(error.message)
  const resultado = data as { id?: string; repetido?: string; borrada?: boolean }
  if (resultado.borrada) return { tipo: 'borrada' }
  if (typeof resultado.repetido === 'string') return { tipo: 'repetido', nombre: resultado.repetido }
  if (typeof resultado.id === 'string') return { tipo: 'guardada', id: resultado.id }
  throw new Error('respuesta inesperada')
}

/** false si la receta ya no estaba. */
export async function borrarReceta(id: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('borrar_receta', { p_id: id })
  if (error) throw new Error(error.message)
  return data === true
}

/**
 * S27: avisa cuando cambia algo que esta persona puede leer de las recetas (cada guardado toca la fila de la
 * receta, también si solo cambiaron sus ingredientes). Devuelve la función para dejar de escuchar.
 */
export function alCambiarLasRecetas(alCambiar: () => void, alReconectar: () => void): () => void {
  const canal = supabase.channel('cambios-de-recetas')
  canal.on('postgres_changes', { event: '*', schema: 'public', table: 'recetas' }, alCambiar)
  // El canal se une antes de que la base empiece a escuchar: lo que pasa en el hueco no llega como evento.
  canal.on('system', {}, (mensaje) => {
    if (mensaje.extension === 'postgres_changes' && mensaje.status === 'ok') alReconectar()
  })
  canal.subscribe((estado) => {
    if (estado === 'SUBSCRIBED') alReconectar()
  })
  return () => {
    void supabase.removeChannel(canal)
  }
}
