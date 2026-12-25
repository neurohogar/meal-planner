import { describe, expect, test } from 'vitest'
import {
  ACCIONES_DE_LA_LISTA,
  accionesDeLaLinea,
  destildar,
  estaTildado,
  hayComidaElegida,
  itemsDelRango,
  lineasDeLaLista,
  mensajeDeLaLista,
  tildar,
  tildeDe,
  tildesQueQuedan,
  type ItemDeCompras,
  type RecetaDeCompras,
  type TildeDeCompras,
} from './compras'
import type { Dia } from './dia'
import type { Fecha } from './mes'
import type { Rango } from './rango'
import { RECETAS_SIN_INGREDIENTES, SIN_COMIDAS_EN_EL_RANGO } from './textos'

const f = (dia: number, mes = 12, anio = 2026): Fecha => ({ anio, mes, dia })
const SEMANA: Rango = { inicio: f(13), fin: f(19) }

let ids = 0
/** «Zapallo (1 kg)», «Lechuga (1)», «Perejil (atado)», «Ajo», como en los .feature. */
function ingrediente(anotado: string) {
  const [, nombre, cantidad, unidad] = /^(.+?)(?: \((\d+(?:,\d+)?)? ?(.*)\))?$/.exec(anotado)!
  return {
    id: `i${++ids}`,
    nombre,
    cantidad: cantidad === undefined ? null : Number(cantidad.replace(',', '.')),
    unidad: unidad ? unidad : null,
  }
}
const receta = (id: string, ingredientes: string[], porciones: number | null = null): RecetaDeCompras => ({
  id,
  ingredientes: ingredientes.map(ingrediente),
  porciones,
})
const dia = (almuerzo: string[], cena: string[] = [], personas: { almuerzo?: number; cena?: number } = {}): Dia => ({
  almuerzo: { recetas: almuerzo, personas: personas.almuerzo ?? null },
  cena: { recetas: cena, personas: personas.cena ?? null },
})
const textos = (items: readonly ItemDeCompras[]): string[] => items.map(({ texto }) => texto)
const lista = (dias: Record<string, Dia>, recetas: RecetaDeCompras[], rango = SEMANA): string[] =>
  textos(itemsDelRango(rango, Object.entries(dias), recetas))

describe('qué entra en la lista', () => {
  const tarta = receta('tarta', ['Zapallo (1 kg)', 'Queso (200 g)'])
  const ensalada = receta('ensalada', ['Lechuga (1)', 'Tomate (2)'])

  test('entran las recetas del almuerzo y la cena de los días del rango, y solo esos días', () => {
    const dias = { '2026-12-12': dia(['tarta']), '2026-12-14': dia(['tarta']), '2026-12-18': dia([], ['ensalada']), '2026-12-20': dia(['ensalada']) }
    expect(lista(dias, [tarta, ensalada])).toEqual(['Lechuga 1', 'Queso 200 g', 'Tomate 2', 'Zapallo 1 kg'])
  })

  test('los bordes del rango entran', () => {
    const dias = { '2026-12-13': dia(['tarta']), '2026-12-19': dia([], ['tarta']) }
    expect(lista(dias, [tarta])).toEqual(['Queso 400 g', 'Zapallo 2 kg'])
  })

  test('una receta cuenta una vez por cada comida en la que está', () => {
    const dias = { '2026-12-14': dia(['tarta', 'ensalada'], ['tarta']), '2026-12-18': dia(['tarta']) }
    expect(lista(dias, [tarta, ensalada])).toEqual(['Lechuga 1', 'Queso 600 g', 'Tomate 2', 'Zapallo 3 kg'])
  })

  test('un ingrediente repetido en una receta cuenta cada vez, y una receta sin ingredientes no agrega nada', () => {
    const cebolla = receta('cebolla', ['Cebolla (1 kg)', 'Queso', 'Cebolla (0,5 kg)'])
    const agua = receta('agua', [])
    expect(lista({ '2026-12-17': dia(['cebolla', 'agua'], ['agua']) }, [cebolla, agua])).toEqual(['Cebolla 1,5 kg', 'Queso'])
  })

  test('una receta que ya no está en el grupo no cuenta', () => {
    expect(lista({ '2026-12-17': dia(['borrada', 'ensalada']) }, [ensalada])).toEqual(['Lechuga 1', 'Tomate 2'])
  })

  const agua = receta('agua', [])
  const mensaje = (dias: Record<string, Dia>, recetas: RecetaDeCompras[] = [ensalada, agua]) =>
    mensajeDeLaLista(itemsDelRango(SEMANA, Object.entries(dias), recetas), hayComidaElegida(SEMANA, Object.entries(dias), recetas))

  test('con ítems no hay mensaje', () => {
    expect(mensaje({ '2026-12-17': dia(['ensalada']) })).toBeNull()
  })

  test('sin ítems ni comidas con recetas en el rango, dice que no hay comidas; Personas no cuenta', () => {
    expect(mensaje({})).toBe(SIN_COMIDAS_EN_EL_RANGO)
    expect(mensaje({ '2026-12-17': dia([], [], { almuerzo: 4 }) })).toBe(SIN_COMIDAS_EN_EL_RANGO)
    expect(mensaje({ '2026-12-12': dia(['ensalada']), '2026-12-20': dia([], ['agua']) })).toBe(SIN_COMIDAS_EN_EL_RANGO)
    expect(mensaje({}, [])).toBe(SIN_COMIDAS_EN_EL_RANGO)
  })

  test('sin ítems pero con alguna comida con recetas en el rango, dice que sus recetas no tienen ingredientes', () => {
    expect(mensaje({ '2026-12-17': dia(['agua']) })).toBe(RECETAS_SIN_INGREDIENTES)
    expect(mensaje({ '2026-12-13': dia([], ['agua']), '2026-12-12': dia(['ensalada']) })).toBe(RECETAS_SIN_INGREDIENTES)
  })

  test('una receta que ya no está en el grupo no hace elegida a la comida', () => {
    expect(mensaje({ '2026-12-17': dia(['borrada']) })).toBe(SIN_COMIDAS_EN_EL_RANGO)
  })
})

describe('cómo se juntan los ítems', () => {
  const juntos = (a: string, b: string): string[] =>
    lista({ '2026-12-15': dia(['a', 'b']) }, [receta('a', [a]), receta('b', [b])])

  test('mismo nombre y misma unidad, sin distinguir mayúsculas ni acentos, es un solo ítem', () => {
    expect(juntos('Limón (2)', 'limon (1)')).toEqual(['Limón 3'])
    expect(juntos('Azúcar (1 Taza)', 'AZUCAR (2 taza)')).toEqual(['Azúcar 3 Taza'])
    expect(juntos('Lechuga (1)', 'Lechuga (1)')).toEqual(['Lechuga 2'])
  })

  test('singular y plural, sinónimos y unidades distintas son ítems distintos', () => {
    expect(juntos('Huevo (1)', 'Huevos (2)')).toEqual(['Huevo 1', 'Huevos 2'])
    expect(juntos('Morrón (1)', 'Pimiento (1)')).toEqual(['Morrón 1', 'Pimiento 1'])
    expect(juntos('Harina (500 g)', 'Harina (1 kg)')).toEqual(['Harina 500 g', 'Harina 1 kg'])
    expect(juntos('Cebolla (300 g)', 'Cebolla (1)')).toEqual(['Cebolla 1', 'Cebolla 300 g'])
  })
})

describe('cantidades según las personas', () => {
  const pollo = receta('pollo', ['Pechuga de pollo (400 g)', 'Sal (a gusto)'], 4)

  test('se multiplica por las Personas de la comida ÷ las Porciones; sin Personas cuenta como está cargada', () => {
    const dias = { '2026-12-17': dia(['pollo'], [], { almuerzo: 3 }), '2026-12-18': dia([], ['pollo']) }
    expect(lista(dias, [pollo])).toEqual(['Pechuga de pollo 700 g', 'Sal a gusto'])
  })

  test('una receta sin Porciones cuenta como está cargada aunque la comida tenga Personas', () => {
    const ensalada = receta('ensalada', ['Lechuga (1)'])
    const dias = { '2026-12-17': dia(['ensalada', 'pollo'], [], { almuerzo: 10 }) }
    expect(lista(dias, [ensalada, pollo])).toEqual(['Lechuga 1', 'Pechuga de pollo 1000 g', 'Sal a gusto'])
  })

  test('la suma es exacta y se redondea solo al mostrarla', () => {
    const ensalada = receta('ensalada', ['Lechuga (1)'], 3)
    const dias = { '2026-12-17': dia(['ensalada'], ['ensalada'], { almuerzo: 1, cena: 1 }), '2026-12-18': dia(['ensalada'], [], { almuerzo: 1 }) }
    expect(lista(dias, [ensalada])).toEqual(['Lechuga 1'])
  })

  test('2,01 g para 1 de una receta de 2 porciones se ve 1,01 g', () => {
    expect(lista({ '2026-12-17': dia(['sal'], [], { almuerzo: 1 }) }, [receta('sal', ['Sal (2,01 g)'], 2)])).toEqual(['Sal 1,01 g'])
  })
})

describe('cómo se ve cada ítem', () => {
  const ambos = (a: string, b: string): string[] =>
    lista({ '2026-12-17': dia(['a'], ['b']) }, [receta('a', [a]), receta('b', [b])])

  test('sin cantidad se ve una sola vez, con su unidad si tiene', () => {
    expect(ambos('Ajo', 'Ajo')).toEqual(['Ajo'])
    expect(ambos('Perejil (atado)', 'perejil (atado)')).toEqual(['Perejil atado'])
  })

  test('«y más» va cuando hay apariciones con y sin cantidad, después de la cantidad y la unidad', () => {
    expect(ambos('Huevos (2)', 'Huevos')).toEqual(['Huevos 2 y más'])
    expect(ambos('Huevos', 'Huevos (2)')).toEqual(['Huevos 2 y más'])
    expect(ambos('Perejil (1 atado)', 'Perejil (atado)')).toEqual(['Perejil 1 atado y más'])
  })

  test('el ajuste no cambia el «y más»', () => {
    const dias = { '2026-12-17': dia(['a', 'b'], [], { almuerzo: 1 }) }
    expect(lista(dias, [receta('a', ['Huevos (2)'], 2), receta('b', ['Huevos'], 2)])).toEqual(['Huevos 1 y más'])
  })

  test('nombre y unidad salen de la primera aparición: por fecha, almuerzo antes que cena y orden en la comida', () => {
    const recetas = [
      receta('tarta', ['huevos (1)', 'Azúcar (1 taza)']),
      receta('guiso', ['Huevos (2)', 'azucar (2 Taza)']),
      receta('flan', ['HUEVOS (4)', 'AZÚCAR (4 TAZA)']),
    ]
    const conEl = (d17: Dia, d18: Dia): string[] =>
      lista({ '2026-12-18': d18, '2026-12-12': dia(['guiso']), '2026-12-17': d17 }, recetas)
    expect(conEl(dia([], ['tarta']), dia(['guiso', 'flan']))).toEqual(['Azúcar 7 taza', 'huevos 7'])
    expect(conEl(dia(['flan'], ['tarta']), dia(['guiso']))).toEqual(['AZÚCAR 7 TAZA', 'HUEVOS 7'])
    expect(conEl(dia(['guiso', 'tarta', 'flan']), dia([]))).toEqual(['azucar 7 Taza', 'Huevos 7'])
  })

  test('el ítem trae su nombre, su unidad y lo que se ve después del nombre', () => {
    const [item] = itemsDelRango(SEMANA, [['2026-12-17', dia(['a'], ['b'])]], [receta('a', ['Perejil (1 atado)']), receta('b', ['perejil (atado)'])])
    expect(item).toMatchObject({ nombre: 'Perejil', unidad: 'atado', cantidad: '1 y más', texto: 'Perejil 1 atado y más' })
  })
})

describe('orden', () => {
  const ordenada = (...ingredientes: string[]): string[] => lista({ '2026-12-17': dia(['t']) }, [receta('t', ingredientes)])

  test('alfabético por el nombre que se ve, sin distinguir mayúsculas ni acentos', () => {
    expect(ordenada('Zapallo (1 kg)', 'Eneldo (atado)', 'Berenjena (1)', 'ajo', 'Échalote (2)', 'albahaca (1 atado)')).toEqual([
      'ajo',
      'albahaca 1 atado',
      'Berenjena 1',
      'Échalote 2',
      'Eneldo atado',
      'Zapallo 1 kg',
    ])
  })

  test('con el mismo nombre, primero sin unidad y después por la unidad', () => {
    expect(ordenada('Cebolla (2 kg)', 'Cebolla (300 g)', 'Cebolla (1)', 'Cebolla (1 atado)')).toEqual([
      'Cebolla 1',
      'Cebolla 1 atado',
      'Cebolla 300 g',
      'Cebolla 2 kg',
    ])
    expect(ordenada('Leche (500 ml)', 'Leche (1 l)')).toEqual(['Leche 1 l', 'Leche 500 ml'])
    expect(ordenada('Cebolla (300 g)', 'cebolla (1)')).toEqual(['cebolla 1', 'Cebolla 300 g'])
  })
})

describe('tildes', () => {
  const recetas = [
    receta('tarta', ['Zapallo (1 kg)', 'Cebolla (300 g)', 'Huevos (2)', 'Ajo']),
    receta('ensalada', ['Lechuga (1)', 'Huevos', 'Ajo']),
    receta('tortilla', ['Huevos (3)', 'Papa (1 kg)']),
    receta('pan', ['Pan (1)', 'Ajo (1)']),
  ]
  const base: Record<string, Dia> = { '2026-12-17': dia(['tarta'], ['ensalada']) }
  const items = (dias: Record<string, Dia> = base, rango = SEMANA): ItemDeCompras[] => itemsDelRango(rango, Object.entries(dias), recetas)
  const item = (texto: string, dias = base): ItemDeCompras => items(dias).find((i) => i.texto === texto)!
  const vista = (tildes: readonly TildeDeCompras[], dias = base, rango = SEMANA): string[] =>
    lineasDeLaLista(items(dias, rango), rango, tildes).map(({ item, tildado }) => (tildado ? `✓ ${item.texto}` : item.texto))

  test('el tilde guarda el rango, el ítem y lo que se veía después del nombre', () => {
    expect(tildeDe(SEMANA, item('Huevos 2 y más'))).toEqual({
      inicio: '2026-12-13',
      fin: '2026-12-19',
      item: item('Huevos 2 y más').clave,
      cantidad: '2 y más',
    })
    expect(tildeDe(SEMANA, item('Ajo')).cantidad).toBe('')
  })

  test('los tildados van al final, cada parte en orden alfabético, y al destildar vuelven a su lugar', () => {
    let tildes = tildar([], SEMANA, item('Zapallo 1 kg'))
    tildes = tildar(tildes, SEMANA, item('Cebolla 300 g'))
    expect(vista(tildes)).toEqual(['Ajo', 'Huevos 2 y más', 'Lechuga 1', '✓ Cebolla 300 g', '✓ Zapallo 1 kg'])
    tildes = destildar(tildes, SEMANA, item('Zapallo 1 kg'))
    expect(vista(tildes)).toEqual(['Ajo', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg', '✓ Cebolla 300 g'])
  })

  test('el mismo ítem en el mismo rango tiene un solo tilde: queda el último que se guardó', () => {
    const otraVez = tildar(tildar([], SEMANA, item('Ajo')), SEMANA, item('Ajo'))
    expect(otraVez).toHaveLength(1)
  })

  test('un tilde vale solo para ese rango exacto', () => {
    const tildes = tildar([], SEMANA, item('Cebolla 300 g'))
    const unDia: Rango = { inicio: f(17), fin: f(17) }
    expect(vista(tildes, base, unDia)).toEqual(['Ajo', 'Cebolla 300 g', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg'])
    const mismasFechas: Rango = { inicio: f(13), fin: f(19) }
    expect(estaTildado(item('Cebolla 300 g'), mismasFechas, tildes)).toBe(true)
  })

  test('el ítem se ve tildado solo si se ve con la cantidad que se tildó', () => {
    const tildes = tildar([], SEMANA, item('Huevos 2 y más'))
    const conTortilla = { ...base, '2026-12-19': dia(['tortilla']) }
    expect(estaTildado(items(conTortilla).find((i) => i.nombre === 'Huevos')!, SEMANA, tildes)).toBe(false)
  })

  test('se comparan nombre y unidad, no las mayúsculas con que se ven', () => {
    const tildes = tildar([], SEMANA, item('Lechuga 1'))
    const otraEnsalada = [receta('ensalada', ['lechuga (1)', 'Huevos', 'Ajo'])]
    const [lechuga] = itemsDelRango(SEMANA, [['2026-12-17', dia([], ['ensalada'])]], otraEnsalada).filter((i) => i.nombre === 'lechuga')
    expect(estaTildado(lechuga, SEMANA, tildes)).toBe(true)
  })

  describe('qué tildes quedan después de un cambio', () => {
    const queQuedan = (tildes: readonly TildeDeCompras[], dias: Record<string, Dia>): string[] =>
      tildesQueQuedan(tildes, SEMANA, items(dias)).map(({ cantidad }) => cantidad)

    test('si cambia lo que se ve después del nombre, el tilde se borra, aunque la cantidad baje', () => {
      const conTarta = { ...base, '2026-12-18': dia(['tarta']) }
      const tildes = tildar([], SEMANA, item('Cebolla 600 g', conTarta))
      expect(queQuedan(tildes, base)).toEqual([])
    })

    test('aparecer «y más» cuenta como cambio', () => {
      const soloTarta = { '2026-12-17': dia(['tarta']) }
      const tildes = tildar([], SEMANA, item('Huevos 2', soloTarta))
      expect(queQuedan(tildes, base)).toEqual([])
    })

    test('si lo que se ve no cambia, el tilde queda', () => {
      const tildes = tildar([], SEMANA, item('Cebolla 300 g'))
      expect(queQuedan(tildes, { ...base, '2026-12-19': dia(['tortilla']) })).toEqual(['300'])
    })

    test('un ítem sin cantidad queda tildado mientras siga sin cantidad, y se destilda si pasa a verse con cantidad', () => {
      const tildes = tildar([], SEMANA, item('Ajo'))
      expect(queQuedan(tildes, { ...base, '2026-12-19': dia(['ensalada']) })).toEqual([''])
      expect(queQuedan(tildes, { ...base, '2026-12-19': dia(['pan']) })).toEqual([])
    })

    test('si el ítem no está en la lista, el tilde queda, y vuelve tildado solo con la misma cantidad', () => {
      const tildes = tildar([], SEMANA, item('Lechuga 1'))
      const sinEnsalada = { '2026-12-17': dia(['tarta']) }
      expect(queQuedan(tildes, sinEnsalada)).toEqual(['1'])
      expect(vista(tildes, { ...sinEnsalada, '2026-12-18': dia([], ['ensalada']) })).toContain('✓ Lechuga 1')
    })

    test('los tildes de otros rangos no se tocan', () => {
      const otroRango: Rango = { inicio: f(1), fin: f(31) }
      const tildes = tildar([], otroRango, item('Cebolla 300 g'))
      expect(queQuedan(tildes, { '2026-12-17': dia([], ['ensalada']), '2026-12-18': dia(['tarta', 'tarta']) })).toEqual(['300'])
    })
  })

  test('cada ítem solo se tilda o se destilda, y la lista no tiene otras acciones', () => {
    const [ajo] = lineasDeLaLista([item('Ajo')], SEMANA, tildar([], SEMANA, item('Ajo')))
    const [lechuga] = lineasDeLaLista([item('Lechuga 1')], SEMANA, [])
    expect(accionesDeLaLinea(ajo)).toEqual(['destildar'])
    expect(accionesDeLaLinea(lechuga)).toEqual(['tildar'])
    expect(ACCIONES_DE_LA_LISTA).toEqual([])
  })
})
