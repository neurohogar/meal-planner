import type { Grupo, Persona } from '../core/grupo'
import { errorDeLaRespuesta } from './errores'
import { supabase } from './supabase'
import { escucharTablas } from './escuchar'

export interface GrupoDelLink {
  id: string
  nombre: string
}

export type ResultadoDeLinkEnLaBase = 'unido' | 'cambiado' | 'ya-es-miembro' | 'link-no-sirve' | 'preguntar'
export type ResultadoDeSalidaEnLaBase = 'salio' | 'borro' | 'preguntar' | 'sin-grupo'

interface FilaDeGrupo {
  id: string
  nombre: string
  codigo: string
  miembros: { persona_id: string; nombre: string; foto: string | null }[]
}

async function rpc<T>(nombre: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error, status } = await supabase.rpc(nombre, args)
  if (error) throw errorDeLaRespuesta({ error, status })
  return data as T
}

/** Mi grupo con sus miembros por orden de llegada, o null. La base solo deja leer el propio. */
export async function leerMiGrupo(): Promise<Grupo | null> {
  const { data, error, status } = await supabase
    .from('grupos')
    .select('id, nombre, codigo, miembros(persona_id, nombre, foto, llegada)')
    .order('llegada', { referencedTable: 'miembros', ascending: true })
    .limit(1)
  if (error) throw errorDeLaRespuesta({ error, status })
  const fila = (data as unknown as FilaDeGrupo[])[0]
  if (!fila) return null
  const miembros: Persona[] = fila.miembros.map((m) => ({ id: m.persona_id, nombre: m.nombre, foto: m.foto }))
  return { id: fila.id, nombre: fila.nombre, codigo: fila.codigo, miembros }
}

/** Nombres de los grupos de los que me sacaron y todavía no vi. */
export async function leerAvisosDeSacado(): Promise<string[]> {
  const { data, error, status } = await supabase.from('avisos_de_sacado').select('grupo_nombre').order('id')
  if (error) throw errorDeLaRespuesta({ error, status })
  return data.map((fila) => fila.grupo_nombre as string)
}

export async function descartarAvisos(): Promise<void> {
  await rpc<void>('descartar_avisos')
}

/** Grupo de un link vigente, o null si no existe, fue reemplazado o su grupo se borró. */
export async function leerGrupoDelLink(codigo: string): Promise<GrupoDelLink | null> {
  const filas = await rpc<GrupoDelLink[]>('grupo_de_link', { p_codigo: codigo })
  return filas[0] ?? null
}

export const crearGrupo = (nombre: string) => rpc<string>('crear_grupo', { p_nombre: nombre })
export const usarLink = (codigo: string, vioAviso: boolean) =>
  rpc<ResultadoDeLinkEnLaBase>('usar_link', { p_codigo: codigo, p_vio_aviso: vioAviso })
export const salirDelGrupo = (vioAviso: boolean) => rpc<ResultadoDeSalidaEnLaBase>('salir_del_grupo', { p_vio_aviso: vioAviso })
export const generarLinkNuevo = () => rpc<string>('nuevo_link')
export const sacarMiembro = (personaId: string) => rpc<string>('sacar_miembro', { p_persona: personaId })

/** S33, S34: avisa cuando cambia algo que esta persona puede leer. Devuelve la función para dejar de escuchar. */
export const alCambiarElGrupo = (alCambiar: () => void, alReconectar: () => void) =>
  escucharTablas('cambios-del-grupo', ['grupos', 'miembros', 'avisos_de_sacado'], alCambiar, alReconectar)
