import { beforeEach, describe, expect, it, vi } from 'vitest'

const supabase = vi.hoisted(() => ({ rpc: vi.fn(), from: vi.fn(), channel: vi.fn(), removeChannel: vi.fn() }))
vi.mock('../../src/adapters/supabase', () => ({ supabase }))

import {
  alCambiarElGrupo,
  crearGrupo,
  descartarAvisos,
  generarLinkNuevo,
  leerAvisosDeSacado,
  leerGrupoDelLink,
  leerMiGrupo,
  sacarMiembro,
  salirDelGrupo,
  usarLink,
} from '../../src/adapters/grupos'

beforeEach(() => vi.resetAllMocks())

describe('adapters/grupos rpc', () => {
  it('crearGrupo, usarLink, salirDelGrupo, nuevo link y sacar llaman a la función con sus argumentos y devuelven el dato', async () => {
    supabase.rpc.mockResolvedValue({ data: 'dato', error: null })
    expect(await crearGrupo('Casa')).toBe('dato')
    expect(supabase.rpc).toHaveBeenLastCalledWith('crear_grupo', { p_nombre: 'Casa' })
    expect(await usarLink('abc', true)).toBe('dato')
    expect(supabase.rpc).toHaveBeenLastCalledWith('usar_link', { p_codigo: 'abc', p_vio_aviso: true })
    expect(await salirDelGrupo(false)).toBe('dato')
    expect(supabase.rpc).toHaveBeenLastCalledWith('salir_del_grupo', { p_vio_aviso: false })
    expect(await generarLinkNuevo()).toBe('dato')
    expect(supabase.rpc).toHaveBeenLastCalledWith('nuevo_link', undefined)
    expect(await sacarMiembro('p9')).toBe('dato')
    expect(supabase.rpc).toHaveBeenLastCalledWith('sacar_miembro', { p_persona: 'p9' })
  })

  it('descartarAvisos llama a descartar_avisos', async () => {
    supabase.rpc.mockResolvedValue({ data: null, error: null })
    await descartarAvisos()
    expect(supabase.rpc).toHaveBeenCalledWith('descartar_avisos', undefined)
  })

  it('un error de la base se vuelve excepción con su mensaje', async () => {
    supabase.rpc.mockResolvedValue({ data: null, error: { message: 'boom' } })
    await expect(crearGrupo('x')).rejects.toThrow('boom')
  })

  it('leerGrupoDelLink devuelve la primera fila o null', async () => {
    supabase.rpc.mockResolvedValueOnce({ data: [{ id: 'g', nombre: 'G' }, { id: 'h', nombre: 'H' }], error: null })
    expect(await leerGrupoDelLink('abc')).toEqual({ id: 'g', nombre: 'G' })
    expect(supabase.rpc).toHaveBeenCalledWith('grupo_de_link', { p_codigo: 'abc' })
    supabase.rpc.mockResolvedValueOnce({ data: [], error: null })
    expect(await leerGrupoDelLink('abc')).toBeNull()
  })
})

describe('adapters/grupos lecturas', () => {
  function consulta(resultado: unknown) {
    const q: Record<string, ReturnType<typeof vi.fn>> = {}
    q.select = vi.fn(() => q)
    q.order = vi.fn(() => (q.limit ? q : q))
    q.limit = vi.fn(() => Promise.resolve(resultado))
    return q
  }

  it('leerMiGrupo arma el grupo con los miembros por orden de llegada', async () => {
    const q = consulta({
      data: [
        {
          id: 'g1',
          nombre: 'Casa',
          codigo: 'c1',
          miembros: [
            { persona_id: 'p1', nombre: 'Ana', foto: 'f.svg', llegada: 1 },
            { persona_id: 'p2', nombre: 'Beto', foto: null, llegada: 2 },
          ],
        },
      ],
      error: null,
    })
    supabase.from.mockReturnValue(q)
    expect(await leerMiGrupo()).toEqual({
      id: 'g1',
      nombre: 'Casa',
      codigo: 'c1',
      miembros: [
        { id: 'p1', nombre: 'Ana', foto: 'f.svg' },
        { id: 'p2', nombre: 'Beto', foto: null },
      ],
    })
    expect(supabase.from).toHaveBeenCalledWith('grupos')
    expect(q.select).toHaveBeenCalledWith('id, nombre, codigo, miembros(persona_id, nombre, foto, llegada)')
    expect(q.order).toHaveBeenCalledWith('llegada', { referencedTable: 'miembros', ascending: true })
    expect(q.limit).toHaveBeenCalledWith(1)
  })

  it('leerMiGrupo devuelve null sin grupo y lanza si la base falla', async () => {
    supabase.from.mockReturnValueOnce(consulta({ data: [], error: null }))
    expect(await leerMiGrupo()).toBeNull()
    supabase.from.mockReturnValueOnce(consulta({ data: null, error: { message: 'mal' } }))
    await expect(leerMiGrupo()).rejects.toThrow('mal')
  })

  it('leerAvisosDeSacado devuelve los nombres por orden de id', async () => {
    const orden = vi.fn().mockResolvedValue({ data: [{ grupo_nombre: 'A' }, { grupo_nombre: 'B' }], error: null })
    const select = vi.fn(() => ({ order: orden }))
    supabase.from.mockReturnValue({ select })
    expect(await leerAvisosDeSacado()).toEqual(['A', 'B'])
    expect(supabase.from).toHaveBeenCalledWith('avisos_de_sacado')
    expect(select).toHaveBeenCalledWith('grupo_nombre')
    expect(orden).toHaveBeenCalledWith('id')
  })

  it('leerAvisosDeSacado lanza si la base falla', async () => {
    supabase.from.mockReturnValue({ select: () => ({ order: () => Promise.resolve({ data: null, error: { message: 'x' } }) }) })
    await expect(leerAvisosDeSacado()).rejects.toThrow('x')
  })
})

describe('adapters/grupos alCambiarElGrupo', () => {
  function canal() {
    const c = { on: vi.fn(), subscribe: vi.fn() }
    c.on.mockReturnValue(c)
    supabase.channel.mockReturnValue(c)
    return c
  }

  it('escucha las tres tablas y avisa al cambiar', () => {
    const c = canal()
    const alCambiar = vi.fn()
    alCambiarElGrupo(alCambiar, vi.fn())
    expect(supabase.channel).toHaveBeenCalledWith('cambios-del-grupo')
    const cambios = c.on.mock.calls.filter((l) => l[0] === 'postgres_changes')
    expect(cambios.map((l) => l[1].table)).toEqual(['grupos', 'miembros', 'avisos_de_sacado'])
    expect(c.on.mock.calls).toHaveLength(4)
    for (const l of cambios) {
      expect(l[0]).toBe('postgres_changes')
      expect(l[1]).toMatchObject({ event: '*', schema: 'public' })
      expect(l[2]).toBe(alCambiar)
    }
  })

  it('al quedar suscripto avisa de la reconexión, y solo entonces', () => {
    const c = canal()
    const alReconectar = vi.fn()
    alCambiarElGrupo(vi.fn(), alReconectar)
    const estado = c.subscribe.mock.calls[0][0]
    estado('CHANNEL_ERROR')
    estado('CLOSED')
    expect(alReconectar).not.toHaveBeenCalled()
    estado('SUBSCRIBED')
    expect(alReconectar).toHaveBeenCalledTimes(1)
  })

  it('al llegar el mensaje de sistema de la base lista, relee; con otro estado u otra extensión, no', () => {
    const c = canal()
    const alReconectar = vi.fn()
    alCambiarElGrupo(vi.fn(), alReconectar)
    const sistema = c.on.mock.calls.find((l) => l[0] === 'system')
    expect(sistema?.[1]).toEqual({})
    const alLlegar = sistema![2]
    alLlegar({ extension: 'postgres_changes', status: 'error' })
    alLlegar({ extension: 'system', status: 'ok' })
    expect(alReconectar).not.toHaveBeenCalled()
    alLlegar({ extension: 'postgres_changes', status: 'ok', message: 'Subscribed to PostgreSQL' })
    expect(alReconectar).toHaveBeenCalledTimes(1)
  })

  it('la función devuelta quita el canal', () => {
    const c = canal()
    const dejar = alCambiarElGrupo(vi.fn(), vi.fn())
    expect(supabase.removeChannel).not.toHaveBeenCalled()
    expect(dejar()).toBeUndefined()
    expect(supabase.removeChannel).toHaveBeenCalledWith(c)
  })
})
