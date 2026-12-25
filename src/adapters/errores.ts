/**
 * El pedido no llegó o no hay con qué decidir sobre él: no hay red, el servidor no contestó, o la sesión no se pudo
 * renovar (el token vencido cae a la clave pública y la base contesta 401). No dice nada del pedido en sí: se reintenta
 * cuando vuelva la conexión. Es distinto de una respuesta que rechaza el pedido.
 */
export class ErrorDeRed extends Error {}

/** 0: la respuesta nunca llegó. 401: sin sesión que valga. 502, 503 y 504: el servidor no contestó. */
const NO_LLEGO = new Set([0, 401, 502, 503, 504])

/** El error de una respuesta de Supabase: que no llegó (ver arriba) o un rechazo con su mensaje (500 y el resto de los 4xx). */
export function errorDeLaRespuesta({ error, status }: { error: { message: string }; status?: number }): Error {
  return status !== undefined && NO_LLEGO.has(status) ? new ErrorDeRed(error.message) : new Error(error.message)
}
