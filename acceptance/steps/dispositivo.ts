import type { TildeDeCompras } from '../../src/core/compras'
import type { Dia } from '../../src/core/dia'
import type { Grupo } from '../../src/core/grupo'
import { cantidadDeDias, type Mes } from '../../src/core/mes'
import type { RecetasConocidas } from '../../src/core/pistas'
import type { Receta } from '../../src/core/receta'
import { avisoDeSacado } from '../../src/core/textos'
import {
  estaSinConexion,
  guardarDias,
  loGuardadoSigue,
  mensajeDelMes,
  periodoParaGuardar,
  sePuedenMandarLosPendientes,
  siFallaElEnvio,
  tildesAlMandar,
  tildesConPendientes,
  tildesParaGuardar,
  type DiasGuardados,
  type LoGuardado,
  type SituacionDeLaSesion,
} from '../../src/core/sin-conexion'
import type { Dispositivo, Conexion, World } from './world'

/** El dispositivo que usa la persona: el propio, o el de otra persona si entró con Google en él. */
export function idDelDispositivo(w: World, nombre: string): string {
  return w.dispositivoDe.get(nombre) ?? nombre
}

/** Cada dispositivo nace con conexión, la sesión sirviendo y nada guardado. */
export function dispositivo(w: World, nombre: string): Dispositivo {
  const id = idDelDispositivo(w, nombre)
  let d = w.dispositivos.get(id)
  if (!d) {
    d = { id, conexion: 'si', envioCortado: false, sesionSirve: true, guardado: null, tieneGrupo: null, recibiendo: false, recetasSinLeer: false }
    w.dispositivos.set(id, d)
  }
  return d
}

export function conexionDe(w: World, nombre: string): Conexion {
  return dispositivo(w, nombre).conexion
}

/** S1: sin conexión es que el dispositivo lo dice; una conexión lenta no cuenta. */
export function conConexion(w: World, nombre: string): boolean {
  return !estaSinConexion({ dispositivoSinConexion: conexionDe(w, nombre) === 'no', lecturaFallidaPorLaRed: false })
}

/** El grupo de la persona ahora, en el repositorio. */
export function grupoVivo(w: World, nombre: string): Grupo | undefined {
  return [...w.grupos.values()].find((g) => g.miembros.some((m) => m.id === nombre))
}

/** Lo que la persona ve: lo del grupo si el dispositivo tiene conexión, y lo guardado si no. */
export interface LoVisto {
  vivo: boolean
  grupo: Grupo | undefined
  recetas: readonly Receta[]
  dias: ReadonlyMap<string, Dia>
  /** Los días guardados; vacío cuando se ve lo del grupo. */
  guardados: DiasGuardados
  /** Los tildes con los pendientes de la persona encima. */
  tildes: TildeDeCompras[]
}

export function loVisto(w: World, nombre: string): LoVisto {
  const d = dispositivo(w, nombre)
  const vivo = d.conexion === 'si'
  const nada: LoVisto = { vivo, grupo: undefined, recetas: [], dias: new Map(), guardados: {}, tildes: [] }
  if (!w.sesiones.has(nombre)) return nada
  const guardado = d.guardado?.personaId === nombre ? d.guardado : null
  if (vivo) {
    const g = grupoVivo(w, nombre)
    if (!g) return nada
    const pendientes = guardado?.grupo.id === g.id ? guardado.pendientes : []
    return {
      vivo,
      grupo: g,
      recetas: d.recetasSinLeer ? [] : (w.recetas.get(g.id) ?? []),
      dias: w.calendarios.get(g.id) ?? new Map(),
      guardados: {},
      tildes: tildesConPendientes(w.tildes.get(g.id) ?? [], pendientes),
    }
  }
  if (!guardado) return nada
  return {
    vivo,
    grupo: guardado.grupo,
    recetas: guardado.recetas,
    dias: new Map(Object.entries(guardado.dias)),
    guardados: guardado.dias,
    tildes: tildesConPendientes(guardado.tildes, guardado.pendientes),
  }
}

/** Lo que el dispositivo sabe de las recetas: las del grupo si llegaron (o las guardadas, sin conexión), y si hay conexión. */
export function recetasConocidas(w: World, nombre: string): RecetasConocidas<Receta> {
  const d = dispositivo(w, nombre)
  const lo = loVisto(w, nombre)
  const sabidas = lo.vivo ? !d.recetasSinLeer : lo.grupo !== undefined
  return { recetas: lo.recetas, sabidas, conConexion: conConexion(w, nombre) }
}

/** true o false si la app sabe si la persona tiene grupo; null si no sabe nada. */
export function tieneGrupoSabido(w: World, nombre: string): boolean | null {
  const lo = loVisto(w, nombre)
  if (lo.grupo !== undefined) return true
  return lo.vivo ? false : dispositivo(w, nombre).tieneGrupo
}

export function mensajeDelMesVisto(w: World, nombre: string, mes: Mes): string | null {
  return mensajeDelMes(mes, loVisto(w, nombre).guardados, conConexion(w, nombre))
}

// Guardar lo que llega

const rangoDelMes = (mes: Mes) => ({ inicio: { ...mes, dia: 1 }, fin: { ...mes, dia: cantidadDeDias(mes) } })

/** Con la app abierta y conexión, lo que la persona recibe queda guardado en el dispositivo. */
export function sincronizar(w: World, nombre: string): void {
  const d = dispositivo(w, nombre)
  const v = w.vistas.get(nombre)
  if (!v || !v.appAbierta || !d.recibiendo || d.recetasSinLeer || d.conexion !== 'si' || !w.sesiones.has(nombre) || !d.sesionSirve) return
  const g = grupoVivo(w, nombre)
  if (!g) {
    d.guardado = null
    d.tieneGrupo = false
    return
  }
  const base = d.guardado?.personaId === nombre && d.guardado.grupo.id === g.id ? d.guardado : null
  const calendario = w.calendarios.get(g.id) ?? []
  let dias = guardarDias(base?.dias ?? {}, periodoParaGuardar(w.hoy), calendario)
  if (v.mes) dias = guardarDias(dias, rangoDelMes(v.mes), calendario)
  d.guardado = {
    personaId: nombre,
    grupo: g,
    recetas: [...(w.recetas.get(g.id) ?? [])],
    dias,
    tildes: tildesParaGuardar(w.tildes.get(g.id) ?? [], dias),
    pendientes: base?.pendientes ?? [],
  }
  d.tieneGrupo = true
}

export function sincronizarTodos(w: World): void {
  for (const nombre of w.personas.keys()) sincronizar(w, nombre)
}

// Enterarse

function situacionDe(w: World, nombre: string, grupoId: string | null | undefined): SituacionDeLaSesion {
  return { personaId: w.sesiones.has(nombre) ? nombre : null, sesionSirve: dispositivo(w, nombre).sesionSirve, grupoId }
}

/** Borra lo guardado si ya no es de la persona de la sesión, la sesión no sirve o la persona cambió de grupo. Devuelve el grupo que dejó, si se borró. */
export function descartarSiNoSigue(w: World, nombre: string, grupoId: string | null | undefined): Grupo | null {
  const d = dispositivo(w, nombre)
  const guardado = d.guardado
  if (!guardado) return null
  if (loGuardadoSigue({ personaId: guardado.personaId, grupoId: guardado.grupo.id }, situacionDe(w, nombre, grupoId))) return null
  d.guardado = null
  d.tieneGrupo = null
  return guardado.grupo
}

/** Con conexión y la app abierta: la app se entera de lo que pasó, manda los tildes pendientes y guarda lo nuevo. */
export function ponerseAlDia(w: World, nombre: string, { conAviso, rechazado = false }: { conAviso: boolean; rechazado?: boolean }): void {
  const d = dispositivo(w, nombre)
  const v = w.vistas.get(nombre)
  if (!v || !v.appAbierta || d.conexion !== 'si') return
  d.recibiendo = true
  const actual = grupoVivo(w, nombre)
  const situacion = situacionDe(w, nombre, actual?.id ?? null)
  const dejado = descartarSiNoSigue(w, nombre, actual?.id ?? null)
  if (dejado && conAviso && actual === undefined && situacion.personaId !== null && d.sesionSirve) v.mensaje = avisoDeSacado(dejado.nombre)
  if (!d.sesionSirve) {
    w.sesiones.delete(nombre)
    d.tieneGrupo = null
  }
  const guardado = d.guardado
  if (guardado && actual && guardado.pendientes.length > 0) {
    const dueno = { personaId: guardado.personaId, grupoId: guardado.grupo.id }
    if (!sePuedenMandarLosPendientes(dueno, situacion)) {
      d.guardado = { ...guardado, pendientes: [] }
    } else if (rechazado) {
      const { pendientes, aviso } = siFallaElEnvio('rechazado', guardado.pendientes)
      d.guardado = { ...guardado, pendientes }
      v.aviso = aviso
    } else {
      w.tildes.set(actual.id, tildesAlMandar(w.tildes.get(actual.id) ?? [], guardado.pendientes, w.calendarios.get(actual.id) ?? [], w.recetas.get(actual.id) ?? []))
      d.guardado = { ...guardado, pendientes: [] }
    }
  }
  sincronizar(w, nombre)
}

export type { LoGuardado }
