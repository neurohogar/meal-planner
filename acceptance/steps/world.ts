import type { Dia, NombreDeComida } from '../../src/core/dia'
import type { Formulario } from '../../src/core/formulario'
import type { Grupo, Persona } from '../../src/core/grupo'
import type { Fecha, Mes } from '../../src/core/mes'
import type { TildeDeCompras } from '../../src/core/compras'
import type { LoGuardado } from '../../src/core/sin-conexion'
import type { Rango, OpcionDeRango } from '../../src/core/rango'
import type { ErroresDeReceta, Receta } from '../../src/core/receta'
import type { Atras, Foco } from '../../src/core/lugar'
import type { Pestana } from '../../src/core/pantalla'

/** Dónde está la persona con grupo; sin valor, en la pantalla del grupo. */
export type Destino = 'grupo' | 'calendario' | 'dia' | 'recetas' | 'receta' | 'formulario' | 'compras'

/** El rango elegido en la pestaña Compras: las fechas solo cuentan con «Elegir fechas»; con el fin antes del inicio, el error y ningún rango. */
export interface EleccionDeRango {
  opcion: OpcionDeRango
  fechas: Rango | null
  error: string | null
}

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
  /** La comida del día abierto a la que se agrega la receta que se crea desde el buscador, o null. */
  agregarA: NombreDeComida | null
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
  /** El mes que mira en la pestaña Calendario; null hasta que abre la app. */
  mes: Mes | null
  ancho: 'ancha' | 'angosta'
  /** El día cuyo detalle está abierto (o desde el que se abrió la receta o el formulario). */
  dia: Fecha | null
  /** El buscador abierto de una comida del detalle, con lo que se escribió. */
  buscadorDia: { comida: NombreDeComida; texto: string } | null
  /** De dónde se abrió la receta o el formulario: la lista o el detalle de un día. */
  origen: 'lista' | 'dia'
  /** El error que se ve en Personas de cada comida. */
  errorPersonas: Partial<Record<NombreDeComida, string>>
  /** El rango de Compras: se recuerda mientras la app sigue abierta. */
  compras: EleccionDeRango
  /** Dónde está el foco, según `core`, tras lo último que abrió, cerró o tocó; null si nada lo movió. */
  foco: Foco | null
  /** La pestaña que se veía antes de abrir la pantalla del grupo; null si no había ninguna (al crear un grupo, unirse o pasarse). */
  pestanaAnterior: Pestana | null
  /** La persona sin grupo tocó «Crear un grupo» y ve esa pantalla. */
  creandoGrupo: boolean
  /** Lo que la persona mandó con una conexión lenta: llega, y se aplica, con «a P le llegan los datos». */
  enviando: (() => void) | null
  /** Lo que hizo el último atrás. */
  atras: Atras | null
}

export type Pendiente =
  | { tipo: 'cambio'; codigo: string; vioAvisoDeBorrado: boolean }
  | { tipo: 'salir'; vioAvisoDeBorrado: boolean }
  | { tipo: 'sacar'; personaId: string }
  | { tipo: 'descartar' }
  | { tipo: 'borrar-receta'; recetaId: string }

/** La conexión de un dispositivo: con ella llega todo al momento; lenta, lo que se pide tarda y se ve lo guardado. */
export type Conexion = 'si' | 'no' | 'lenta'

/** Lo que cada dispositivo sabe y guarda: es de quien tiene la sesión en él. */
export interface Dispositivo {
  id: string
  conexion: Conexion
  /** La app cree tener conexión pero lo que manda no llega. */
  envioCortado: boolean
  /** false cuando Supabase ya no acepta la sesión del dispositivo; la persona se entera al tener conexión. */
  sesionSirve: boolean
  guardado: LoGuardado | null
  /** Si la app sabe que su persona tiene grupo (true), no tiene (false) o no sabe nada (null). */
  tieneGrupo: boolean | null
  /** La app se abrió con conexión en el escenario: desde ahí guarda lo que recibe. */
  recibiendo: boolean
  /** Las recetas del grupo todavía no llegaron al dispositivo: lo demás sí, pero nada se guarda hasta que lleguen. */
  recetasSinLeer: boolean
}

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
  borrados: { id: string; nombre: string; codigo: string }[]
  /** «Hoy»: la fecha del dispositivo. */
  hoy: Fecha
  /** El calendario de cada grupo, por id de grupo: cada día por su fecha «AAAA-MM-DD». */
  calendarios: Map<string, Map<string, Dia>>
  /** Los tildes de cada grupo, por id de grupo. */
  tildes: Map<string, TildeDeCompras[]>
  /** Un dispositivo por persona, por el nombre de su dueña. */
  dispositivos: Map<string, Dispositivo>
  /** El dispositivo que usa cada persona, cuando no es el propio. */
  dispositivoDe: Map<string, string>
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
    hoy: { anio: 2026, mes: 12, dia: 17 },
    calendarios: new Map(),
    tildes: new Map(),
    dispositivos: new Map(),
    dispositivoDe: new Map(),
    contador: 0,
  }
}

/** A step: a pattern anchored with ^ and $, and its handler. */
export interface StepDefinition {
  pattern: RegExp
  run: (world: World, ...args: string[]) => void
}
