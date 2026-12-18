import type { Formulario } from '../../src/core/formulario'
import type { Grupo, Persona } from '../../src/core/grupo'
import type { ErroresDeReceta, Receta } from '../../src/core/receta'

/** Dónde está la persona con grupo; sin valor, en la pantalla del grupo. */
export type Destino = 'grupo' | 'recetas' | 'receta' | 'formulario'

/** El formulario de agregar o editar que una persona tiene abierto. */
export interface FormularioAbierto {
  formulario: Formulario
  /** La receta que se edita, o null en «+». */
  recetaId: string | null
  errores: ErroresDeReceta | null
  /** «Otro miembro cambió esta receta.», arriba del formulario. */
  aviso: string | null
  /** Filas que la persona dejó vacías a propósito: «carga» no las llena. */
  reservadas: Set<string>
}

/** Lo que una persona tiene delante: la pregunta, los avisos y qué falta confirmar. */
export interface Vista {
  appAbierta: boolean
  pregunta: string | null
  avisoDeBorrado: string | null
  mensaje: string | null
  aviso: string | null
  errorNombre: string | null
  pendiente: Pendiente | null
  destino: Destino | null
  buscador: string
  /** La receta que se ve o se edita. */
  recetaId: string | null
  formulario: FormularioAbierto | null
  /** El campo del ingrediente en el que se está escribiendo, para las sugerencias. */
  sugiriendo: 'nombre' | 'unidad' | null
}

export type Pendiente =
  | { tipo: 'cambio'; codigo: string; vioAvisoDeBorrado: boolean }
  | { tipo: 'salir'; vioAvisoDeBorrado: boolean }
  | { tipo: 'sacar'; personaId: string }
  | { tipo: 'descartar' }
  | { tipo: 'borrar-receta'; recetaId: string }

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
  /** Recetas de cada grupo, por id de grupo. */
  recetas: Map<string, Receta[]>
  /** Cada receta como estaba antes de que una persona la cambiara o la borrara. */
  originales: Map<string, Receta>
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
    recetas: new Map(),
    originales: new Map(),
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
