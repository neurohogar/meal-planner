import { beforeEach, describe, expect, it, vi } from 'vitest'

const supabase = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn(), channel: vi.fn(), removeChannel: vi.fn() }))
vi.mock('../../src/adapters/supabase', () => ({ supabase }))

import { agregarALaComida, crearYAgregarALaComida, leerElMes } from '../../src/adapters/calendario'
import { titulosDeColumnas } from '../../src/core/mes'

beforeEach(() => vi.resetAllMocks())

describe('core/mes titulosDeColumnas', () => {
  it('son las tres primeras letras de cada día, de domingo a sábado', () => {
    expect(titulosDeColumnas()).toEqual(['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'])
  })
})

describe('adapters/calendario leerElMes', () => {
  function simular(resultado: unknown) {
    const orden = vi.fn().mockResolvedValue(resultado)
    const lte = vi.fn(() => ({ order: orden }))
    const gte = vi.fn(() => ({ lte }))
    const select = vi.fn(() => ({ gte }))
    supabase.from.mockReturnValue({ select })
    return { orden, lte, gte, select }
  }

  it('pide del primero al último día del mes y arma los días con las recetas ordenadas y Personas como número', async () => {
    const { orden, lte, gte, select } = simular({
      data: [
        {
          fecha: '2026-02-03',
          comida: 'almuerzo',
          personas: '4',
          comida_recetas: [
            { receta_id: 'b', orden: 2 },
            { receta_id: 'a', orden: 1 },
            { receta_id: 'c', orden: 3 },
          ],
        },
        { fecha: '2026-02-03', comida: 'cena', personas: null, comida_recetas: [] },
      ],
      error: null,
    })
    const dias = await leerElMes({ anio: 2026, mes: 2 })
    expect(supabase.from).toHaveBeenCalledWith('comidas')
    expect(select).toHaveBeenCalledWith('fecha, comida, personas, comida_recetas(receta_id, orden)')
    expect(gte).toHaveBeenCalledWith('fecha', '2026-02-01')
    expect(lte).toHaveBeenCalledWith('fecha', '2026-02-28')
    expect(orden).toHaveBeenCalledWith('orden', { referencedTable: 'comida_recetas', ascending: true })
    expect(dias).toEqual({
      '2026-02-03': {
        almuerzo: { recetas: ['a', 'b', 'c'], personas: 4 },
        cena: { recetas: [], personas: null },
      },
    })
  })

  it('devuelve un objeto vacío si el mes no tiene nada', async () => {
    simular({ data: [], error: null })
    expect(await leerElMes({ anio: 2026, mes: 3 })).toEqual({})
  })

  it('lanza el mensaje si la base falla', async () => {
    simular({ data: null, error: { message: 'mal' } })
    await expect(leerElMes({ anio: 2026, mes: 3 })).rejects.toThrow('mal')
  })
})

describe('adapters/calendario funciones de la base', () => {
  const fecha = { anio: 2026, mes: 2, dia: 3 }
  const receta = {
    nombre: 'Tarta',
    porciones: 2,
    carbohidratosPorPorcion: 10,
    nota: 'n',
    ingredientes: [{ origen: null, nombre: 'Sal', cantidad: 1, unidad: 'g' }],
  }

  it('lanza el mensaje si la función falla', async () => {
    supabase.rpc.mockResolvedValueOnce({ data: null, error: { message: 'sin receta' } })
    await expect(agregarALaComida(fecha, 'cena', 'r1')).rejects.toThrow('sin receta')
  })

  it('crear y agregar traduce la respuesta repetida, la guardada y la inesperada', async () => {
    supabase.rpc.mockResolvedValueOnce({ data: { repetido: 'Tarta' }, error: null })
    expect(await crearYAgregarALaComida(fecha, 'cena', receta)).toEqual({ tipo: 'repetido', nombre: 'Tarta' })
    supabase.rpc.mockResolvedValueOnce({ data: { id: 'r9' }, error: null })
    expect(await crearYAgregarALaComida(fecha, 'cena', receta)).toEqual({ tipo: 'guardada', id: 'r9' })
    supabase.rpc.mockResolvedValueOnce({ data: {}, error: null })
    await expect(crearYAgregarALaComida(fecha, 'cena', receta)).rejects.toThrow('respuesta inesperada')
    supabase.rpc.mockResolvedValueOnce({ data: { id: 5 }, error: null })
    await expect(crearYAgregarALaComida(fecha, 'cena', receta)).rejects.toThrow('respuesta inesperada')
    supabase.rpc.mockResolvedValueOnce({ data: { repetido: 7, id: 'r1' }, error: null })
    expect(await crearYAgregarALaComida(fecha, 'cena', receta)).toEqual({ tipo: 'guardada', id: 'r1' })
  })
})
