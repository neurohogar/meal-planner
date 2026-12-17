import type { Grupo, Persona } from '../../src/core/grupo'

/** Lo que una persona tiene delante: la pregunta, los avisos y qué falta confirmar. */
export interface Vista {
  appAbierta: boolean
  pregunta: string | null
  avisoDeBorrado: string | null
  mensaje: string | null
  aviso: string | null
  errorNombre: string | null
  pendiente: Pendiente | null
}

export type Pendiente =
  | { tipo: 'cambio'; codigo: string; vioAvisoDeBorrado: boolean }
  | { tipo: 'salir'; vioAvisoDeBorrado: boolean }
  | { tipo: 'sacar'; personaId: string }

/** Repositorio en memoria: personas, sesiones, grupos, links y lo que ve cada persona. */
export interface World {
  personas: Map<string, Persona>
  sesiones: Set<string>
  vistas: Map<string, Vista>
  grupos: Map<string, Grupo>
  /** Invitación guardada de quien todavía no entró: código del link. */
  invitaciones: Map<string, string>
  /** Códigos que dejaron de servir, por grupo; el último es el anterior. */
  reemplazados: Map<string, string[]>
  /** Código del link de cada grupo al empezar el escenario. */
  codigosIniciales: Map<string, string>
  borrados: { nombre: string; codigo: string }[]
  conexion: boolean
  contador: number
}

export function createWorld(): World {
  return {
    personas: new Map(),
    sesiones: new Set(),
    vistas: new Map(),
    grupos: new Map(),
    invitaciones: new Map(),
    reemplazados: new Map(),
    codigosIniciales: new Map(),
    borrados: [],
    conexion: true,
    contador: 0,
  }
}

/** A step: a pattern anchored with ^ and $, and its handler. */
export interface StepDefinition {
  pattern: RegExp
  run: (world: World, ...args: string[]) => void
}
