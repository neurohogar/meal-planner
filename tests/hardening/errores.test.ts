import { describe, expect, it } from 'vitest'
import { ErrorDeRed, errorDeLaRespuesta } from '../../src/adapters/errores'

describe('adapters/errores', () => {
  it('status 0 es que la respuesta nunca llegó: falta de red', () => {
    const error = errorDeLaRespuesta({ error: { message: 'TypeError: Failed to fetch' }, status: 0 })
    expect(error).toBeInstanceOf(ErrorDeRed)
    expect(error.message).toBe('TypeError: Failed to fetch')
  })

  it('401 (sin sesión que valga: el token vencido no se pudo renovar) y 502, 503 y 504 tampoco dicen nada del pedido: no llegó', () => {
    for (const status of [401, 502, 503, 504]) {
      expect(errorDeLaRespuesta({ error: { message: 'x' }, status }), `status ${status}`).toBeInstanceOf(ErrorDeRed)
    }
  })

  it('cualquier otro status es una respuesta que rechaza el pedido', () => {
    for (const status of [400, 403, 404, 500, undefined]) {
      const error = errorDeLaRespuesta({ error: { message: 'no' }, status })
      expect(error).not.toBeInstanceOf(ErrorDeRed)
      expect(error.message).toBe('no')
    }
  })
})
