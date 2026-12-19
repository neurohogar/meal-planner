import { itemsDelRango, tildesQueQuedan } from '../../src/core/compras'
import { fechaDeISO } from '../../src/core/mes'
import type { World } from './world'

/**
 * S27: después de un cambio del calendario o de las recetas del grupo, cada rango con tildes pierde los de los ítems
 * que ahora se ven con otra cantidad, aunque nadie tenga Compras abierta.
 */
export function reconciliarTildes(w: World, grupoId: string): void {
  const tildes = w.tildes.get(grupoId) ?? []
  const rangos = new Map(tildes.map((t) => [`${t.inicio} ${t.fin}`, { inicio: fechaDeISO(t.inicio), fin: fechaDeISO(t.fin) }]))
  let quedan = tildes
  for (const rango of rangos.values()) {
    const items = itemsDelRango(rango, w.calendarios.get(grupoId) ?? [], w.recetas.get(grupoId) ?? [])
    quedan = tildesQueQuedan(quedan, rango, items)
  }
  w.tildes.set(grupoId, quedan)
}
