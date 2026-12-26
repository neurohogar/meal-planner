/**
 * El atrás del navegador. La app nunca cambia la dirección y nunca lleva una pila de pantallas: mientras tiene algo
 * que deshacer con el atrás, mantiene una RESERVA de entradas numeradas sobre la de base (posición 0), así cada atrás
 * de la persona cae en una entrada de la app y se le pregunta a la app qué hacer.
 *
 * Chromium saltea con el botón atrás las entradas que un documento agrega sin un toque de la persona, y después de un
 * atrás la activación anterior ya no vale: por eso la reserva se completa solo en el primer toque (click, pointerup o
 * keydown) posterior al último atrás de la persona o a la última salida propia, y no en la respuesta al atrás.
 * Excepción: si un atrás de la persona la deja en la base (posición 0) y todavía hay algo que deshacer, la reserva se
 * completa sin esperar un toque, porque cada atrás baja una posición y sin ella el siguiente atrás sale de la app (y con un
 * formulario con cambios pierde lo escrito). En Chromium esas entradas pueden quedar salteables hasta el próximo toque, así que
 * no está garantizado que protejan; nunca es peor que no tenerlas. Con posición > 0, o al arrancar, sin un toque no se agrega nada.
 * Cuando ya no hay nada que deshacer, las entradas que sobran se consumen de una vez con history.go(-n), que no pasa por
 * el salteo, así desde el Calendario un solo atrás sale de la app.
 */
const MARCA = 'menuEntradaExtra'
export const RESERVA = 5

interface Pedidos {
  /** La app tiene algo que deshacer con el atrás: hace falta la reserva. */
  hayAlgoQueDeshacer: () => boolean
  /** La persona tocó atrás: la app hace lo que corresponde, una vez. */
  alAtras: () => void
}

let pedidos: Pedidos | null = null
/** Posición en la reserva: 0 es la entrada de base. */
let posicion = 0
/** Se llamó a history.go() propio para consumir la reserva y todavía no llegó su popstate. */
let consumiendo = false
/** Hubo un toque de la persona después del último atrás suyo o del último history.go() propio. */
let hayToque = false
let hacenFalta = false
/** El atrás de la persona que se está atendiendo la dejó en la base. */
let llegoALaBase = false

function posicionDe(estado: unknown): number {
  if (typeof estado !== 'object' || estado === null || !(MARCA in estado)) return 0
  const n = (estado as Record<string, unknown>)[MARCA]
  return typeof n === 'number' && n > 0 ? n : 0
}

function sincronizar(sinToque = false): void {
  if (!pedidos || consumiendo) return
  if (hacenFalta) {
    // Solo con un toque (la entrada creada sin él queda para que el atrás la saltee); misma dirección.
    if (!hayToque && !sinToque) return
    while (posicion < RESERVA) history.pushState({ [MARCA]: ++posicion }, '')
  } else if (posicion > 0) {
    consumiendo = true
    hayToque = false
    history.go(-posicion)
  }
}

function alPopState(evento: PopStateEvent): void {
  if (!pedidos) return
  const nueva = posicionDe(evento.state)
  if (consumiendo) {
    // El go() propio: lo que haya tocado la persona mientras tanto cuenta.
    consumiendo = false
    posicion = nueva
  } else if (nueva < posicion) {
    posicion = nueva
    hayToque = false
    pedidos.alAtras()
    llegoALaBase = nueva === 0
  } else {
    posicion = nueva
  }
  hacenFalta = pedidos.hayAlgoQueDeshacer()
  // En la base, si todavía hay algo que deshacer, se completa la reserva aunque no haya habido un toque: el próximo atrás
  // saldría de la app (y con un formulario con cambios, perdería lo escrito). Solo como respuesta a un atrás de la persona.
  const sinToque = llegoALaBase
  llegoALaBase = false
  sincronizar(sinToque)
}

const alTocar = () => {
  hayToque = true
  // Aunque el toque no cambie la pantalla: es la ocasión de completar la reserva.
  sincronizar()
}
const TOQUES = ['click', 'pointerup', 'keydown'] as const

/** Empieza a escuchar el atrás. Devuelve cómo dejar de hacerlo. */
export function escucharElAtras(nuevos: Pedidos): () => void {
  pedidos = nuevos
  // Al volver con el atrás, la altura la repone la app (una sola solución para todas las pantallas), no el navegador.
  history.scrollRestoration = 'manual'
  // Una recarga con la reserva puesta deja la página en una de sus entradas, con la app en su base: si no hay nada que
  // deshacer, se consume, así el primer atrás sale de la app como en cualquier recarga (S26).
  posicion = posicionDe(history.state)
  consumiendo = false
  hayToque = false
  hacenFalta = nuevos.hayAlgoQueDeshacer()
  addEventListener('popstate', alPopState)
  for (const toque of TOQUES) addEventListener(toque, alTocar, true)
  sincronizar()
  return () => {
    removeEventListener('popstate', alPopState)
    for (const toque of TOQUES) removeEventListener(toque, alTocar, true)
    pedidos = null
    posicion = 0
    consumiendo = false
    hayToque = false
    hacenFalta = false
  }
}

/** Se llama cada vez que cambia lo que se ve, con lo que dice la app: completa o consume la reserva. */
export function sincronizarElHistorial(hacenFaltaAhora: boolean): void {
  hacenFalta = hacenFaltaAhora
  sincronizar()
}
