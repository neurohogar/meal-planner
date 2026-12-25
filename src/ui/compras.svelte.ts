import { leerLosDias } from '../adapters/calendario'
import {
  alCambiarLaLista,
  borrarTilde,
  borrarTildesViejos,
  guardarTilde,
  leerTildes,
} from '../adapters/compras'
import { ErrorDeRed } from '../adapters/errores'
import { leerRecetas } from '../adapters/recetas'
import { hoy } from '../adapters/reloj'
import {
  hayComidaElegida,
  itemsDelRango,
  lineasDeLaLista,
  mensajeDeLaLista,
  periodoDeLosTildes,
  type ItemDeCompras,
  tildesQueQuedanEnTodosLosRangos,
  type LineaDeCompras,
  type TildeDeCompras,
} from '../core/compras'
import { fechaDeISO, fechaISO, type Fecha } from '../core/mes'
import { RANGO_AL_ABRIR, elegirFechas, rangoDe, type FechasElegidas, type OpcionDeRango, type Rango } from '../core/rango'
import {
  estaGuardadoElRango,
  rangoParaMostrar,
  siFallaElEnvio,
  tildesConPendientes,
  sePuedenMandarLosPendientes,
  type TildePendiente,
} from '../core/sin-conexion'
import { ACCION_FALLIDA } from '../core/textos'
import { alCambiarLoQueAlimentaLaLista } from './cambios-de-la-lista'
import { conConexion, marcarFalloDeLaRed, marcarLecturaOk, puedeLeer } from './conexion.svelte'
import {
  anotarElTilde,
  guardado,
  guardarLosDiasRecibidos,
  guardarLosTildesRecibidos,
  pendientesGuardados,
  quitarLosPendientes,
} from './guardado.svelte'
import { recetasEstado } from './recetas.svelte'

export const comprasEstado = $state({
  /** El rango elegido; se recuerda mientras la app sigue abierta y al abrirla vuelve a «Esta semana» (S11). */
  opcion: RANGO_AL_ABRIR as OpcionDeRango,
  /** «Hoy» según el dispositivo, leído al abrir la pestaña. */
  hoy: hoy() as Fecha,
  /** Las fechas escritas en «Elegir fechas», «AAAA-MM-DD»; vacías hasta que se eligen. */
  inicio: '',
  fin: '',
  aviso: null as string | null,
})

export type RangoElegido =
  | { tipo: 'rango'; rango: Rango }
  /** S10: sin conexión, un rango con algún día sin guardar no muestra la lista. */
  | { tipo: 'sin-guardar'; rango: Rango; error: string }
  /** Faltan fechas: no hay lista ni aviso. */
  | { tipo: 'incompleto' }
  | { tipo: 'error'; error: string }

export function rangoElegido(): RangoElegido {
  const e = comprasEstado
  let elegidas: FechasElegidas
  if (e.opcion !== 'elegir-fechas') elegidas = { ok: true, rango: rangoDe(e.opcion, e.hoy) }
  else if (e.inicio === '' || e.fin === '') return { tipo: 'incompleto' }
  else elegidas = elegirFechas(fechaDeISO(e.inicio), fechaDeISO(e.fin))
  const mostrar = rangoParaMostrar(elegidas, guardado.dias, conConexion())
  if (mostrar.ok) return { tipo: 'rango', rango: mostrar.rango }
  // Un rango al revés da su propio error; uno bien armado que no está guardado, el de sin conexión.
  return elegidas.ok ? { tipo: 'sin-guardar', rango: elegidas.rango, error: mostrar.error } : { tipo: 'error', error: mostrar.error }
}

/** Los tildes que se ven: los del grupo con los pendientes de esta persona encima (S20). */
export function tildesQueSeVen(): TildeDeCompras[] {
  return tildesConPendientes(guardado.tildes, guardado.pendientes)
}

/** La lista del rango elegido, con lo guardado del grupo; null mientras no se leyó todo o si no hay rango. */
export function listaDeCompras(): { rango: Rango; lineas: LineaDeCompras[]; mensaje: string | null } | null {
  const elegido = rangoElegido()
  // S6: con los días guardados la lista se ve enseguida, también con conexión.
  if (elegido.tipo !== 'rango' || !estaGuardadoElRango(elegido.rango, guardado.dias) || !recetasEstado.leidas) return null
  const { rango } = elegido
  const dias = Object.entries(guardado.dias)
  const items = itemsDelRango(rango, dias, recetasEstado.recetas)
  const mensaje = mensajeDeLaLista(items, hayComidaElegida(rango, dias, recetasEstado.recetas))
  return { rango, lineas: lineasDeLaLista(items, rango, tildesQueSeVen()), mensaje }
}

let grupoActual: string | null = null
/** Cambia cuando se cambia de grupo o se cierra la sesión: lo que responde de antes no cuenta. */
let generacion = 0
let ultimaLectura = 0

/** S4: los tildes del grupo y los días del rango elegido (los del periodo de siempre los lee el calendario). */
async function leer(): Promise<void> {
  const numero = ++ultimaLectura
  const de = generacion
  const elegido = rangoElegido()
  const rango = elegido.tipo === 'rango' || elegido.tipo === 'sin-guardar' ? elegido.rango : null
  const [tildes, dias] = await Promise.all([
    leerTildes(),
    rango ? leerLosDias(fechaISO(rango.inicio), fechaISO(rango.fin)) : null,
  ])
  // Una respuesta de otro grupo o más vieja que la última no cuenta.
  if (de !== generacion || numero !== ultimaLectura) return
  guardarLosTildesRecibidos(tildes)
  if (rango) guardarLosDiasRecibidos(rango, dias!)
  marcarLecturaOk()
}

/** Al abrir la pestaña, volver a la app, recuperar la conexión o cambiar algo otro miembro: sin conexión se queda lo que había. */
export async function releerLasCompras(): Promise<void> {
  if (grupoActual === null || !puedeLeer()) return
  try {
    await leer()
  } catch (error) {
    // Al volver la conexión se lee de nuevo.
    marcarFalloDeLaRed(error)
  }
}

function reiniciar() {
  generacion++
  const e = comprasEstado
  e.opcion = RANGO_AL_ABRIR
  e.hoy = hoy()
  e.inicio = ''
  e.fin = ''
  e.aviso = null
}

/** Las compras son las del grupo que se ve: si cambia, lo del anterior sale de la pantalla y se lee lo nuevo. */
export function usarElGrupoDeLasCompras(grupoId: string | null): void {
  if (grupoId === grupoActual) return
  grupoActual = grupoId
  reiniciar()
  void releerLasCompras()
}

let dejarDeEscuchar: (() => void) | null = null

export function escucharLasCompras(): void {
  dejarDeEscuchar?.()
  const alVolver = () => void releerLasCompras()
  dejarDeEscuchar = alCambiarLaLista(alVolver, alVolver)
}

/** Al irse la sesión: deja de escuchar y saca de la vista todo lo leído. */
export function olvidarLasCompras(): void {
  dejarDeEscuchar?.()
  dejarDeEscuchar = null
  grupoActual = null
  reiniciar()
}

/** Al tocar la pestaña: «hoy» se lee de nuevo, el rango elegido se mantiene. */
export function abrirLasCompras(): void {
  comprasEstado.hoy = hoy()
  comprasEstado.aviso = null
  void releerLasCompras()
}

export function elegirElRango(opcion: OpcionDeRango): void {
  const e = comprasEstado
  if (opcion === 'elegir-fechas' && e.inicio === '' && e.fin === '') {
    // «Elegir fechas» arranca con el rango que se estaba viendo.
    const actual = rangoElegido()
    if (actual.tipo === 'rango' || actual.tipo === 'sin-guardar') {
      e.inicio = fechaISO(actual.rango.inicio)
      e.fin = fechaISO(actual.rango.fin)
    }
  }
  e.opcion = opcion
  e.aviso = null
  void releerLasCompras()
}

export function escribirLaFecha(cual: 'inicio' | 'fin', texto: string): void {
  comprasEstado[cual] = texto
  comprasEstado.aviso = null
  void releerLasCompras()
}

// ── Tildes pendientes ───────────────────────────────────────────────────────

let mandando = false
let volverAMandar = false

/** Una sola pestaña manda a la vez: si no, dos podrían mandar lo mismo y dejar el estado de una de ellas. */
async function conElCerrojo(trabajo: () => Promise<void>): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.locks) await navigator.locks.request('menu-mandar-tildes', trabajo)
  else await trabajo()
}

/**
 * S21 a S26: manda los tildes pendientes, de a uno y en el orden en que se hicieron, de lo que quedó guardado en el
 * dispositivo (de todas las pestañas). Antes de cada uno se mira la persona y el grupo de ahora: si ya no son los de los
 * pendientes, se descartan sin aviso. Uno que no llega (sin red o sin sesión que valga) no avisa y queda pendiente, y
 * los demás esperan; uno rechazado se descarta con el aviso y los demás se siguen mandando.
 */
export async function mandarLosPendientes(): Promise<void> {
  if (!puedeLeer()) return
  if (mandando) {
    volverAMandar = true
    return
  }
  mandando = true
  try {
    await conElCerrojo(async () => {
      let mandados = 0
      for (;;) {
        const { personaId, grupoId } = situacionDeLaSesion()
        if (personaId === null) break
        const guardados = await pendientesGuardados()
        if (!guardados?.pendientes.length) break
        const dueno = { personaId: guardados.personaId, grupoId: guardados.grupoId }
        if (!sePuedenMandarLosPendientes(dueno, { personaId, sesionSirve: true, grupoId })) {
          // S26: nunca se mandan a otro grupo ni con otra cuenta.
          await quitarLosPendientes(guardados.pendientes)
          break
        }
        const [siguiente] = guardados.pendientes
        if (!siguiente) break
        const de = generacion
        try {
          await mandarUno(siguiente, dueno.grupoId)
        } catch (error) {
          if (error instanceof ErrorDeRed) {
            // S23: no llegó; queda pendiente y se manda cuando vuelva (la lectura que reintenta lo detecta).
            marcarFalloDeLaRed(error)
            break
          }
          // Solo se descarta el que se mandó y fue rechazado; los demás se siguen mandando.
          const { pendientes, aviso } = siFallaElEnvio('rechazado', [siguiente])
          if (pendientes.length === 0) await quitarLosPendientes([siguiente])
          if (de === generacion) comprasEstado.aviso = aviso
          continue
        }
        // El tilde ya está en el grupo: se ve como tal antes de dejar de ser pendiente, sin parpadear.
        ultimaLectura++
        guardado.tildes = tildesConPendientes(guardado.tildes, [siguiente])
        await quitarLosPendientes([siguiente])
        mandados++
      }
      if (mandados > 0) await revisarLosTildes()
    })
  } catch {
    // Si el cerrojo o un envío falla de otra forma, los pendientes siguen guardados y se mandan la próxima vez.
  } finally {
    mandando = false
    if (volverAMandar) {
      volverAMandar = false
      // Con la situación de ese momento, que `mandarLosPendientes` vuelve a leer.
      void mandarLosPendientes()
    }
  }
}

function mandarUno(pendiente: TildePendiente, grupoId: string): Promise<void> {
  const { accion, ...tilde } = pendiente
  return accion === 'tildar' ? guardarTilde(tilde, grupoId) : borrarTilde(tilde, grupoId)
}

/** La persona y el grupo de la sesión de ahora: `estado` los registra y `mandarLosPendientes` los lee cada vez. */
let situacionDeLaSesion: () => { personaId: string | null; grupoId: string | null } = () => ({ personaId: null, grupoId: null })
export function registrarLaSituacionDeLaSesion(situacion: typeof situacionDeLaSesion): void {
  situacionDeLaSesion = situacion
}

/** S20: se ve enseguida y queda guardado en el dispositivo; después se manda, ahora o cuando vuelva la conexión. */
export async function cambiarElTilde(rango: Rango, item: ItemDeCompras, tildar: boolean): Promise<void> {
  comprasEstado.aviso = null
  await anotarElTilde(tildar ? 'tildar' : 'destildar', rango, item)
  await mandarLosPendientes()
  await releerLasCompras()
}

/**
 * S27, `tildes 10`: después de un cambio confirmado en los días o las recetas, se borran los tildes de todo el grupo cuyo
 * ítem ahora se ve con otra cantidad, aunque nadie tenga Compras abierta. Lo decide `tildesQueQuedan` del core; la base
 * solo borra los tildes que siguen guardados tal como se leyeron.
 */
export async function revisarLosTildes(): Promise<void> {
  if (grupoActual === null || !puedeLeer()) return
  const de = generacion
  try {
    const tildes = await leerTildes()
    const periodo = periodoDeLosTildes(tildes)
    if (periodo) {
      const [dias, recetas] = await Promise.all([leerLosDias(fechaISO(periodo.inicio), fechaISO(periodo.fin)), leerRecetas()])
      const quedan = tildesQueQuedanEnTodosLosRangos(tildes, Object.entries(dias), recetas)
      const sobran = tildes.filter((t) => !quedan.includes(t))
      if (de !== generacion) return
      await borrarTildesViejos(sobran)
    }
  } catch (error) {
    // El cambio ya se hizo: si esto falla, el tilde viejo no se ve tildado mientras la cantidad sea otra.
    marcarFalloDeLaRed(error)
  }
  await releerLasCompras()
}

alCambiarLoQueAlimentaLaLista(() => void revisarLosTildes())
