import {
  agregarALaComida as agregarEnLaBase,
  alCambiarElCalendario,
  cambiarPersonas as cambiarPersonasEnLaBase,
  leerLosDias,
  quitarDeLaComida as quitarEnLaBase,
} from '../adapters/calendario'
import { hoy } from '../adapters/reloj'
import { DIA_VACIO, validarPersonas, type Dia, type NombreDeComida } from '../core/dia'
import { cantidadDeDias, fechaISO, mesAnterior, mesDe, mesSiguiente, type Fecha, type Mes } from '../core/mes'
import type { Rango } from '../core/rango'
import { mensajeDelMes, periodoParaGuardar } from '../core/sin-conexion'
import { ACCION_FALLIDA } from '../core/textos'
import { avisarQueCambioLaLista } from './cambios-de-la-lista'
import { conConexion, marcarFalloDeLaRed, marcarLecturaOk, puedeLeer } from './conexion.svelte'
import { guardado, guardarLosDiasRecibidos } from './guardado.svelte'
import { alAgregarDesdeElDia, nuevaRecetaDesdeElDia, recetasEstado } from './recetas.svelte'

const sinBorrador = (): Record<NombreDeComida, string | null> => ({ almuerzo: null, cena: null })

export const calendarioEstado = $state({
  /** El mes que se mira; se recuerda mientras la app sigue abierta (S13). */
  mes: mesDe(hoy()) as Mes,
  /** El detalle abierto: el día; null en el mes. */
  dia: null as Fecha | null,
  /** La comida cuyo buscador está abierto. */
  buscando: null as NombreDeComida | null,
  buscado: '',
  /** Lo que se escribió en Personas y todavía no confirmó la base. */
  borradorDePersonas: sinBorrador(),
  errorDePersonas: sinBorrador(),
  /** Aviso de acción fallida. */
  aviso: null as string | null,
  /** Dónde estaba desplazada la lista del mes al abrir un día, para volver ahí. */
  desplazamiento: null as number | null,
})

let grupoActual: string | null = null
/** Cambia cuando se cambia de grupo o se cierra la sesión: lo que responde de antes no cuenta. */
let generacion = 0
let ultimaLectura = 0
let temporizador: ReturnType<typeof setTimeout> | null = null

export function diaDelCalendario(fecha: Fecha): Dia {
  return guardado.dias[fechaISO(fecha)] ?? DIA_VACIO
}

/** S9: sin conexión, el mes que se mira y no está guardado muestra este mensaje en lugar de los días; si no, null. */
export function mensajeDelMesQueSeMira(): string | null {
  return mensajeDelMes(calendarioEstado.mes, guardado.dias, conConexion())
}

function cerrarElBuscador() {
  calendarioEstado.buscando = null
  calendarioEstado.buscado = ''
}

function limpiarElDia() {
  const e = calendarioEstado
  cerrarElBuscador()
  e.borradorDePersonas = sinBorrador()
  e.errorDePersonas = sinBorrador()
  e.aviso = null
}

const rangoDelMes = (mes: Mes): Rango => ({ inicio: { ...mes, dia: 1 }, fin: { ...mes, dia: cantidadDeDias(mes) } })

const dentroDe = (rango: Rango, periodo: Rango): boolean =>
  fechaISO(rango.inicio) >= fechaISO(periodo.inicio) && fechaISO(rango.fin) <= fechaISO(periodo.fin)

/** S4: se leen y se guardan los días del periodo de siempre; el mes que se mira, si queda afuera, también. */
async function leer(): Promise<void> {
  const numero = ++ultimaLectura
  const de = generacion
  const periodo = periodoParaGuardar(hoy())
  const delMes = rangoDelMes(calendarioEstado.mes)
  const rangos = dentroDe(delMes, periodo) ? [periodo] : [periodo, delMes]
  const leidos = await Promise.all(
    rangos.map(async (rango) => ({ rango, dias: await leerLosDias(fechaISO(rango.inicio), fechaISO(rango.fin)) })),
  )
  // Una respuesta de otro grupo, de otro mes o más vieja que la última no cuenta.
  if (de !== generacion || numero !== ultimaLectura) return
  for (const { rango, dias } of leidos) guardarLosDiasRecibidos(rango, dias)
  marcarLecturaOk()
}

/** Al volver a la app, recuperar la conexión o cambiar algo otro miembro: sin conexión se queda lo que había. */
export async function releerElCalendario(): Promise<void> {
  if (grupoActual === null || !puedeLeer()) return
  try {
    await leer()
  } catch (error) {
    // Al volver la conexión se lee de nuevo.
    marcarFalloDeLaRed(error)
  }
}

/** Después de cambiar de mes se espera un momento: tocar las flechas muchas veces seguidas lee una sola vez. */
function programarLaLectura() {
  if (temporizador !== null) clearTimeout(temporizador)
  temporizador = setTimeout(() => {
    temporizador = null
    void releerElCalendario()
  }, 120)
}

function reiniciar() {
  generacion++
  if (temporizador !== null) clearTimeout(temporizador)
  temporizador = null
  const e = calendarioEstado
  e.mes = mesDe(hoy())
  e.dia = null
  e.desplazamiento = null
  limpiarElDia()
}

/** El calendario es el del grupo que se ve: si cambia, lo del anterior sale de la pantalla y se lee el nuevo. */
export function usarElGrupoDelCalendario(grupoId: string | null): void {
  if (grupoId === grupoActual) return
  grupoActual = grupoId
  reiniciar()
  if (grupoId !== null) void releerElCalendario()
}

let dejarDeEscuchar: (() => void) | null = null

export function escucharElCalendario(): void {
  dejarDeEscuchar?.()
  const alVolver = () => void releerElCalendario()
  dejarDeEscuchar = alCambiarElCalendario(alVolver, alVolver)
}

/** Al irse la sesión: deja de escuchar y saca de la vista todo lo leído. */
export function olvidarElCalendario(): void {
  dejarDeEscuchar?.()
  dejarDeEscuchar = null
  grupoActual = null
  reiniciar()
}

/** S14: ▶ y ◀ pasan de mes sin límite. */
export function irAlMesSiguiente(): void {
  calendarioEstado.mes = mesSiguiente(calendarioEstado.mes)
  programarLaLectura()
}

export function irAlMesAnterior(): void {
  calendarioEstado.mes = mesAnterior(calendarioEstado.mes)
  programarLaLectura()
}

/** S20 */
export function abrirElDia(fecha: Fecha, desplazamiento: number | null = null): void {
  limpiarElDia()
  calendarioEstado.desplazamiento = desplazamiento
  recetasEstado.avisoDeLista = null
  calendarioEstado.dia = fecha
}

export function volverAlMes(): void {
  limpiarElDia()
  calendarioEstado.dia = null
}

export function abrirElBuscador(comida: NombreDeComida): void {
  if (calendarioEstado.buscando !== comida) calendarioEstado.buscado = ''
  calendarioEstado.buscando = comida
}

export function cerrarElBuscadorDeLaComida(): void {
  cerrarElBuscador()
}

export function escribirEnElBuscador(texto: string): void {
  calendarioEstado.buscado = texto
}

/** S9: la pantalla muestra lo que la base confirmó; si algo falla se avisa y no cambia nada. */
async function actuar(accion: () => Promise<void>, alFallar?: () => void): Promise<void> {
  const de = generacion
  calendarioEstado.aviso = null
  try {
    await accion()
  } catch {
    if (de === generacion) {
      calendarioEstado.aviso = ACCION_FALLIDA
      alFallar?.()
    }
    await releerElCalendario()
    return
  }
  // S27: lo que cambió puede dejar un ítem de Compras con otra cantidad.
  avisarQueCambioLaLista()
  await releerElCalendario()
}

/** S26: tocar un resultado agrega esa receta al final de esa comida y cierra el buscador. */
export async function agregarReceta(comida: NombreDeComida, recetaId: string): Promise<void> {
  const fecha = calendarioEstado.dia
  cerrarElBuscador()
  if (!fecha) return
  await actuar(() => agregarEnLaBase(fecha, comida, recetaId))
}

/** S22: la cruz quita la receta de esa comida, sin confirmación. */
export async function quitarReceta(comida: NombreDeComida, recetaId: string): Promise<void> {
  const fecha = calendarioEstado.dia
  if (!fecha) return
  await actuar(() => quitarEnLaBase(fecha, comida, recetaId))
}

/** S27, S28: «Crear «texto»» abre el formulario de receta nueva con lo escrito en el buscador. */
export function crearDesdeElBuscador(comida: NombreDeComida, texto: string): void {
  const fecha = calendarioEstado.dia
  if (!fecha) return
  cerrarElBuscador()
  calendarioEstado.aviso = null
  nuevaRecetaDesdeElDia(fecha, comida, texto)
}

export function escribirEnPersonas(comida: NombreDeComida, texto: string): void {
  calendarioEstado.borradorDePersonas[comida] = texto
  calendarioEstado.errorDePersonas[comida] = null
}

/** S31, S32: Personas se guarda al dejar el campo; un valor inválido es un error y no cambia nada. */
export async function guardarPersonas(comida: NombreDeComida, texto: string): Promise<void> {
  const fecha = calendarioEstado.dia
  if (!fecha) return
  const validado = validarPersonas(texto)
  if (!validado.ok) {
    calendarioEstado.borradorDePersonas[comida] = texto
    calendarioEstado.errorDePersonas[comida] = validado.error
    return
  }
  calendarioEstado.borradorDePersonas[comida] = texto
  calendarioEstado.errorDePersonas[comida] = null
  const olvidar = () => {
    calendarioEstado.borradorDePersonas[comida] = null
  }
  await actuar(
    () => cambiarPersonasEnLaBase(fecha, comida, validado.personas),
    olvidar,
  )
  olvidar()
}

// Después de crear una receta desde el día, el día se lee de nuevo.
alAgregarDesdeElDia(() => void releerElCalendario())
