import { leerLosDias, type DiasLeidos } from '../adapters/calendario'
import {
  alCambiarLaLista,
  borrarTilde,
  borrarTildesViejos,
  guardarTilde,
  leerTildes,
} from '../adapters/compras'
import { leerRecetas } from '../adapters/recetas'
import { hoy } from '../adapters/reloj'
import {
  itemsDelRango,
  lineasDeLaLista,
  mensajeDeLaLista,
  tildeDe,
  tildesQueQuedan,
  type ItemDeCompras,
  type LineaDeCompras,
  type TildeDeCompras,
} from '../core/compras'
import { fechaDeISO, fechaISO, type Fecha } from '../core/mes'
import { RANGO_AL_ABRIR, elegirFechas, rangoDe, type OpcionDeRango, type Rango } from '../core/rango'
import { ACCION_FALLIDA } from '../core/textos'
import { alCambiarLoQueAlimentaLaLista } from './cambios-de-la-lista'
import { recetasEstado } from './recetas.svelte'

export const comprasEstado = $state({
  /** El rango elegido; se recuerda mientras la app sigue abierta y al abrirla vuelve a «Esta semana» (S11). */
  opcion: RANGO_AL_ABRIR as OpcionDeRango,
  /** «Hoy» según el dispositivo, leído al abrir la pestaña. */
  hoy: hoy() as Fecha,
  /** Las fechas escritas en «Elegir fechas», «AAAA-MM-DD»; vacías hasta que se eligen. */
  inicio: '',
  fin: '',
  /** Los días del rango leído, como los confirmó la base, y de qué rango son. */
  dias: {} as DiasLeidos,
  diasDe: null as string | null,
  /** Los tildes de todos los rangos del grupo. */
  tildes: [] as TildeDeCompras[],
  tildesLeidos: false,
  aviso: null as string | null,
})

export type RangoElegido =
  | { tipo: 'rango'; rango: Rango }
  /** Faltan fechas: no hay lista ni aviso. */
  | { tipo: 'incompleto' }
  | { tipo: 'error'; error: string }

export function rangoElegido(): RangoElegido {
  const e = comprasEstado
  if (e.opcion !== 'elegir-fechas') return { tipo: 'rango', rango: rangoDe(e.opcion, e.hoy) }
  if (e.inicio === '' || e.fin === '') return { tipo: 'incompleto' }
  const elegidas = elegirFechas(fechaDeISO(e.inicio), fechaDeISO(e.fin))
  return elegidas.ok ? { tipo: 'rango', rango: elegidas.rango } : { tipo: 'error', error: elegidas.error }
}

const claveDe = ({ inicio, fin }: Rango): string => `${fechaISO(inicio)}|${fechaISO(fin)}`

/** La lista del rango elegido, con los datos actuales del grupo; null mientras no se leyó todo o si no hay rango. */
export function listaDeCompras(): { rango: Rango; lineas: LineaDeCompras[]; mensaje: string | null } | null {
  const elegido = rangoElegido()
  const e = comprasEstado
  if (elegido.tipo !== 'rango' || e.diasDe !== claveDe(elegido.rango) || !e.tildesLeidos || !recetasEstado.leidas) return null
  const items = itemsDelRango(elegido.rango, Object.entries(e.dias), recetasEstado.recetas)
  return { rango: elegido.rango, lineas: lineasDeLaLista(items, elegido.rango, e.tildes), mensaje: mensajeDeLaLista(items) }
}

let grupoActual: string | null = null
/** Cambia cuando se cambia de grupo o se cierra la sesión: lo que responde de antes no cuenta. */
let generacion = 0
let ultimaLectura = 0

async function leer(): Promise<void> {
  const numero = ++ultimaLectura
  const de = generacion
  const elegido = rangoElegido()
  const [tildes, dias] = await Promise.all([
    leerTildes(),
    elegido.tipo === 'rango'
      ? leerLosDias(fechaISO(elegido.rango.inicio), fechaISO(elegido.rango.fin))
      : Promise.resolve(null),
  ])
  // Una respuesta de otro grupo o más vieja que la última no cuenta.
  if (de !== generacion || numero !== ultimaLectura) return
  comprasEstado.tildes = tildes
  comprasEstado.tildesLeidos = true
  if (elegido.tipo === 'rango' && dias) {
    comprasEstado.dias = dias
    comprasEstado.diasDe = claveDe(elegido.rango)
  }
}

/** Al abrir la pestaña, volver a la app, recuperar la conexión o cambiar algo otro miembro: sin conexión se queda lo que había. */
export async function releerLasCompras(): Promise<void> {
  if (grupoActual === null) return
  try {
    await leer()
  } catch {
    // Al volver la conexión se lee de nuevo.
  }
}

function reiniciar() {
  generacion++
  const e = comprasEstado
  e.opcion = RANGO_AL_ABRIR
  e.hoy = hoy()
  e.inicio = ''
  e.fin = ''
  e.dias = {}
  e.diasDe = null
  e.tildes = []
  e.tildesLeidos = false
  e.aviso = null
}

/** Las compras son las del grupo que se ve: si cambia, lo del anterior sale de la pantalla y se lee lo nuevo. */
export function usarElGrupoDeLasCompras(grupoId: string | null): void {
  if (grupoId === grupoActual) return
  grupoActual = grupoId
  reiniciar()
  if (grupoId !== null) void releerLasCompras()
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
  if (opcion === 'elegir-fechas' && e.opcion !== 'elegir-fechas' && e.inicio === '' && e.fin === '') {
    // «Elegir fechas» arranca con el rango que se estaba viendo.
    const actual = rangoElegido()
    if (actual.tipo === 'rango') {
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

/** S26: se guarda al tocar; lo que se ve es lo que la base confirmó. Si falla, se avisa y no cambia nada. */
export async function cambiarElTilde(rango: Rango, item: ItemDeCompras, tildar: boolean): Promise<void> {
  const de = generacion
  comprasEstado.aviso = null
  try {
    if (tildar) await guardarTilde(tildeDe(rango, item))
    else await borrarTilde(tildeDe(rango, item))
  } catch {
    if (de === generacion) comprasEstado.aviso = ACCION_FALLIDA
    await releerLasCompras()
    return
  }
  await releerLasCompras()
}

/**
 * S27, `tildes 10`: después de un cambio confirmado en los días o las recetas, se borran los tildes de todo el grupo cuyo
 * ítem ahora se ve con otra cantidad, aunque nadie tenga Compras abierta. Lo decide `tildesQueQuedan` del core; la base
 * solo borra los tildes que siguen guardados tal como se leyeron.
 */
export async function revisarLosTildes(): Promise<void> {
  if (grupoActual === null) return
  const de = generacion
  try {
    const tildes = await leerTildes()
    if (tildes.length > 0) {
      const desde = tildes.reduce((a, t) => (t.inicio < a ? t.inicio : a), tildes[0]!.inicio)
      const hasta = tildes.reduce((a, t) => (t.fin > a ? t.fin : a), tildes[0]!.fin)
      const [dias, recetas] = await Promise.all([leerLosDias(desde, hasta), leerRecetas()])
      const entradas = Object.entries(dias)
      let quedan = tildes
      const rangos = new Map(tildes.map((t) => [`${t.inicio}|${t.fin}`, { inicio: fechaDeISO(t.inicio), fin: fechaDeISO(t.fin) }]))
      for (const rango of rangos.values()) {
        quedan = tildesQueQuedan(quedan, rango, itemsDelRango(rango, entradas, recetas))
      }
      const sobran = tildes.filter((t) => !quedan.includes(t))
      if (de !== generacion) return
      await borrarTildesViejos(sobran)
    }
  } catch {
    // El cambio ya se hizo: si esto falla, el tilde viejo no se ve tildado mientras la cantidad sea otra.
  }
  await releerLasCompras()
}

alCambiarLoQueAlimentaLaLista(() => void revisarLosTildes())

