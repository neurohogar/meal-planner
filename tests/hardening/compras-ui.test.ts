import { beforeEach, describe, expect, it, vi } from 'vitest'

const m = vi.hoisted(() => ({
  leerLosDias: vi.fn(),
  leerTildes: vi.fn(),
  guardarTilde: vi.fn(),
  borrarTilde: vi.fn(),
  borrarTildesViejos: vi.fn(),
  alCambiarLaLista: vi.fn(),
  leerRecetas: vi.fn(),
  hoy: vi.fn(),
  recetasEstado: { leidas: true, recetas: [] as unknown[] },
}))

vi.mock('../../src/adapters/calendario', () => ({ leerLosDias: m.leerLosDias }))
vi.mock('../../src/adapters/compras', () => ({
  leerTildes: m.leerTildes,
  guardarTilde: m.guardarTilde,
  borrarTilde: m.borrarTilde,
  borrarTildesViejos: m.borrarTildesViejos,
  alCambiarLaLista: m.alCambiarLaLista,
}))
vi.mock('../../src/adapters/recetas', () => ({ leerRecetas: m.leerRecetas }))
vi.mock('../../src/adapters/reloj', () => ({ hoy: m.hoy }))
vi.mock('../../src/ui/recetas.svelte', () => ({ recetasEstado: m.recetasEstado }))

type Modulo = typeof import('../../src/ui/compras.svelte')
let c: Modulo

const flush = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve()
}

function diferida<T>() {
  let resolver!: (valor: T) => void
  const promesa = new Promise<T>((res) => {
    resolver = res
  })
  return { promesa, resolver }
}

const dia = { almuerzo: { recetas: ['r'], personas: null }, cena: { recetas: [], personas: null } }
const receta = { id: 'r', porciones: null, ingredientes: [{ id: 'i', nombre: 'Ajo', cantidad: null, unidad: null }] }

beforeEach(async () => {
  vi.resetAllMocks()
  vi.resetModules()
  m.hoy.mockReturnValue({ anio: 2026, mes: 12, dia: 17 })
  m.leerTildes.mockResolvedValue([])
  m.leerLosDias.mockResolvedValue({})
  m.alCambiarLaLista.mockReturnValue(() => {})
  m.leerRecetas.mockResolvedValue([])
  m.guardarTilde.mockResolvedValue(undefined)
  m.borrarTilde.mockResolvedValue(undefined)
  m.recetasEstado.leidas = true
  m.recetasEstado.recetas = [receta]
  c = await import('../../src/ui/compras.svelte')
})

describe('ui/compras la lista', () => {
  it('no hay lista hasta leer los días del rango elegido, con las recetas leídas', async () => {
    m.leerLosDias.mockResolvedValue({ '2026-12-17': dia })
    expect(c.listaDeCompras()).toBeNull()
    c.usarElGrupoDeLasCompras('g1')
    expect(c.listaDeCompras()).toBeNull()
    await flush()
    expect(m.leerLosDias).toHaveBeenCalledWith('2026-12-13', '2026-12-19')
    expect(c.listaDeCompras()!.lineas.map((l) => l.item.texto)).toEqual(['Ajo'])
    m.recetasEstado.leidas = false
    expect(c.listaDeCompras()).toBeNull()
    m.recetasEstado.leidas = true
    c.elegirElRango('este-mes')
    expect(c.listaDeCompras()).toBeNull()
  })

  it('al cambiar de grupo lo leído antes sale de la pantalla y una respuesta vieja no cuenta', async () => {
    const vieja = diferida<Record<string, unknown>>()
    m.leerLosDias.mockReturnValueOnce(vieja.promesa)
    c.usarElGrupoDeLasCompras('g1')
    c.usarElGrupoDeLasCompras('g2')
    await flush()
    vieja.resolver({ '2026-12-17': dia })
    await flush()
    expect(c.comprasEstado.dias).toEqual({})
    c.usarElGrupoDeLasCompras('g2')
    expect(m.leerLosDias).toHaveBeenCalledTimes(2)
  })

  it('una lectura más vieja que la última no pisa a la nueva', async () => {
    const vieja = diferida<Record<string, unknown>>()
    m.leerLosDias.mockReturnValueOnce(vieja.promesa)
    c.usarElGrupoDeLasCompras('g1')
    m.leerLosDias.mockResolvedValue({ '2026-12-18': dia })
    await c.releerLasCompras()
    vieja.resolver({ '2026-12-17': dia })
    await flush()
    expect(Object.keys(c.comprasEstado.dias)).toEqual(['2026-12-18'])
  })

  it('sin grupo no lee, y sin conexión se queda lo que había', async () => {
    await c.releerLasCompras()
    expect(m.leerTildes).not.toHaveBeenCalled()
    c.usarElGrupoDeLasCompras(null)
    expect(m.leerTildes).not.toHaveBeenCalled()
    m.leerTildes.mockRejectedValue(new Error('sin red'))
    c.usarElGrupoDeLasCompras('g1')
    await flush()
    expect(c.comprasEstado.dias).toEqual({})
  })
})

describe('ui/compras elegir el rango', () => {
  it('Elegir fechas arranca con el rango que se veía', () => {
    c.elegirElRango('elegir-fechas')
    expect(c.comprasEstado.inicio).toBe('2026-12-13')
    expect(c.comprasEstado.fin).toBe('2026-12-19')
  })

  it('otro rango no completa las fechas', () => {
    c.elegirElRango('este-mes')
    expect(c.comprasEstado.inicio).toBe('')
    expect(c.comprasEstado.fin).toBe('')
  })

  it('si ya se escribió una de las fechas, no se pisa', () => {
    c.escribirLaFecha('inicio', '2026-12-01')
    c.elegirElRango('elegir-fechas')
    expect(c.comprasEstado.inicio).toBe('2026-12-01')
    expect(c.comprasEstado.fin).toBe('')
    c.elegirElRango('esta-semana')
    c.escribirLaFecha('inicio', '')
    c.escribirLaFecha('fin', '2026-12-30')
    c.elegirElRango('elegir-fechas')
    expect(c.comprasEstado.inicio).toBe('')
    expect(c.comprasEstado.fin).toBe('2026-12-30')
  })

  it('con fechas incompletas no hay rango ni lectura de días', async () => {
    c.usarElGrupoDeLasCompras('g1')
    await flush()
    c.elegirElRango('elegir-fechas')
    await flush()
    m.leerLosDias.mockClear()
    c.escribirLaFecha('inicio', '')
    await flush()
    expect(c.rangoElegido()).toEqual({ tipo: 'incompleto' })
    expect(m.leerLosDias).not.toHaveBeenCalled()
  })
})
