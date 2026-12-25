/** La respuesta nunca llegó: no hay red. Es distinto de una respuesta que rechaza el pedido. */
export class ErrorDeRed extends Error {}

/** El error de una respuesta de Supabase: sin red (`status` 0 en los pedidos de datos) o rechazo con su mensaje. */
export function errorDeLaRespuesta({ error, status }: { error: { message: string }; status?: number }): Error {
  return status === 0 ? new ErrorDeRed(error.message) : new Error(error.message)
}
