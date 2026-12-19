import type { TildeDeCompras } from '../core/compras'
import { escucharTablas } from './escuchar'
import { supabase } from './supabase'

interface FilaDeTilde {
  inicio: string
  fin: string
  item: string
  cantidad: string
}

/** Los tildes de mi grupo, de todos los rangos. La base solo deja leer los propios. */
export async function leerTildes(): Promise<TildeDeCompras[]> {
  const { data, error } = await supabase.from('tildes').select('inicio, fin, item, cantidad')
  if (error) throw new Error(error.message)
  return (data as FilaDeTilde[]).map(({ inicio, fin, item, cantidad }) => ({ inicio, fin, item, cantidad }))
}

async function llamar(nombre: string, argumentos: Record<string, unknown>): Promise<void> {
  const { error } = await supabase.rpc(nombre, argumentos)
  if (error) throw new Error(error.message)
}

/** Guarda el tilde con lo que se veía después del nombre; si ya había uno, queda el último. */
export async function guardarTilde({ inicio, fin, item, cantidad }: TildeDeCompras): Promise<void> {
  await llamar('tildar_item', { p_inicio: inicio, p_fin: fin, p_item: item, p_cantidad: cantidad })
}

export async function borrarTilde({ inicio, fin, item }: Pick<TildeDeCompras, 'inicio' | 'fin' | 'item'>): Promise<void> {
  await llamar('destildar_item', { p_inicio: inicio, p_fin: fin, p_item: item })
}

/** Borra los tildes que un cambio dejó con otra cantidad visible; la base solo borra los que siguen guardados tal cual. */
export async function borrarTildesViejos(tildes: readonly TildeDeCompras[]): Promise<void> {
  if (tildes.length > 0) await llamar('quitar_tildes_viejos', { p_tildes: tildes })
}

/** S30: avisa cuando cambia algo de los tildes o de los días que esta persona puede leer. */
export const alCambiarLaLista = (alCambiar: () => void, alReconectar: () => void) =>
  escucharTablas('cambios-de-compras', ['tildes', 'comidas', 'comida_recetas'], alCambiar, alReconectar)
