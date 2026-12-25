import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { LoGuardado } from '../../src/core/sin-conexion'

const sesion = vi.hoisted(() => ({ guardada: vi.fn() }))
vi.mock('../../src/adapters/entrada', () => ({ sesionGuardada: sesion.guardada }))

import {
  actualizarAlmacen,
  borrarAlmacen,
  epocaActual,
  leerAlmacen,
  olvidarTodoParaLasPruebas,
  type Almacen,
} from '../../src/adapters/guardado'

const lo = (personaId: string): LoGuardado => ({
  personaId,
  grupo: { id: 'g', nombre: 'Casa', codigo: 'c', miembros: [] },
  recetas: [],
  dias: {},
  tildes: [],
  pendientes: [],
})
const almacen = (personaId: string): Almacen => ({ personaId, lo: lo(personaId) })

beforeEach(() => {
  olvidarTodoParaLasPruebas()
  sesion.guardada.mockReturnValue({ personaId: 'ana' })
})

describe('adapters/guardado (sin IndexedDB, en memoria)', () => {
  it('guarda y lee lo de una persona', async () => {
    expect(await leerAlmacen()).toBeNull()
    await actualizarAlmacen({ epoca: epocaActual(), personaId: 'ana' }, () => almacen('ana'))
    expect(await leerAlmacen()).toEqual(almacen('ana'))
  })

  it('cambiar recibe lo que hay; devolver undefined no cambia nada y null borra', async () => {
    const quien = { epoca: epocaActual(), personaId: 'ana' }
    await actualizarAlmacen(quien, () => almacen('ana'))
    const visto = vi.fn(() => undefined)
    await actualizarAlmacen(quien, visto)
    expect(visto).toHaveBeenCalledWith(almacen('ana'))
    expect(await leerAlmacen()).toEqual(almacen('ana'))
    await actualizarAlmacen(quien, () => null)
    expect(await leerAlmacen()).toBeNull()
  })

  it('no escribe si la sesión del dispositivo es de otra persona (otra cuenta no lee ni pisa lo de la anterior)', async () => {
    sesion.guardada.mockReturnValue({ personaId: 'beto' })
    expect(await actualizarAlmacen({ epoca: epocaActual(), personaId: 'ana' }, () => almacen('ana'))).toBe('rechazado')
    expect(await leerAlmacen()).toBeNull()
    sesion.guardada.mockReturnValue(null)
    expect(await actualizarAlmacen({ epoca: epocaActual(), personaId: 'ana' }, () => almacen('ana'))).toBe('rechazado')
  })

  it('borrar cambia la época: lo que empezó antes no puede volver a escribir lo borrado', async () => {
    const antes = { epoca: epocaActual(), personaId: 'ana' }
    await actualizarAlmacen(antes, () => almacen('ana'))
    await borrarAlmacen({ paraTodasLasPestanas: false })
    expect(epocaActual()).not.toBe(antes.epoca)
    expect(await leerAlmacen()).toBeNull()
    expect(await actualizarAlmacen(antes, () => almacen('ana'))).toBe('rechazado')
    expect(await leerAlmacen()).toBeNull()
    // Quien empieza después sí puede.
    await actualizarAlmacen({ epoca: epocaActual(), personaId: 'ana' }, () => almacen('ana'))
    expect(await leerAlmacen()).toEqual(almacen('ana'))
  })

  it('una escritura pedida antes de borrar no sobrevive al borrado', async () => {
    const quien = { epoca: epocaActual(), personaId: 'ana' }
    const escritura = actualizarAlmacen(quien, () => almacen('ana'))
    const borrado = borrarAlmacen({ paraTodasLasPestanas: false })
    await Promise.all([escritura, borrado])
    expect(await leerAlmacen()).toBeNull()
  })
})
