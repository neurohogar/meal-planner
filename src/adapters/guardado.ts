import type { LoGuardado } from '../core/sin-conexion'
import { sesionGuardada } from './entrada'

/**
 * Lo que la app guarda en este dispositivo (S3): de una sola persona, con su grupo y sus tildes pendientes. `lo` es null
 * cuando se sabe que la persona no tiene grupo. Vive en IndexedDB; si el navegador no la deja usar, en memoria mientras
 * la pestaña siga abierta. No guarda secretos: la sesión es la que ya guarda Supabase.
 */
export interface Almacen {
  personaId: string
  lo: LoGuardado | null
}

const BASE = 'menu-guardado'
const TABLA = 'datos'
const CLAVE = 'almacen'
const CLAVE_DE_EPOCA = 'menu.epoca'
const CANAL = 'menu-guardado'

// Cada operación espera a la anterior: lo que se pide primero (por ejemplo borrar) pasa antes que lo que se pide después.
let cola: Promise<unknown> = Promise.resolve()
function enCola<T>(operacion: () => Promise<T>): Promise<T> {
  const hecha = cola.then(operacion, operacion)
  cola = hecha.catch(() => {})
  return hecha
}

let enMemoria: Almacen | null = null
let usarMemoria = typeof indexedDB === 'undefined'
let base: Promise<IDBDatabase> | null = null

function abrir(): Promise<IDBDatabase> {
  base ??= new Promise<IDBDatabase>((resolver, rechazar) => {
    const pedido = indexedDB.open(BASE, 1)
    pedido.onupgradeneeded = () => pedido.result.createObjectStore(TABLA)
    pedido.onsuccess = () => resolver(pedido.result)
    pedido.onerror = () => rechazar(pedido.error)
    pedido.onblocked = () => rechazar(new Error('bloqueada'))
  })
  base.catch(() => (base = null))
  return base
}

// La época cambia cada vez que se borra lo guardado. Quien empezó a escribir antes de un borrado (una lectura que llega
// tarde, otra pestaña) no puede volver a escribir lo borrado.
let epocaEnMemoria = '0'
export function epocaActual(): string {
  try {
    return localStorage.getItem(CLAVE_DE_EPOCA) ?? epocaEnMemoria
  } catch {
    return epocaEnMemoria
  }
}

function cambiarLaEpoca(): void {
  epocaEnMemoria = `${Date.now()}.${Math.random()}`
  try {
    localStorage.setItem(CLAVE_DE_EPOCA, epocaEnMemoria)
  } catch {
    // Sin localStorage, la época en memoria alcanza para esta pestaña.
  }
}

type Mensaje = { tipo: 'borrado' } | { tipo: 'pendientes' }
let canal: BroadcastChannel | null | undefined
function elCanal(): BroadcastChannel | null {
  if (canal === undefined) canal = typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(CANAL)
  return canal
}

function avisarALasOtrasPestanas(mensaje: Mensaje): void {
  try {
    elCanal()?.postMessage(mensaje)
  } catch {
    // Sin canal, las otras pestañas se enteran con lo siguiente que lean.
  }
}

/** Llama cuando otra pestaña borró lo guardado (cerró sesión o entró otra persona) o cambió los tildes pendientes. */
export function alCambiarDesdeOtraPestana(
  alBorrar: () => void,
  alCambiarLosPendientes: () => void,
): () => void {
  const c = elCanal()
  if (!c) return () => {}
  const escuchar = (evento: MessageEvent<Mensaje>) => {
    if (evento.data?.tipo === 'borrado') alBorrar()
    else if (evento.data?.tipo === 'pendientes') alCambiarLosPendientes()
  }
  c.addEventListener('message', escuchar)
  return () => c.removeEventListener('message', escuchar)
}

function pedido<T>(solicitud: IDBRequest<T>): Promise<T> {
  return new Promise((resolver, rechazar) => {
    solicitud.onsuccess = () => resolver(solicitud.result)
    solicitud.onerror = () => rechazar(solicitud.error)
  })
}

export function leerAlmacen(): Promise<Almacen | null> {
  return enCola(async () => {
    if (usarMemoria) return enMemoria
    try {
      const db = await abrir()
      return ((await pedido(db.transaction(TABLA, 'readonly').objectStore(TABLA).get(CLAVE))) as Almacen | undefined) ?? null
    } catch {
      usarMemoria = true
      return enMemoria
    }
  })
}

export interface QuienEscribe {
  /** La época que había cuando empezó lo que se va a guardar. */
  epoca: string
  personaId: string
}

/**
 * Cambia lo guardado de forma atómica: `cambiar` recibe lo que hay y devuelve lo que queda (undefined, sin cambios; null,
 * borrar). Solo escribe si no se borró nada desde que empezó quien escribe y si la sesión de este dispositivo sigue
 * siendo de esa persona; si no, devuelve 'rechazado'.
 */
export function actualizarAlmacen(
  quien: QuienEscribe,
  cambiar: (actual: Almacen | null) => Almacen | null | undefined,
): Promise<Almacen | null | 'rechazado'> {
  return enCola(async () => {
    const puede = () => epocaActual() === quien.epoca && sesionGuardada()?.personaId === quien.personaId
    const enLaMemoria = (): Almacen | null | 'rechazado' => {
      if (!puede()) return 'rechazado'
      const siguiente = cambiar(enMemoria)
      if (siguiente !== undefined) enMemoria = siguiente
      return enMemoria
    }
    if (usarMemoria) return enLaMemoria()
    try {
      const db = await abrir()
      return await new Promise<Almacen | null | 'rechazado'>((resolver, rechazar) => {
        const tx = db.transaction(TABLA, 'readwrite')
        const tabla = tx.objectStore(TABLA)
        let resultado: Almacen | null | 'rechazado' = null
        const lectura = tabla.get(CLAVE)
        lectura.onsuccess = () => {
          const actual = (lectura.result as Almacen | undefined) ?? null
          // Se decide acá, en el mismo momento en que se escribe: no hay lugar entre la comprobación y el guardado.
          if (!puede()) {
            resultado = 'rechazado'
            return
          }
          const siguiente = cambiar(actual)
          resultado = siguiente === undefined ? actual : siguiente
          if (siguiente === null) tabla.delete(CLAVE)
          else if (siguiente !== undefined) tabla.put(siguiente, CLAVE)
        }
        tx.oncomplete = () => resolver(resultado)
        tx.onerror = () => rechazar(tx.error)
        tx.onabort = () => rechazar(tx.error)
      })
    } catch {
      usarMemoria = true
      return enLaMemoria()
    }
  })
}

/**
 * Borra todo lo guardado. La época cambia antes de que termine el borrado: lo que estaba a medio escribir ya no puede
 * escribir. Con `paraTodasLasPestanas`, las otras pestañas de este navegador se enteran.
 */
export function borrarAlmacen({ paraTodasLasPestanas }: { paraTodasLasPestanas: boolean }): Promise<void> {
  cambiarLaEpoca()
  enMemoria = null
  const hecho = enCola(async () => {
    enMemoria = null
    if (usarMemoria) return
    try {
      const db = await abrir()
      await pedido(db.transaction(TABLA, 'readwrite').objectStore(TABLA).clear())
    } catch {
      usarMemoria = true
    }
  })
  if (paraTodasLasPestanas) avisarALasOtrasPestanas({ tipo: 'borrado' })
  return hecho
}

export function avisarQueCambiaronLosPendientes(): void {
  avisarALasOtrasPestanas({ tipo: 'pendientes' })
}

/** Solo para las pruebas: vuelve al estado de un navegador recién abierto. */
export function olvidarTodoParaLasPruebas(): void {
  enMemoria = null
  usarMemoria = typeof indexedDB === 'undefined'
  base = null
  cola = Promise.resolve()
}
