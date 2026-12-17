import type { Grupo, Persona } from '../core/grupo'
import { supabase } from './supabase'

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
  const { data, error } = await supabase.rpc(nombre, args)
  if (error) throw new Error(error.message)
  return data as T
}

/** Mi grupo con sus miembros por orden de llegada, o null. La base solo deja leer el propio. */
export async function leerMiGrupo(): Promise<Grupo | null> {
  const { data, error } = await supabase
    .from('grupos')
    .select('id, nombre, codigo, miembros(persona_id, nombre, foto, llegada)')
    .order('llegada', { referencedTable: 'miembros', ascending: true })
    .limit(1)
  if (error) throw new Error(error.message)
  const fila = (data as unknown as FilaDeGrupo[])[0]
  if (!fila) return null
  const miembros: Persona[] = fila.miembros.map((m) => ({ id: m.persona_id, nombre: m.nombre, foto: m.foto }))
  return { id: fila.id, nombre: fila.nombre, codigo: fila.codigo, miembros }
}

/** Nombres de los grupos de los que me sacaron y todavía no vi. */
export async function leerAvisosDeSacado(): Promise<string[]> {
  const { data, error } = await supabase.from('avisos_de_sacado').select('grupo_nombre').order('id')
  if (error) throw new Error(error.message)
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
export function alCambiarElGrupo(alCambiar: () => void, alReconectar: () => void): () => void {
  const canal = supabase.channel('cambios-del-grupo')
  for (const table of ['grupos', 'miembros', 'avisos_de_sacado']) {
    canal.on('postgres_changes', { event: '*', schema: 'public', table }, alCambiar)
  }
  // El canal se une antes de que la base empiece a escuchar: lo que pasa en el hueco no llega como evento.
  canal.on('system', {}, (mensaje) => {
    if (mensaje.extension === 'postgres_changes' && mensaje.status === 'ok') alReconectar()
  })
  canal.subscribe((estado) => {
    // Al suscribirse (y al reconectar) se lee todo: lo que cambió antes no llegó como evento.
    if (estado === 'SUBSCRIBED') alReconectar()
  })
  return () => {
    void supabase.removeChannel(canal)
  }
}
