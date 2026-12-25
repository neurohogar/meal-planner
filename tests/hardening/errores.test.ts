import { describe, expect, it } from 'vitest'
import { ErrorDeRed, errorDeLaRespuesta } from '../../src/adapters/errores'

describe('adapters/errores', () => {
  it('status 0 es que la respuesta nunca llegó: falta de red', () => {
    const error = errorDeLaRespuesta({ error: { message: 'TypeError: Failed to fetch' }, status: 0 })
    expect(error).toBeInstanceOf(ErrorDeRed)
    expect(error.message).toBe('TypeError: Failed to fetch')
  })

  it('cualquier otro status es una respuesta que rechaza el pedido', () => {
    for (const status of [400, 401, 403, 500, 503, undefined]) {
      const error = errorDeLaRespuesta({ error: { message: 'no' }, status })
      expect(error).not.toBeInstanceOf(ErrorDeRed)
      expect(error.message).toBe('no')
    }
  })
})
