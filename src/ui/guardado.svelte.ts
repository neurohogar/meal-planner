import type { DiasLeidos } from '../adapters/calendario'
import {
  actualizarAlmacen,
  avisarQueCambiaronLosPendientes,
  borrarAlmacen,
  epocaActual,
  leerAlmacen,
  type Almacen,
} from '../adapters/guardado'
import type { AccionDeCompras, ItemDeCompras, TildeDeCompras } from '../core/compras'
import { fechaISO, sumarDias } from '../core/mes'
import type { Grupo } from '../core/grupo'
import type { Rango } from '../core/rango'
import type { Receta } from '../core/receta'
import {
  anotarPendiente,
  guardarDias,
  tildesParaGuardar,
  type DiasGuardados,
  type LoGuardado,
  type TildePendiente,
} from '../core/sin-conexion'

/**
 * Lo último que la app recibió del grupo (S3), en memoria: los días recibidos (también los vacíos), los tildes del grupo
 * como llegaron y los tildes pendientes. Las pantallas lo muestran; las lecturas lo actualizan; `persistir` lo copia al
 * dispositivo.
 */
export const guardado = $state({
  dias: {} as DiasGuardados,
  tildes: [] as TildeDeCompras[],
  pendientes: [] as TildePendiente[],
})

/** De quién es lo que se ve ahora y qué recetas tiene: lo registra `estado`. */
export interface FuenteDeLoGuardado {
  personaId: string
  /** null: se sabe que la persona no tiene grupo. */
  grupo: Grupo | null
  recetas: readonly Receta[]
  recetasLeidas: boolean
}

let fuente: () => FuenteDeLoGuardado | null = () => null
export function registrarLaFuente(nueva: () => FuenteDeLoGuardado | null): void {
  fuente = nueva
}

// Los días que esta pestaña recibió y todavía no copió al dispositivo: solo esos se escriben, para no pisar con lo viejo
// que esta pestaña tiene en memoria lo que otra pestaña recibió después.
const recibidosSinCopiar = new Set<string>()

/** Deja la memoria como la de quien no tiene nada guardado. */
export function olvidarLoGuardadoEnMemoria(): void {
  guardado.dias = {}
  guardado.tildes = []
  guardado.pendientes = []
  recibidosSinCopiar.clear()
}

/** S25: borra lo guardado, de la memoria y del dispositivo, antes de seguir. */
export function descartarLoGuardado({ paraTodasLasPestanas }: { paraTodasLasPestanas: boolean }): Promise<void> {
  olvidarLoGuardadoEnMemoria()
  return borrarAlmacen({ paraTodasLasPestanas })
}

/** S6: lo que había guardado pasa a la memoria para verse enseguida. */
export function hidratar(lo: LoGuardado): void {
  guardado.dias = { ...lo.dias }
  guardado.tildes = [...lo.tildes]
  guardado.pendientes = [...lo.pendientes]
  recibidosSinCopiar.clear()
}

/** S3, S5: los días de `periodo` llegaron: quedan guardados, también los que no tienen comidas. */
export function guardarLosDiasRecibidos(periodo: Rango, recibidos: DiasLeidos): void {
  guardado.dias = guardarDias(guardado.dias, periodo, Object.entries(recibidos))
  for (let f = periodo.inicio; fechaISO(f) <= fechaISO(periodo.fin); f = sumarDias(f, 1)) recibidosSinCopiar.add(fechaISO(f))
  persistir()
}

export function guardarLosTildesRecibidos(tildes: TildeDeCompras[]): void {
  guardado.tildes = tildes
  persistir()
}

const igual = (a: TildePendiente, b: TildePendiente): boolean =>
  a.accion === b.accion && a.inicio === b.inicio && a.fin === b.fin && a.item === b.item && a.cantidad === b.cantidad

function componer(f: FuenteDeLoGuardado & { grupo: Grupo }, actual: Almacen | null): Almacen {
  const mismo = actual?.personaId === f.personaId && actual.lo?.grupo.id === f.grupo.id ? actual.lo : null
  const dias: Record<string, DiasGuardados[string]> = { ...(mismo?.dias ?? {}) }
  const mios = $state.snapshot(guardado.dias)
  for (const fecha of recibidosSinCopiar) if (fecha in mios) dias[fecha] = mios[fecha]!
  // Sin lo que había guardado de este grupo (por ejemplo, la primera vez), vale lo que hay en memoria.
  if (mismo === null) Object.assign(dias, mios)
  return {
    personaId: f.personaId,
    lo: {
      personaId: f.personaId,
      grupo: $state.snapshot(f.grupo) as Grupo,
      recetas: $state.snapshot(f.recetas) as Receta[],
      dias,
      tildes: tildesParaGuardar($state.snapshot(guardado.tildes), dias),
      // Los pendientes son de todas las pestañas: se conservan los que ya estaban guardados.
      pendientes: mismo ? mismo.pendientes : $state.snapshot(guardado.pendientes),
    },
  }
}

let programado = false
/** Copia lo que se ve al dispositivo, una vez por tanda de cambios. */
export function persistir(): void {
  if (programado) return
  programado = true
  queueMicrotask(() => {
    programado = false
    void copiarAlDispositivo()
  })
}

async function copiarAlDispositivo(): Promise<void> {
  const f = fuente()
  if (!f) return
  // La época se toma ahora: si se borra algo antes de que termine de escribirse, no se escribe.
  const quien = { epoca: epocaActual(), personaId: f.personaId }
  if (f.grupo === null) {
    await actualizarAlmacen(quien, () => ({ personaId: f.personaId, lo: null }))
    return
  }
  // Sin las recetas leídas todavía se guardaría un grupo sin recetas como si fuera lo último que se recibió.
  if (!f.recetasLeidas) return
  const grupo = f.grupo
  const copiados = [...recibidosSinCopiar]
  const resultado = await actualizarAlmacen(quien, (actual) => componer({ ...f, grupo }, actual))
  if (resultado !== 'rechazado') for (const fecha of copiados) recibidosSinCopiar.delete(fecha)
}

/** S26: los pendientes que hay guardados ahora, de todas las pestañas. */
export async function pendientesGuardados(): Promise<{ personaId: string; grupoId: string; pendientes: readonly TildePendiente[] } | null> {
  const almacen = await leerAlmacen()
  if (!almacen?.lo) return null
  return { personaId: almacen.personaId, grupoId: almacen.lo.grupo.id, pendientes: almacen.lo.pendientes }
}

/** Otra pestaña cambió los pendientes: esta los vuelve a leer. */
export async function recargarLosPendientes(): Promise<void> {
  const f = fuente()
  const guardados = await pendientesGuardados()
  if (!f?.grupo || guardados?.personaId !== f.personaId || guardados.grupoId !== f.grupo.id) return
  guardado.pendientes = [...guardados.pendientes]
}

async function cambiarLosPendientes(cambiar: (pendientes: readonly TildePendiente[]) => TildePendiente[]): Promise<void> {
  const f = fuente()
  if (!f?.grupo) return
  const grupo = f.grupo
  const quien = { epoca: epocaActual(), personaId: f.personaId }
  const resultado = await actualizarAlmacen(quien, (actual) => {
    const base = componer({ ...f, grupo }, actual)
    return { personaId: base.personaId, lo: { ...base.lo!, pendientes: cambiar(base.lo!.pendientes) } }
  })
  if (resultado === 'rechazado' || !resultado?.lo) return
  guardado.pendientes = [...resultado.lo.pendientes]
  avisarQueCambiaronLosPendientes()
}

/** S20, S21: un tilde o destildado hecho: se ve enseguida y queda guardado en el dispositivo, aunque se cierre la app. */
export async function anotarElTilde(accion: AccionDeCompras, rango: Rango, item: ItemDeCompras): Promise<void> {
  guardado.pendientes = anotarPendiente(guardado.pendientes, accion, rango, item)
  await cambiarLosPendientes((pendientes) => anotarPendiente(pendientes, accion, rango, item))
}

/** Saca de los pendientes (de este dispositivo) solo los que se mandaron, tal como se mandaron: lo que se tocó mientras tanto queda. */
export async function quitarLosPendientes(mandados: readonly TildePendiente[]): Promise<void> {
  const sinMandados = (pendientes: readonly TildePendiente[]) => pendientes.filter((p) => !mandados.some((m) => igual(m, p)))
  guardado.pendientes = sinMandados(guardado.pendientes)
  await cambiarLosPendientes(sinMandados)
}
