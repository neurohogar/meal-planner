import { abrirLink, confirmarCambio, confirmarSalida, preguntarSacar, preguntarSalida, type Confirmacion } from '../core/decisiones'
import type { Grupo, Persona } from '../core/grupo'
import { validarNombreDeGrupo } from '../core/nombre-grupo'
import { pantallaDe, type Pantalla, type Pestana } from '../core/pantalla'
import { avisoDeArriba, loGuardadoSigue, pantallaAlAbrirSinConexion } from '../core/sin-conexion'
import { ACCION_FALLIDA, ENTRADA_FALLIDA, LINK_NO_SIRVE, avisoDeSacado } from '../core/textos'
import {
  alCambiarLaSesion,
  cerrarSesion as cerrarLaSesion,
  entrarConClave as entrarConLaClave,
  entrarConGoogle as entrarConGoogleAdapter,
  huboErrorDeEntradaEnLaUrl,
  sesionActual,
  sesionGuardada,
  type Sesion,
} from '../adapters/entrada'
import {
  alCambiarElGrupo,
  crearGrupo as crearElGrupo,
  descartarAvisos,
  generarLinkNuevo,
  leerAvisosDeSacado,
  leerGrupoDelLink,
  leerMiGrupo,
  sacarMiembro,
  salirDelGrupo,
  usarLink,
  type GrupoDelLink,
} from '../adapters/grupos'
import { alCambiarDesdeOtraPestana, leerAlmacen, type Almacen } from '../adapters/guardado'
import { descartarInvitacion, guardarInvitacionDeLaUrl, invitacionPendiente, linkDeInvitacion } from '../adapters/invitacion'
import { alVolverALaApp, copiarAlPortapapeles } from '../adapters/navegador'
import { escucharElCalendario, olvidarElCalendario, releerElCalendario, usarElGrupoDelCalendario } from './calendario.svelte'
import {
  abrirLasCompras,
  escucharLasCompras,
  mandarLosPendientes,
  olvidarLasCompras,
  registrarLaSituacionDeLaSesion,
  releerLasCompras,
  usarElGrupoDeLasCompras,
} from './compras.svelte'
import { alReintentarLaLectura, conConexion, marcarFalloDeLaRed, marcarLecturaOk, puedeLeer } from './conexion.svelte'
import {
  descartarLoGuardado,
  hidratar,
  olvidarLoGuardadoEnMemoria,
  persistir,
  recargarLosPendientes,
  registrarLaFuente,
} from './guardado.svelte'
import { escucharLasRecetas, hidratarLasRecetas, olvidarLasRecetas, recetasEstado, releerLasRecetas, usarElGrupo } from './recetas.svelte'

/** Pregunta en pantalla: qué se va a hacer si la persona confirma. */
export type Pendiente =
  | { tipo: 'cambiar'; codigo: string; destino: GrupoDelLink; confirmacion: Confirmacion }
  | { tipo: 'salir'; confirmacion: Confirmacion }
  | { tipo: 'sacar'; persona: Persona; confirmacion: Confirmacion }

export const estado = $state({
  cargando: true,
  sesion: null as Sesion | null,
  grupo: null as Grupo | null,
  /** D30: el dispositivo sabe que la persona no tiene grupo (lo leyó o lo tenía guardado). */
  sabeSinGrupo: false,
  /** Con grupo, qué se ve: una pestaña o la pantalla del grupo (S1). */
  vista: 'calendario' as Pestana | 'grupo',
  /** La pestaña que se veía antes de abrir la pantalla del grupo; null si no había ninguna (S20). */
  pestanaAnterior: null as Pestana | null,
  pendiente: null as Pendiente | null,
  /** Aviso de entrada fallida (S4). */
  avisoDeEntrada: null as string | null,
  /** Aviso de acción fallida, o «Ya no estás en el grupo…» (S4, S27). */
  aviso: null as string | null,
  /** Mensaje de «link que no sirve» (S21). */
  mensaje: null as string | null,
  /** Mientras una acción está en curso se bloquean los botones. */
  ocupado: false,
  creando: false,
  errorDeNombre: null as string | null,
  linkCopiado: false,
})

/** Lo que el dispositivo sabe del grupo de la persona: sí, no, o nada (S15). */
function tieneGrupoSabido(): boolean | null {
  return estado.grupo !== null ? true : estado.sabeSinGrupo ? false : null
}

/** S13, S14: el aviso de arriba, solo para quien tiene sesión y grupo, o no tiene nada guardado, mientras no haya conexión. */
export function avisoSinConexion(): string | null {
  if (estado.cargando) return null
  return avisoDeArriba({ conSesion: estado.sesion !== null, tieneGrupo: tieneGrupoSabido(), conConexion: conConexion() })
}

export function pantalla(): Pantalla | 'solo-aviso' {
  // S15: con sesión y sin saber nada del grupo, sin conexión no hay qué mostrar más que el aviso.
  if (estado.sesion !== null && estado.grupo === null && !conConexion()) {
    return pantallaAlAbrirSinConexion({ conSesion: true, tieneGrupo: tieneGrupoSabido() })
  }
  const base = pantallaDe({ conSesion: estado.sesion !== null, tieneGrupo: estado.grupo !== null })
  if (base !== 'grupo') return base
  // Una pregunta en pantalla (como la de cambiar de grupo por un link) se contesta en la pantalla del grupo.
  return estado.vista === 'grupo' || estado.pendiente !== null ? 'grupo' : estado.vista
}

export function verElGrupo() {
  if (estado.vista !== 'grupo') estado.pestanaAnterior = estado.vista
  estado.vista = 'grupo'
}

/** S20: terminar de crear un grupo o de unirse deja la pantalla del grupo sin pestaña a la que volver más que el Calendario. */
function verElGrupoRecienEntrado() {
  estado.pestanaAnterior = null
  estado.vista = 'grupo'
}

/** S20: el atrás desde la pantalla del grupo vuelve a la pestaña que se veía antes, o al Calendario. */
export function volverDelGrupo() {
  estado.vista = estado.pestanaAnterior ?? 'calendario'
  estado.pestanaAnterior = null
}

export function verLasRecetas() {
  estado.vista = 'recetas'
}

export function verElCalendario() {
  estado.vista = 'calendario'
}

export function verLasCompras() {
  estado.vista = 'compras'
  abrirLasCompras()
}

/** La barra de navegación: abre la pestaña que se toca. */
export function verLaPestana(pestana: Pestana) {
  if (pestana === 'calendario') verElCalendario()
  else if (pestana === 'compras') verLasCompras()
  else verLasRecetas()
}

export function link(): string | null {
  return estado.grupo ? linkDeInvitacion(estado.grupo.codigo) : null
}

function limpiarAvisos() {
  estado.aviso = null
  estado.mensaje = null
}

let ultimaLectura = 0
/** Cambia cada vez que la sesión pasa a ser de otra persona o se cierra: lo que responde de la anterior no cuenta. */
let generacionDeSesion = 0
let lecturaEnCurso: Promise<void> = Promise.resolve()
/** La persona cuya sesión se está cargando ahora. */
let cargandoA: string | null = null

/** Lo que muestra la pantalla es lo que la base confirmó: se vuelve a leer. */
async function leerTodo(conAvisoDeSacado: boolean): Promise<void> {
  if (!estado.sesion) return
  const numero = ++ultimaLectura
  const lectura = leer(numero, conAvisoDeSacado)
  lecturaEnCurso = lectura.catch(() => {})
  await lectura
  await esperarLaLecturaMasNueva(numero)
}

/** Si llegó una lectura más nueva, se espera: quien llama decide con lo último, no con lo viejo. */
async function esperarLaLecturaMasNueva(numero: number): Promise<void> {
  while (numero !== ultimaLectura) {
    const pendiente = lecturaEnCurso
    await pendiente
    if (pendiente === lecturaEnCurso) break
  }
}

function aplicarGrupoLeido(grupo: Grupo | null) {
  const antes = estado.grupo
  const sesion = estado.sesion
  // S25: si la persona ya no está en el grupo de lo guardado (la sacaron, o pasó a otro desde otro dispositivo), lo
  // guardado se borra antes de mostrar otra cosa, con los tildes pendientes (S26).
  if (antes && sesion) {
    const dueno = { personaId: sesion.personaId, grupoId: antes.id }
    if (!loGuardadoSigue(dueno, { personaId: sesion.personaId, sesionSirve: true, grupoId: grupo?.id ?? null })) {
      void descartarLoGuardado({ paraTodasLasPestanas: false })
    }
  }
  estado.grupo = grupo
  estado.sabeSinGrupo = grupo === null
  usarElGrupo(grupo?.id ?? null)
  usarElGrupoDelCalendario(grupo?.id ?? null)
  usarElGrupoDeLasCompras(grupo?.id ?? null)
  if (grupo === null && estado.pendiente && estado.pendiente.tipo !== 'cambiar') estado.pendiente = null
  persistir()
  // S21: con el grupo confirmado, se mandan los tildes pendientes.
  if (sesion) void mandarLosPendientes()
}

/**
 * El grupo y los avisos de sacado se piden por separado, y una sacada puede caer entre los dos pedidos. Cuando no
 * coinciden se vuelve a leer lo que quedó viejo: si no, el aviso se descartaría sin haberse mostrado.
 */
async function leerGrupoYAvisos(): Promise<[Grupo | null, string[]]> {
  const teniaGrupo = estado.grupo !== null
  const [grupo, avisos] = await Promise.all([leerMiGrupo(), leerAvisosDeSacado()])
  if (grupo !== null && avisos.length > 0) return [await leerMiGrupo(), avisos]
  if (grupo === null && avisos.length === 0 && teniaGrupo) return [grupo, await leerAvisosDeSacado()]
  return [grupo, avisos]
}

async function leer(numero: number, conAvisoDeSacado: boolean): Promise<void> {
  const generacion = generacionDeSesion
  const [grupo, avisos] = await leerGrupoYAvisos().catch((error) => {
    marcarFalloDeLaRed(error)
    throw error
  })
  // Una respuesta de otra sesión no toca nada: ni el grupo, ni el aviso, ni los avisos de la persona nueva.
  if (generacion !== generacionDeSesion) return
  marcarLecturaOk()
  // Una respuesta vieja no pisa a una más nueva; el aviso de sacado se muestra igual.
  if (numero === ultimaLectura) aplicarGrupoLeido(grupo)
  if (avisos.length > 0) {
    if (conAvisoDeSacado && grupo === null) estado.aviso = avisoDeSacado(avisos[avisos.length - 1]!)
    await descartarAvisos()
  }
}

async function refrescar(conAvisoDeSacado: boolean): Promise<void> {
  // Sin conexión se queda lo que había; al volver (o al reintentar) se lee de nuevo.
  if (!estado.sesion || !puedeLeer()) return
  try {
    await leerTodo(conAvisoDeSacado)
  } catch (error) {
    // Una lectura que no llegó por la red deja a la app sin conexión; las demás lecturas irían a fallar igual.
    if (marcarFalloDeLaRed(error)) return
  }
  void releerLasRecetas()
  void releerElCalendario()
  void releerLasCompras()
}

let dejarDeEscuchar: (() => void) | null = null

function escuchar() {
  dejarDeEscuchar?.()
  const alVolver = () => void refrescar(true)
  const dejarGrupo = alCambiarElGrupo(alVolver, alVolver)
  const dejarApp = alVolverALaApp(alVolver)
  dejarDeEscuchar = () => {
    dejarGrupo()
    dejarApp()
  }
}

/** Resuelve la invitación pendiente con los datos de este momento (S16 a S22). */
async function resolverInvitacion(): Promise<void> {
  const codigo = invitacionPendiente()
  const sesion = estado.sesion
  if (codigo === null || !sesion) return
  try {
    const destino = await leerGrupoDelLink(codigo)
    const resultado = abrirLink({ personaId: sesion.personaId, grupoActual: estado.grupo, grupoDelLink: destino })
    switch (resultado.tipo) {
      case 'guardar-invitacion':
        return
      case 'ya-es-miembro':
        descartarInvitacion()
        return
      case 'link-no-sirve':
        descartarInvitacion()
        estado.mensaje = resultado.mensaje
        return
      case 'unirse':
        await unirseConLink(codigo, false)
        return
      case 'preguntar':
        estado.pendiente = { tipo: 'cambiar', codigo, destino: destino!, confirmacion: resultado.confirmacion }
        return
    }
  } catch {
    descartarInvitacion()
    estado.aviso = ACCION_FALLIDA
  }
}

async function unirseConLink(codigo: string, vioAviso: boolean): Promise<void> {
  const resultado = await usarLink(codigo, vioAviso)
  if (resultado === 'link-no-sirve') estado.mensaje = LINK_NO_SIRVE
  if (resultado !== 'preguntar') descartarInvitacion()
  await leerTodo(false)
  // S2: después de unirse se ve la pantalla del grupo.
  if (resultado === 'unido' || resultado === 'cambiado') verElGrupoRecienEntrado()
  if (resultado === 'preguntar') await resolverInvitacion()
}

/** Deja de escuchar y saca de la vista el grupo y la invitación pendiente de la sesión que se va. */
function olvidarLoDeLaSesion() {
  dejarDeEscuchar?.()
  dejarDeEscuchar = null
  olvidarLasRecetas()
  olvidarElCalendario()
  olvidarLasCompras()
  olvidarLoGuardadoEnMemoria()
  estado.grupo = null
  estado.sabeSinGrupo = false
  estado.vista = 'calendario'
  estado.pestanaAnterior = null
  estado.pendiente = null
}

/** S6: lo que había guardado se ve enseguida; las lecturas lo ponen al día sin avisar. */
function mostrarLoGuardado({ lo }: Almacen): void {
  estado.grupo = lo ? { ...lo.grupo, miembros: [...lo.grupo.miembros] } : null
  estado.sabeSinGrupo = lo === null
  estado.vista = 'calendario'
  usarElGrupo(lo?.grupo.id ?? null)
  usarElGrupoDelCalendario(lo?.grupo.id ?? null)
  usarElGrupoDeLasCompras(lo?.grupo.id ?? null)
  if (lo) {
    hidratar(lo)
    hidratarLasRecetas(lo.recetas)
  }
}

function empezarAEscuchar(): void {
  escuchar()
  escucharLasRecetas()
  escucharElCalendario()
  escucharLasCompras()
}

async function alEntrarOCambiarLaSesion(sesion: Sesion | null): Promise<void> {
  const mismaPersona = sesion?.personaId === estado.sesion?.personaId
  if (!mismaPersona || !sesion) generacionDeSesion++
  const generacion = generacionDeSesion
  const cambiaDePersona = sesion !== null && estado.sesion !== null && !mismaPersona
  estado.sesion = sesion
  if (cambiaDePersona) {
    // De una persona directo a otra: nada de lo de la anterior queda a la vista, ni guardado, mientras se lee.
    olvidarLoDeLaSesion()
    limpiarAvisos()
    estado.cargando = true
    await descartarLoGuardado({ paraTodasLasPestanas: true })
  }
  if (!sesion) {
    // S25, S29: sin sesión no queda nada de la persona guardado.
    olvidarLoDeLaSesion()
    estado.cargando = false
    await descartarLoGuardado({ paraTodasLasPestanas: false })
    return
  }
  if (mismaPersona && !estado.cargando) return
  // Si esta persona ya se está cargando (el aviso de Supabase llega mientras se arranca con la sesión guardada), no se repite.
  if (mismaPersona && cargandoA === sesion.personaId) return
  cargandoA = sesion.personaId
  let mostrando = false
  try {
    const guardado = await leerAlmacen()
    if (generacion !== generacionDeSesion) return
    if (guardado) {
      // Lo guardado de otra persona nunca se muestra: se borra antes de mostrar otra cosa (S25).
      if (loGuardadoSigue({ personaId: guardado.personaId, grupoId: guardado.lo?.grupo.id ?? '' }, { personaId: sesion.personaId, sesionSirve: true })) {
        mostrarLoGuardado(guardado)
        mostrando = true
      } else {
        await descartarLoGuardado({ paraTodasLasPestanas: true })
        if (generacion !== generacionDeSesion) return
      }
    }
    // S6: con algo guardado no hay «Cargando…».
    if (mostrando) estado.cargando = false
    // S19, D16: abrir un link sin conexión no cambia nada y no queda esperando a que vuelva. Quien no tiene grupo, o no se
    // sabe, conserva la invitación (S1): no hay pregunta de cambio que pueda aparecer sola.
    if (!puedeLeer()) {
      if (estado.grupo !== null) descartarInvitacion()
      empezarAEscuchar()
      return
    }
    const [grupo] = await Promise.all([leerMiGrupo(), leerAvisosDeSacado()])
    if (generacion !== generacionDeSesion) return
    marcarLecturaOk()
    const distinto = estado.grupo?.id !== grupo?.id
    aplicarGrupoLeido(grupo)
    // S1: quien tiene grupo, al abrir la app, ve la pestaña Calendario.
    if (distinto) estado.vista = 'calendario'
    // Quien no tenía la app abierta ve la pantalla sin aviso (S27): se descarta lo que se acumuló.
    await descartarAvisos()
    if (generacion !== generacionDeSesion) return
    empezarAEscuchar()
    await resolverInvitacion()
  } catch (error) {
    if (generacion !== generacionDeSesion) return
    // Sin red no es una falla: queda lo guardado, con el aviso de arriba, y se reintenta solo.
    if (!marcarFalloDeLaRed(error)) estado.aviso = ACCION_FALLIDA
    // Lo mismo si la señal falla con la app abierta: con grupo, el link no se usa solo al volver (S19).
    else if (estado.grupo !== null) descartarInvitacion()
    empezarAEscuchar()
  } finally {
    if (generacion === generacionDeSesion) {
      estado.cargando = false
      cargandoA = null
    }
  }
}

/** Otra pestaña de este navegador cerró sesión o entró otra persona: esta se pone al día con la sesión que quedó. */
function revisarLaSesionDelDispositivo(): void {
  const guardada = sesionGuardada()
  if (guardada?.personaId !== estado.sesion?.personaId) void alEntrarOCambiarLaSesion(guardada)
}

export async function iniciar(): Promise<void> {
  guardarInvitacionDeLaUrl()
  if (huboErrorDeEntradaEnLaUrl()) estado.avisoDeEntrada = ENTRADA_FALLIDA
  registrarLaFuente(() =>
    estado.sesion && (estado.grupo !== null || estado.sabeSinGrupo)
      ? { personaId: estado.sesion.personaId, grupo: estado.grupo, recetas: recetasEstado.recetas, recetasLeidas: recetasEstado.leidas }
      : null,
  )
  registrarLaSituacionDeLaSesion(() => ({ personaId: estado.sesion?.personaId ?? null, grupoId: estado.grupo?.id ?? null }))
  alReintentarLaLectura(() => refrescar(true))
  alCambiarLaSesion((sesion) => void alEntrarOCambiarLaSesion(sesion))
  alCambiarDesdeOtraPestana(revisarLaSesionDelDispositivo, () => void recargarLosPendientes())
  // S6: con una sesión guardada en el dispositivo se arranca ya, sin esperar a Supabase (que sin red tarda en renovarla).
  await alEntrarOCambiarLaSesion(sesionGuardada() ?? (await sesionActual()))
}

async function conAccion(accion: () => Promise<void>): Promise<void> {
  if (estado.ocupado) return
  estado.ocupado = true
  limpiarAvisos()
  try {
    await accion()
  } catch {
    estado.pendiente = null
    estado.aviso = ACCION_FALLIDA
  } finally {
    estado.ocupado = false
  }
}

export async function entrarConGoogle(): Promise<void> {
  estado.avisoDeEntrada = null
  if (!(await entrarConGoogleAdapter())) estado.avisoDeEntrada = ENTRADA_FALLIDA
}

/** Solo modo qa. */
export async function entrarConClave(email: string, clave: string): Promise<void> {
  estado.avisoDeEntrada = null
  if (!(await entrarConLaClave(email, clave))) estado.avisoDeEntrada = ENTRADA_FALLIDA
}

export async function cerrarSesion(): Promise<void> {
  await conAccion(async () => {
    if (!(await cerrarLaSesion())) throw new Error('no se pudo cerrar la sesión')
    generacionDeSesion++
    estado.sesion = null
    olvidarLoDeLaSesion()
    // S18: también sin conexión; lo guardado de la persona y su grupo se borra, con sus tildes pendientes.
    await descartarLoGuardado({ paraTodasLasPestanas: true })
  })
}

export async function crearGrupo(escrito: string): Promise<void> {
  const validado = validarNombreDeGrupo(escrito)
  if (!validado.ok) {
    estado.errorDeNombre = validado.error
    return
  }
  estado.errorDeNombre = null
  await conAccion(async () => {
    await crearElGrupo(validado.nombre)
    estado.creando = false
    await leerTodo(false)
    // S2: después de crear un grupo se ve la pantalla del grupo.
    verElGrupoRecienEntrado()
  })
}

export function empezarACrear() {
  estado.creando = true
  estado.errorDeNombre = null
  limpiarAvisos()
}

export function cancelarCrear() {
  estado.creando = false
  estado.errorDeNombre = null
}

export async function nuevoLink(): Promise<void> {
  await conAccion(async () => {
    await generarLinkNuevo()
    await leerTodo(false)
  })
}

export async function copiarLink(): Promise<void> {
  const texto = link()
  if (texto === null) return
  if (await copiarAlPortapapeles(texto)) {
    estado.linkCopiado = true
    setTimeout(() => (estado.linkCopiado = false), 2000)
  }
}

export function pedirSalir() {
  if (!estado.grupo || !estado.sesion) return
  limpiarAvisos()
  estado.pendiente = { tipo: 'salir', confirmacion: preguntarSalida(estado.grupo, estado.sesion.personaId) }
}

export function pedirSacar(persona: Persona) {
  limpiarAvisos()
  estado.pendiente = { tipo: 'sacar', persona, confirmacion: preguntarSacar(persona) }
}

export function cancelar() {
  const pendiente = estado.pendiente
  estado.pendiente = null
  if (pendiente?.tipo === 'cambiar') descartarInvitacion()
}

/** Confirmar siempre decide con los datos de este momento y con lo que la persona vio (S20, S31). */
export async function confirmar(): Promise<void> {
  const pendiente = estado.pendiente
  const sesion = estado.sesion
  if (!pendiente || !sesion) return
  await conAccion(async () => {
    const vioAviso = pendiente.confirmacion.avisoDeBorrado !== null
    if (pendiente.tipo === 'sacar') {
      estado.pendiente = null
      await sacarMiembro(pendiente.persona.id)
      await leerTodo(false)
      return
    }
    await leerTodo(false)
    if (pendiente.tipo === 'salir') {
      if (!estado.grupo) {
        estado.pendiente = null
        return
      }
      const resultado = confirmarSalida(estado.grupo, sesion.personaId, vioAviso)
      if (resultado.tipo === 'preguntar') {
        estado.pendiente = { tipo: 'salir', confirmacion: resultado.confirmacion }
        return
      }
      const enBase = await salirDelGrupo(vioAviso)
      estado.pendiente = null
      await leerTodo(false)
      // Quedó sola mientras tanto y no vio el aviso: no se cambió nada, se le muestra.
      if (enBase === 'preguntar' && estado.grupo) {
        estado.pendiente = { tipo: 'salir', confirmacion: preguntarSalida(estado.grupo, sesion.personaId) }
      }
      return
    }
    let destino: GrupoDelLink | null
    try {
      destino = await leerGrupoDelLink(pendiente.codigo)
    } catch (error) {
      descartarInvitacion()
      throw error
    }
    const resultado = confirmarCambio({
      personaId: sesion.personaId,
      grupoActual: estado.grupo,
      grupoDelLink: destino,
      vioAvisoDeBorrado: vioAviso,
    })
    switch (resultado.tipo) {
      case 'preguntar':
        estado.pendiente = { tipo: 'cambiar', codigo: pendiente.codigo, destino: destino!, confirmacion: resultado.confirmacion }
        return
      case 'link-no-sirve':
        estado.pendiente = null
        descartarInvitacion()
        estado.mensaje = resultado.mensaje
        return
      case 'ya-es-miembro':
        estado.pendiente = null
        descartarInvitacion()
        return
      case 'unirse':
      case 'cambiar':
        estado.pendiente = null
        try {
          await unirseConLink(pendiente.codigo, vioAviso)
        } catch (error) {
          descartarInvitacion()
          throw error
        }
        return
      case 'guardar-invitacion':
        return
    }
  })
}
