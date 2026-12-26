/**
 * El atrás del navegador. La app nunca cambia la dirección y nunca lleva una pila de pantallas: mientras tiene algo
 * que deshacer con el atrás, pone UNA entrada extra («centinela») sobre la de base. Cuando la persona toca atrás se
 * pregunta a la app qué hacer y, si todavía queda algo que deshacer, se repone la entrada. Cuando ya no hace falta
 * (se volvió a la base con un botón), la entrada sobra y se consume con un atrás propio, para que un solo atrás salga.
 */
const MARCA = 'menuEntradaExtra'

interface Pedidos {
  /** La app tiene algo que deshacer con el atrás: hace falta la entrada extra. */
  hacenFaltaLaEntrada: () => boolean
  /** La persona tocó atrás y volvió a la base: la app hace lo que corresponde. */
  alAtras: () => void
}

let pedidos: Pedidos | null = null
let hayEntradaExtra = false
/** Se llamó a history.back() para consumir la entrada extra y todavía no llegó su popstate. */
let consumiendo = false

const enLaEntradaExtra = (estado: unknown): boolean => typeof estado === 'object' && estado !== null && MARCA in estado

function sincronizar(): void {
  if (!pedidos || consumiendo) return
  const hacenFalta = pedidos.hacenFaltaLaEntrada()
  if (hacenFalta && !hayEntradaExtra) {
    // Mismo URL: la dirección no cambia. Se agrega como respuesta a un toque (Chromium saltea las que no).
    history.pushState({ [MARCA]: true }, '')
    hayEntradaExtra = true
  } else if (!hacenFalta && hayEntradaExtra) {
    consumiendo = true
    history.back()
  }
}

function alPopState(evento: PopStateEvent): void {
  if (!pedidos) return
  const enLaExtra = enLaEntradaExtra(evento.state)
  if (consumiendo) {
    consumiendo = false
    hayEntradaExtra = enLaExtra
  } else if (enLaExtra) {
    // Un «adelante» a la entrada extra.
    hayEntradaExtra = true
  } else {
    const veniaDeLaExtra = hayEntradaExtra
    hayEntradaExtra = false
    if (veniaDeLaExtra) pedidos.alAtras()
  }
  sincronizar()
}

/** Empieza a escuchar el atrás. Devuelve cómo dejar de hacerlo. */
export function escucharElAtras(nuevos: Pedidos): () => void {
  pedidos = nuevos
  // Al volver con el atrás, la altura la repone la app (una sola solución para todas las pantallas), no el navegador.
  history.scrollRestoration = 'manual'
  // Una recarga sobre la entrada extra deja la página en ella con la app en su base: sobra, y se consume igual que cualquiera,
  // así el primer atrás sale de la app como en cualquier recarga (S26).
  hayEntradaExtra = enLaEntradaExtra(history.state)
  addEventListener('popstate', alPopState)
  return () => {
    removeEventListener('popstate', alPopState)
    pedidos = null
    hayEntradaExtra = false
    consumiendo = false
  }
}

/** Pone o saca la entrada extra según lo que pida la app. Se llama cada vez que cambia lo que se ve. */
export function sincronizarElHistorial(): void {
  sincronizar()
}
