import { ErrorDeRed } from '../adapters/errores'
import { estaPrendido, estaSinConexion, type Control } from '../core/sin-conexion'

/** S1: lo que dice el dispositivo y si una lectura falló por la red. Lento no cuenta: no hay plazos. */
export const conexionEstado = $state({
  dispositivoSinConexion: typeof navigator !== 'undefined' && navigator.onLine === false,
  lecturaFallidaPorLaRed: false,
})

export function conConexion(): boolean {
  return !estaSinConexion(conexionEstado)
}

/** S16: si el control está prendido según `core`. */
export function prendido(control: Control): boolean {
  return estaPrendido(control, conConexion())
}

/** Con el dispositivo sin conexión no se piden datos: se sabe de antemano que no van a llegar. */
export function puedeLeer(): boolean {
  return !conexionEstado.dispositivoSinConexion
}

const ESPERA_MINIMA = 2000
const ESPERA_MAXIMA = 8000
let reintentos = 0
let temporizador: ReturnType<typeof setTimeout> | null = null
let reintentar: (() => Promise<void>) | null = null

/** Quién vuelve a leer todo cuando una lectura falló por la red y el navegador no avisa que volvió la señal. */
export function alReintentarLaLectura(lectura: () => Promise<void>): void {
  reintentar = lectura
}

function programarElReintento(): void {
  if (temporizador !== null || !conexionEstado.lecturaFallidaPorLaRed || conexionEstado.dispositivoSinConexion) return
  const espera = Math.min(ESPERA_MAXIMA, ESPERA_MINIMA * 2 ** reintentos++)
  temporizador = setTimeout(() => {
    temporizador = null
    // Un solo pedido por vez: si sigue sin llegar, vuelve a programarse desde `marcarFalloDeLaRed`.
    void (reintentar?.() ?? Promise.resolve()).finally(programarElReintento)
  }, espera)
}

/** Una lectura llegó: hay conexión. */
export function marcarLecturaOk(): void {
  conexionEstado.lecturaFallidaPorLaRed = false
  reintentos = 0
  if (temporizador !== null) clearTimeout(temporizador)
  temporizador = null
}

/** Una lectura falló: si fue por la red, la app está sin conexión hasta que una lectura vuelva a llegar. */
export function marcarFalloDeLaRed(error: unknown): boolean {
  if (!(error instanceof ErrorDeRed)) return false
  conexionEstado.lecturaFallidaPorLaRed = true
  programarElReintento()
  return true
}

if (typeof addEventListener === 'function') {
  addEventListener('online', () => {
    conexionEstado.dispositivoSinConexion = false
    // Si había una lectura fallada, la que dispara `online` (en `estado`) la resuelve; mientras tanto no se reintenta aparte.
    reintentos = 0
  })
  addEventListener('offline', () => {
    conexionEstado.dispositivoSinConexion = true
    if (temporizador !== null) clearTimeout(temporizador)
    temporizador = null
  })
}
