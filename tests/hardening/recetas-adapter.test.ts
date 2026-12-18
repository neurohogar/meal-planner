import { beforeEach, describe, expect, it, vi } from 'vitest'

const supabase = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn(), channel: vi.fn(), removeChannel: vi.fn() }))
vi.mock('../../src/adapters/supabase', () => ({ supabase }))

import { alCambiarLasRecetas, borrarReceta, guardarReceta, leerRecetas } from '../../src/adapters/recetas'

beforeEach(() => vi.resetAllMocks())

describe('adapters/recetas lectura', () => {
  it('arma las recetas con sus ingredientes en el orden de la base y las cantidades como número', async () => {
    const orden = vi.fn().mockResolvedValue({
      data: [
        {
          id: 'r1',
          nombre: 'Tarta',
          porciones: 4,
          carbohidratos_por_porcion: 30,
          nota: 'rica',
          ingredientes: [
            { id: 'i1', nombre: 'Harina', cantidad: '1.5', unidad: 'kg', posicion: 1 },
            { id: 'i2', nombre: 'Sal', cantidad: null, unidad: null, posicion: 2 },
          ],
        },
        { id: 'r2', nombre: 'Pan', porciones: null, carbohidratos_por_porcion: null, nota: null, ingredientes: [] },
      ],
      error: null,
    })
    const select = vi.fn(() => ({ order: orden }))
    supabase.from.mockReturnValue({ select })
    expect(await leerRecetas()).toEqual([
      {
        id: 'r1',
        nombre: 'Tarta',
        porciones: 4,
        carbohidratosPorPorcion: 30,
        nota: 'rica',
        ingredientes: [
          { id: 'i1', nombre: 'Harina', cantidad: 1.5, unidad: 'kg' },
          { id: 'i2', nombre: 'Sal', cantidad: null, unidad: null },
        ],
      },
      { id: 'r2', nombre: 'Pan', porciones: null, carbohidratosPorPorcion: null, nota: null, ingredientes: [] },
    ])
    expect(supabase.from).toHaveBeenCalledWith('recetas')
    expect(select).toHaveBeenCalledWith('id, nombre, porciones, carbohidratos_por_porcion, nota, ingredientes(id, nombre, cantidad, unidad, posicion)')
    expect(orden).toHaveBeenCalledWith('posicion', { referencedTable: 'ingredientes', ascending: true })
  })

  it('lanza el mensaje si la base falla', async () => {
    supabase.from.mockReturnValue({ select: () => ({ order: () => Promise.resolve({ data: null, error: { message: 'mal' } }) }) })
    await expect(leerRecetas()).rejects.toThrow('mal')
  })
})

describe('adapters/recetas guardar y borrar', () => {
  const receta = {
    nombre: 'Tarta',
    porciones: 2,
    carbohidratosPorPorcion: 10,
    nota: 'n',
    ingredientes: [{ origen: null, nombre: 'Sal', cantidad: 1, unidad: 'g' }],
  }

  it('guardar manda la receta a la función y traduce las tres respuestas', async () => {
    supabase.rpc.mockResolvedValueOnce({ data: { id: 'r9' }, error: null })
    expect(await guardarReceta('r1', receta)).toEqual({ tipo: 'guardada', id: 'r9' })
    expect(supabase.rpc).toHaveBeenLastCalledWith('guardar_receta', {
      p_id: 'r1',
      p_receta: {
        nombre: 'Tarta',
        porciones: 2,
        carbohidratos_por_porcion: 10,
        nota: 'n',
        ingredientes: receta.ingredientes,
      },
    })
    supabase.rpc.mockResolvedValueOnce({ data: { repetido: 'TARTA' }, error: null })
    expect(await guardarReceta(null, receta)).toEqual({ tipo: 'repetido', nombre: 'TARTA' })
    expect(supabase.rpc.mock.lastCall?.[1]).toMatchObject({ p_id: null })
    supabase.rpc.mockResolvedValueOnce({ data: { borrada: true }, error: null })
    expect(await guardarReceta('r1', receta)).toEqual({ tipo: 'borrada' })
  })

  it('un nombre repetido vacío sigue siendo repetido; borrada falso no cuenta; una respuesta rara lanza', async () => {
    supabase.rpc.mockResolvedValueOnce({ data: { repetido: '' }, error: null })
    expect(await guardarReceta(null, receta)).toEqual({ tipo: 'repetido', nombre: '' })
    supabase.rpc.mockResolvedValueOnce({ data: { borrada: false, id: 'r2' }, error: null })
    expect(await guardarReceta(null, receta)).toEqual({ tipo: 'guardada', id: 'r2' })
    supabase.rpc.mockResolvedValueOnce({ data: {}, error: null })
    await expect(guardarReceta(null, receta)).rejects.toThrow('respuesta inesperada')
    supabase.rpc.mockResolvedValueOnce({ data: { id: 5 }, error: null })
    await expect(guardarReceta(null, receta)).rejects.toThrow('respuesta inesperada')
  })

  it('guardar lanza el mensaje si la base falla', async () => {
    supabase.rpc.mockResolvedValue({ data: null, error: { message: 'boom' } })
    await expect(guardarReceta(null, receta)).rejects.toThrow('boom')
  })

  it('borrar devuelve true solo si la base contesta true', async () => {
    supabase.rpc.mockResolvedValueOnce({ data: true, error: null })
    expect(await borrarReceta('r1')).toBe(true)
    expect(supabase.rpc).toHaveBeenLastCalledWith('borrar_receta', { p_id: 'r1' })
    supabase.rpc.mockResolvedValueOnce({ data: false, error: null })
    expect(await borrarReceta('r1')).toBe(false)
    supabase.rpc.mockResolvedValueOnce({ data: 'true', error: null })
    expect(await borrarReceta('r1')).toBe(false)
    supabase.rpc.mockResolvedValueOnce({ data: null, error: { message: 'x' } })
    await expect(borrarReceta('r1')).rejects.toThrow('x')
  })
})

describe('adapters/recetas alCambiarLasRecetas', () => {
  function canal() {
    const c = { on: vi.fn(), subscribe: vi.fn() }
    c.on.mockReturnValue(c)
    supabase.channel.mockReturnValue(c)
    return c
  }

  it('escucha la tabla recetas, avisa al cambiar, al suscribirse y con el mensaje de sistema, y se puede dejar', () => {
    const c = canal()
    const alCambiar = vi.fn()
    const alReconectar = vi.fn()
    const dejar = alCambiarLasRecetas(alCambiar, alReconectar)
    expect(supabase.channel).toHaveBeenCalledWith('cambios-de-recetas')
    const cambios = c.on.mock.calls.filter((l) => l[0] === 'postgres_changes')
    expect(cambios).toHaveLength(1)
    expect(cambios[0][1]).toEqual({ event: '*', schema: 'public', table: 'recetas' })
    expect(cambios[0][2]).toBe(alCambiar)
    const estado = c.subscribe.mock.calls[0][0]
    estado('CLOSED')
    expect(alReconectar).not.toHaveBeenCalled()
    estado('SUBSCRIBED')
    expect(alReconectar).toHaveBeenCalledTimes(1)
    const sistema = c.on.mock.calls.find((l) => l[0] === 'system')
    expect(sistema?.[1]).toEqual({})
    sistema![2]({ extension: 'postgres_changes', status: 'error' })
    sistema![2]({ extension: 'otra', status: 'ok' })
    expect(alReconectar).toHaveBeenCalledTimes(1)
    sistema![2]({ extension: 'postgres_changes', status: 'ok' })
    expect(alReconectar).toHaveBeenCalledTimes(2)
    expect(supabase.removeChannel).not.toHaveBeenCalled()
    expect(dejar()).toBeUndefined()
    expect(supabase.removeChannel).toHaveBeenCalledWith(c)
  })
})
