import type { TildeDeCompras } from '../core/compras'
import { escucharTablas } from './escuchar'
import { errorDeLaRespuesta } from './errores'
import { supabase } from './supabase'

interface FilaDeTilde {
  inicio: string
  fin: string
  item: string
  cantidad: string
}

/** Los tildes de mi grupo, de todos los rangos. La base solo deja leer los propios. */
export async function leerTildes(): Promise<TildeDeCompras[]> {
  const { data, error, status } = await supabase.from('tildes').select('inicio, fin, item, cantidad')
  if (error) throw errorDeLaRespuesta({ error, status })
  return (data as FilaDeTilde[]).map(({ inicio, fin, item, cantidad }) => ({ inicio, fin, item, cantidad }))
}

async function llamar(nombre: string, argumentos: Record<string, unknown>): Promise<void> {
  const { error, status } = await supabase.rpc(nombre, argumentos)
  if (error) throw errorDeLaRespuesta({ error, status })
}

/**
 * Guarda el tilde con lo que se veía después del nombre; si ya había uno, queda el último. `grupoId` es el grupo en el
 * que se hizo: si la persona ya está en otro, la base no hace nada.
 */
export async function guardarTilde({ inicio, fin, item, cantidad }: TildeDeCompras, grupoId: string): Promise<void> {
  await llamar('tildar_item', { p_inicio: inicio, p_fin: fin, p_item: item, p_cantidad: cantidad, p_grupo: grupoId })
}

export async function borrarTilde(
  { inicio, fin, item }: Pick<TildeDeCompras, 'inicio' | 'fin' | 'item'>,
  grupoId: string,
): Promise<void> {
  await llamar('destildar_item', { p_inicio: inicio, p_fin: fin, p_item: item, p_grupo: grupoId })
}

/** Borra los tildes que un cambio dejó con otra cantidad visible; la base solo borra los que siguen guardados tal cual. */
export async function borrarTildesViejos(tildes: readonly TildeDeCompras[]): Promise<void> {
  if (tildes.length > 0) await llamar('quitar_tildes_viejos', { p_tildes: tildes })
}

/** S30: avisa cuando cambia algo de los tildes o de los días que esta persona puede leer. */
export const alCambiarLaLista = (alCambiar: () => void, alReconectar: () => void) =>
  escucharTablas('cambios-de-compras', ['tildes', 'comidas', 'comida_recetas'], alCambiar, alReconectar)
