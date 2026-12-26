/**
 * A qué altura quedó cada pantalla, mientras la app sigue abierta. Una sola solución para todas: el mes, la lista de
 * Recetas, Compras, el detalle del día, la receta y el formulario se recuerdan igual (S12, S13).
 */
const guardadas = new Map<string, number>()

export function alturaGuardada(clave: string): number | null {
  return guardadas.get(clave) ?? null
}

export function guardarLaAltura(clave: string, altura: number): void {
  guardadas.set(clave, altura)
}

export function olvidarLaAltura(clave: string): void {
  guardadas.delete(clave)
}

export function olvidarLasAlturas(): void {
  guardadas.clear()
}

/** La clave del Calendario: cambiar de mes con ◀ y ▶ la olvida, así el mes nuevo arranca como dice la sección 8. */
export const ALTURA_DEL_CALENDARIO = 'calendario'
