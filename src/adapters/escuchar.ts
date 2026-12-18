import { supabase } from './supabase'

/**
 * Avisa cuando cambia algo en las tablas dadas, y cuando hay que volver a leer todo (al suscribirse y al reconectar:
 * lo que cambió antes no llegó como evento). Devuelve la función para dejar de escuchar.
 */
export function escucharTablas(
  nombreDelCanal: string,
  tablas: readonly string[],
  alCambiar: () => void,
  alReconectar: () => void,
): () => void {
  const canal = supabase.channel(nombreDelCanal)
  for (const table of tablas) {
    canal.on('postgres_changes', { event: '*', schema: 'public', table }, alCambiar)
  }
  // El canal se une antes de que la base empiece a escuchar: lo que pasa en el hueco no llega como evento.
  canal.on('system', {}, (mensaje) => {
    if (mensaje.extension === 'postgres_changes' && mensaje.status === 'ok') alReconectar()
  })
  canal.subscribe((estado) => {
    if (estado === 'SUBSCRIBED') alReconectar()
  })
  return () => {
    void supabase.removeChannel(canal)
  }
}
