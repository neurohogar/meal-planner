import {
  tildeDe,
  tildesQueQuedanEnTodosLosRangos,
  type AccionDeCompras,
  type DiasDelCalendario,
  type ItemDeCompras,
  type RecetaDeCompras,
  type TildeDeCompras,
} from './compras'
import { DIA_VACIO, type Dia } from './dia'
import type { Grupo } from './grupo'
import { cantidadDeDias, fechaDeISO, fechaISO, mesSiguiente, mesDe, sumarDias, type Fecha, type Mes } from './mes'
import { pantallaAlAbrir, type Pantalla } from './pantalla'
import { rangoDe, type FechasElegidas, type Rango } from './rango'
import type { Receta } from './receta'
import { ACCION_FALLIDA, AVISO_SIN_CONEXION, MES_SIN_GUARDAR, RANGO_SIN_GUARDAR } from './textos'

// ── Sin conexión ────────────────────────────────────────────────────────────

/** S1: está sin conexión si el dispositivo dice que no tiene o si una lectura falló por la red. Lento no cuenta: no hay plazo. */
export function estaSinConexion(estado: { dispositivoSinConexion: boolean; lecturaFallidaPorLaRed: boolean }): boolean {
  return estado.dispositivoSinConexion || estado.lecturaFallidaPorLaRed
}

// ── Lo guardado ─────────────────────────────────────────────────────────────

/** S5: los días guardados, por fecha «AAAA-MM-DD». Que la fecha esté es que el día está guardado, aunque no tenga comidas. */
export type DiasGuardados = Readonly<Record<string, Dia>>

/** Un tilde o destildado hecho y todavía no mandado: lo último que se hizo con ese ítem en ese rango (S21). */
export interface TildePendiente extends TildeDeCompras {
  accion: AccionDeCompras
}

/** S3: lo que la app guarda en el dispositivo, de una persona y su grupo. Son datos serializables. */
export interface LoGuardado {
  personaId: string
  /** La pantalla del grupo: nombre, miembros y link. */
  grupo: Grupo
  recetas: readonly Receta[]
  dias: DiasGuardados
  /** Los tildes del grupo, como llegaron (sin los pendientes). */
  tildes: readonly TildeDeCompras[]
  pendientes: readonly TildePendiente[]
}

/** Las fechas «AAAA-MM-DD» de cada día del rango, de inicio a fin. */
export function* fechasDelRango({ inicio, fin }: Rango): Generator<string> {
  const ultima = fechaISO(fin)
  for (let fecha = inicio; fechaISO(fecha) <= ultima; fecha = sumarDias(fecha, 1)) yield fechaISO(fecha)
}

const ordenadas = (a: Fecha, b: Fecha): [Fecha, Fecha] =>
  [a, b].sort((x, y) => fechaISO(x).localeCompare(fechaISO(y))) as [Fecha, Fecha]
const masTemprana = (a: Fecha, b: Fecha): Fecha => ordenadas(a, b)[0]
const masTardia = (a: Fecha, b: Fecha): Fecha => ordenadas(a, b)[1]
const rangoDelMes = (mes: Mes): Rango => ({ inicio: { ...mes, dia: 1 }, fin: { ...mes, dia: cantidadDeDias(mes) } })

/**
 * S4: los días que la app pide y guarda cada vez que tiene conexión, según hoy: el mes de hoy y el siguiente, más los
 * días que falten para completar «Esta semana» y «Semana que viene». Con ellos se guardan todas las recetas y la
 * pantalla del grupo.
 */
export function periodoParaGuardar(hoy: Fecha): Rango {
  const meses = { inicio: rangoDelMes(mesDe(hoy)).inicio, fin: rangoDelMes(mesSiguiente(mesDe(hoy))).fin }
  return {
    inicio: masTemprana(meses.inicio, rangoDe('esta-semana', hoy).inicio),
    fin: masTardia(meses.fin, rangoDe('semana-que-viene', hoy).fin),
  }
}

/**
 * S3, S4, S5: lo guardado después de recibir los días de `periodo`: cada día del periodo queda guardado como llegó, o
 * sin comidas si no llegó nada de él; los demás días guardados no cambian. Sirve para el periodo de
 * `periodoParaGuardar`, para un mes que se miró y para un día que cambió otro miembro.
 */
export function guardarDias(guardados: DiasGuardados, periodo: Rango, recibidos: DiasDelCalendario): DiasGuardados {
  const llegaron = new Map(recibidos)
  const nuevos = Object.fromEntries([...fechasDelRango(periodo)].map((fecha) => [fecha, llegaron.get(fecha) ?? DIA_VACIO]))
  return { ...guardados, ...nuevos }
}

/** S5, S10: un rango está disponible sin conexión solo si todos sus días, de inicio a fin, están guardados. */
export function estaGuardadoElRango(rango: Rango, guardados: DiasGuardados): boolean {
  for (const fecha of fechasDelRango(rango)) if (!(fecha in guardados)) return false
  return true
}

/** S5, S9: un mes está disponible sin conexión solo si todos sus días están guardados. */
export function estaGuardadoElMes(mes: Mes, guardados: DiasGuardados): boolean {
  return estaGuardadoElRango(rangoDelMes(mes), guardados)
}

const rangoDelTilde = ({ inicio, fin }: TildeDeCompras): Rango => ({ inicio: fechaDeISO(inicio), fin: fechaDeISO(fin) })

/** S4: se guardan los tildes de los rangos cuyos días están todos guardados. */
export function tildesParaGuardar(tildes: readonly TildeDeCompras[], guardados: DiasGuardados): TildeDeCompras[] {
  return tildes.filter((tilde) => estaGuardadoElRango(rangoDelTilde(tilde), guardados))
}

/** S9: sin conexión, un mes sin guardar muestra «Sin conexión no se puede ver este mes.» en lugar de los días; si no, null. */
export function mensajeDelMes(mes: Mes, guardados: DiasGuardados, conConexion: boolean): string | null {
  return conConexion || estaGuardadoElMes(mes, guardados) ? null : MES_SIN_GUARDAR
}

/**
 * S10: el rango de Compras que se puede mostrar. Un rango al revés da primero el error de §9; sin conexión, un rango
 * con algún día sin guardar da «Sin conexión no se puede ver la lista de estas fechas.» en lugar de la lista.
 */
export function rangoParaMostrar(elegidas: FechasElegidas, guardados: DiasGuardados, conConexion: boolean): FechasElegidas {
  if (!elegidas.ok || conConexion || estaGuardadoElRango(elegidas.rango, guardados)) return elegidas
  return { ok: false, error: RANGO_SIN_GUARDAR }
}

// ── El aviso de arriba y qué se ve al abrir ─────────────────────────────────

interface LoQueSeSabe {
  conSesion: boolean
  /** true si hay algo guardado de su grupo; false si se sabe que no tiene grupo; null si no hay nada guardado. */
  tieneGrupo: boolean | null
}

/**
 * S13, S14, S15: «Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras.» arriba, en todas las
 * pantallas, mientras no haya conexión, para quien tiene grupo o no tiene nada guardado; sin sesión o sin grupo, null.
 */
export function avisoDeArriba({ conSesion, tieneGrupo, conConexion }: LoQueSeSabe & { conConexion: boolean }): string | null {
  return conSesion && tieneGrupo !== false && !conConexion ? AVISO_SIN_CONEXION : null
}

/** S15, D30: lo que se ve al abrir sin conexión. Con sesión y nada guardado, solo el aviso de arriba. */
export function pantallaAlAbrirSinConexion({ conSesion, tieneGrupo }: LoQueSeSabe): Pantalla | 'solo-aviso' {
  if (conSesion && tieneGrupo === null) return 'solo-aviso'
  return pantallaAlAbrir({ conSesion, tieneGrupo: tieneGrupo === true })
}

// ── Prendido o apagado ──────────────────────────────────────────────────────

/** S16: los controles que cambian algo en el grupo: sin conexión se ven apagados. */
const CAMBIAN_EL_GRUPO = [
  'agregar-receta',
  'editar-receta',
  'borrar-receta',
  /** «Guardar» del formulario de receta: se prende cuando vuelve la conexión (S17). */
  'guardar-receta',
  /** Los buscadores del almuerzo y la cena del detalle del día: solo sirven para agregar. */
  'buscador-de-comida',
  /** La cruz de una receta en una comida. */
  'quitar-de-comida',
  /** «Crear «texto»» del buscador de una comida. */
  'crear-receta',
  'personas',
  'nuevo-link',
  'sacar',
  'salir-del-grupo',
  /** Confirmar una pregunta que cambia algo: cambiar de grupo, «Sacar», «Salir del grupo», «Borrar» una receta. */
  'confirmar-cambio',
] as const

/** S8, S16 a S18, S20, D29: los controles que siguen prendidos sin conexión. */
const NO_CAMBIAN_EL_GRUPO = [
  'cambiar-pestana',
  'navegar-mes',
  'abrir-dia',
  'abrir-receta',
  'abrir-grupo',
  'volver',
  /** El buscador de la pestaña Recetas. */
  'buscar-recetas',
  'sugerencias',
  'elegir-rango',
  'tildar',
  'destildar',
  'copiar-link',
  'cancelar',
  /** Confirmar «¿Descartar los cambios?». */
  'descartar-cambios',
  /** Escribir en un formulario de receta que ya estaba abierto. */
  'campos-del-formulario',
  'cerrar-sesion',
  /** D29: en la pantalla sin grupo no se apaga; sin conexión falla con el aviso de siempre. */
  'crear-grupo',
  /** S14: en la pantalla de entrada no se apaga; sin conexión falla con el aviso de siempre. */
  'entrar-con-google',
] as const

export type Control = (typeof CAMBIAN_EL_GRUPO)[number] | (typeof NO_CAMBIAN_EL_GRUPO)[number]

/** Todos los controles que tienen una decisión de prendido o apagado. */
export const CONTROLES: readonly Control[] = [...CAMBIAN_EL_GRUPO, ...NO_CAMBIAN_EL_GRUPO]

/** S16, S17: sin conexión se apagan los controles que cambian algo; los demás, y todo con conexión, quedan prendidos. */
export function estaPrendido(control: Control, conConexion: boolean): boolean {
  return conConexion || !(CAMBIAN_EL_GRUPO as readonly Control[]).includes(control)
}

// ── Tildes pendientes ───────────────────────────────────────────────────────

const mismoItemYRango = (a: TildeDeCompras, b: TildeDeCompras): boolean =>
  a.inicio === b.inicio && a.fin === b.fin && a.item === b.item

/** S20, S21: anota un tilde o destildado hecho sin mandar; de cada ítem de cada rango queda solo lo último que se hizo. */
export function anotarPendiente(
  pendientes: readonly TildePendiente[],
  accion: AccionDeCompras,
  rango: Rango,
  item: ItemDeCompras,
): TildePendiente[] {
  const pendiente = { accion, ...tildeDe(rango, item) }
  return [...pendientes.filter((otro) => !mismoItemYRango(otro, pendiente)), pendiente]
}

/** S20, S22: los tildes con los pendientes aplicados encima, en orden: cada uno pisa lo que haya de su ítem en su rango. */
export function tildesConPendientes(tildes: readonly TildeDeCompras[], pendientes: readonly TildePendiente[]): TildeDeCompras[] {
  return pendientes.reduce<TildeDeCompras[]>((quedan, { accion, ...tilde }) => {
    const sinEste = quedan.filter((otro) => !mismoItemYRango(otro, tilde))
    return accion === 'tildar' ? [...sinEste, tilde] : sinEste
  }, [...tildes])
}

/**
 * S22: los tildes del grupo después de mandar los pendientes: cada uno pisa lo que haya (queda el último que se guardó)
 * y después se quita el tilde cuya cantidad ya no es la que se ve con los días y recetas actuales del grupo.
 */
export function tildesAlMandar(
  tildesDelGrupo: readonly TildeDeCompras[],
  pendientes: readonly TildePendiente[],
  dias: DiasDelCalendario,
  recetas: readonly RecetaDeCompras[],
): TildeDeCompras[] {
  return tildesQueQuedanEnTodosLosRangos(tildesConPendientes(tildesDelGrupo, pendientes), dias, recetas)
}

export type FallaDelEnvio = 'sin-conexion' | 'rechazado'

/**
 * S23: si los pendientes no llegaron por la red, siguen pendientes sin aviso; si llegaron y fueron rechazados, se
 * descartan (el ítem queda como está en el grupo) y se avisa «Algo falló y no se cambió nada. Probá de nuevo.».
 */
export function siFallaElEnvio(
  falla: FallaDelEnvio,
  pendientes: readonly TildePendiente[],
): { pendientes: readonly TildePendiente[]; aviso: string | null } {
  return falla === 'sin-conexion' ? { pendientes, aviso: null } : { pendientes: [], aviso: ACCION_FALLIDA }
}

// ── Cuándo se borra lo guardado ─────────────────────────────────────────────

/** De quién es lo guardado, con sus pendientes. */
export interface DuenoDeLoGuardado {
  personaId: string
  grupoId: string
}

export interface SituacionDeLaSesion {
  /** La persona de la sesión del dispositivo, o null si no hay sesión. */
  personaId: string | null
  /** false solo si Supabase rechazó la sesión; sin conexión la sesión sigue abierta (S29). */
  sesionSirve: boolean
  /** El grupo actual de la persona según Supabase, o null si no tiene; sin definir mientras no se sabe (sin conexión). */
  grupoId?: string | null
}

/**
 * S25, S26, S28, S29: lo guardado, con sus pendientes, sigue solo si es de la persona de la sesión, la sesión sirve y,
 * cuando se sabe, la persona sigue en ese grupo. Si no, se borra antes de mostrar otra cosa. Sin novedades, sigue.
 */
export function loGuardadoSigue(dueno: DuenoDeLoGuardado, situacion: SituacionDeLaSesion): boolean {
  if (situacion.personaId !== dueno.personaId || !situacion.sesionSirve) return false
  return situacion.grupoId === undefined || situacion.grupoId === dueno.grupoId
}

/** S26: los pendientes se mandan solo después de saber que la sesión sirve y la persona sigue en el grupo de los pendientes. */
export function sePuedenMandarLosPendientes(dueno: DuenoDeLoGuardado, situacion: SituacionDeLaSesion): boolean {
  return situacion.grupoId !== undefined && loGuardadoSigue(dueno, situacion)
}
