import { beforeEach, describe, expect, it, vi } from 'vitest'

const supabase = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn(), channel: vi.fn(), removeChannel: vi.fn() }))
vi.mock('../../src/adapters/supabase', () => ({ supabase }))

import { leerLosDias } from '../../src/adapters/calendario'
import { borrarTilde, borrarTildesViejos, guardarTilde, leerTildes } from '../../src/adapters/compras'

beforeEach(() => vi.resetAllMocks())

describe('adapters/compras', () => {
  it('leerTildes pide las cuatro columnas y devuelve solo esos campos', async () => {
    const select = vi.fn().mockResolvedValue({
      data: [{ inicio: 'a', fin: 'b', item: 'c', cantidad: 'd', grupo_id: 'g' }],
      error: null,
    })
    supabase.from.mockReturnValue({ select })
    expect(await leerTildes()).toEqual([{ inicio: 'a', fin: 'b', item: 'c', cantidad: 'd' }])
    expect(supabase.from).toHaveBeenCalledWith('tildes')
    expect(select).toHaveBeenCalledWith('inicio, fin, item, cantidad')
  })

  it('leerTildes lanza el mensaje si la base falla', async () => {
    supabase.from.mockReturnValue({ select: vi.fn().mockResolvedValue({ data: null, error: { message: 'mal' } }) })
    await expect(leerTildes()).rejects.toThrow('mal')
  })

  it('guardar y borrar llaman a su función con los parámetros y lanzan si falla', async () => {
    supabase.rpc.mockResolvedValue({ error: null })
    await guardarTilde({ inicio: 'a', fin: 'b', item: 'c', cantidad: 'd' })
    expect(supabase.rpc).toHaveBeenLastCalledWith('tildar_item', { p_inicio: 'a', p_fin: 'b', p_item: 'c', p_cantidad: 'd' })
    await borrarTilde({ inicio: 'a', fin: 'b', item: 'c' })
    expect(supabase.rpc).toHaveBeenLastCalledWith('destildar_item', { p_inicio: 'a', p_fin: 'b', p_item: 'c' })
    supabase.rpc.mockResolvedValue({ error: { message: 'no' } })
    await expect(borrarTilde({ inicio: 'a', fin: 'b', item: 'c' })).rejects.toThrow('no')
  })

  it('borrarTildesViejos no llama a la base sin tildes y con tildes los manda', async () => {
    supabase.rpc.mockResolvedValue({ error: null })
    await borrarTildesViejos([])
    expect(supabase.rpc).not.toHaveBeenCalled()
    const tildes = [{ inicio: 'a', fin: 'b', item: 'c', cantidad: 'd' }]
    await borrarTildesViejos(tildes)
    expect(supabase.rpc).toHaveBeenCalledWith('quitar_tildes_viejos', { p_tildes: tildes })
  })
})

describe('adapters/calendario leerLosDias', () => {
  function simular(paginas: unknown[]) {
    const rango = vi.fn()
    for (const pagina of paginas) rango.mockResolvedValueOnce(pagina)
    const orden = vi.fn(() => cadena)
    const cadena: Record<string, unknown> = { gte: vi.fn(() => cadena), lte: vi.fn(() => cadena), order: orden, range: rango }
    const select = vi.fn(() => cadena)
    supabase.from.mockReturnValue({ select })
    return { rango, cadena, orden, select }
  }
  const fila = (n: number) => ({ fecha: `2026-01-${String((n % 28) + 1).padStart(2, '0')}`, comida: n < 500 ? 'almuerzo' : 'cena', personas: null, comida_recetas: [] })

  it('lee de a páginas de 500 hasta una página incompleta y arma los días', async () => {
    const llena = Array.from({ length: 500 }, (_, i) => fila(i)).map((x) => ({ ...x, fecha: '2026-01-01' }))
    const { rango, cadena, orden, select } = simular([
      { data: llena, error: null },
      { data: [{ fecha: '2026-01-02', comida: 'cena', personas: '3', comida_recetas: [{ receta_id: 'r', orden: 1 }] }], error: null },
    ])
    const dias = await leerLosDias('2026-01-01', '2026-01-31')
    expect(rango).toHaveBeenNthCalledWith(1, 0, 499)
    expect(rango).toHaveBeenNthCalledWith(2, 500, 999)
    expect(rango).toHaveBeenCalledTimes(2)
    expect(select).toHaveBeenCalledWith('fecha, comida, personas, comida_recetas(receta_id, orden)')
    expect(cadena.gte).toHaveBeenCalledWith('fecha', '2026-01-01')
    expect(cadena.lte).toHaveBeenCalledWith('fecha', '2026-01-31')
    expect(orden).toHaveBeenCalledWith('fecha', { ascending: true })
    expect(orden).toHaveBeenCalledWith('comida', { ascending: true })
    expect(orden).toHaveBeenCalledWith('orden', { referencedTable: 'comida_recetas', ascending: true })
    expect(dias['2026-01-02']!.cena).toEqual({ recetas: ['r'], personas: 3 })
    expect(dias['2026-01-01']!.almuerzo).toEqual({ recetas: [], personas: null })
  })

  it('una página de exactamente 499 filas termina ahí', async () => {
    const { rango } = simular([{ data: Array.from({ length: 499 }, () => fila(0)), error: null }])
    await leerLosDias('2026-01-01', '2026-01-31')
    expect(rango).toHaveBeenCalledTimes(1)
  })

  it('lanza el mensaje si la base falla', async () => {
    simular([{ data: null, error: { message: 'mal' } }])
    await expect(leerLosDias('a', 'b')).rejects.toThrow('mal')
  })
})
