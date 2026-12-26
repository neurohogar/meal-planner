import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { ajustar, CERO, cantidadExacta, sumar, textoDeCantidadExacta } from '../../src/core/cantidad-exacta'
import {
  itemsDelRango,
  lineasDeLaLista,
  periodoDeLosTildes,
  tildar,
  tildeDe,
  tildesQueQuedan,
  tildesQueQuedanEnTodosLosRangos,
  type RecetaDeCompras,
  type TildeDeCompras,
} from '../../src/core/compras'
import { DIA_VACIO, type Dia } from '../../src/core/dia'
import { diaDeLaSemana, diasDelMes, fechaISO, sumarDias, type Fecha, type Mes } from '../../src/core/mes'
import { elegirFechas, rangoDe, textoDelRango } from '../../src/core/rango'

const meses = fc.record({ anio: fc.integer({ min: 1900, max: 2200 }), mes: fc.integer({ min: 1, max: 12 }) }) as fc.Arbitrary<Mes>
const fechas = meses.chain((m) => fc.integer({ min: 1, max: diasDelMes(m).length }).map((dia): Fecha => ({ ...m, dia })))
const cantidades = fc.integer({ min: 1, max: 100000 }).chain((n) => fc.integer({ min: 0, max: 3 }).map((d) => n / 10 ** d))
const exactas = cantidades.map(cantidadExacta)
const enteros = fc.integer({ min: 1, max: 50 })

describe('cantidades exactas', () => {
  it('la suma es conmutativa y asociativa, y CERO es neutro', async () => {
    await fc.assert(
      fc.property(exactas, exactas, exactas, (a, b, c) => {
        expect(sumar(a, b)).toEqual(sumar(b, a))
        expect(sumar(sumar(a, b), c)).toEqual(sumar(a, sumar(b, c)))
        expect(sumar(a, CERO)).toEqual(a)
      }),
    )
  })

  it('ajustar por p/q y después por q/p devuelve la cantidad original', async () => {
    await fc.assert(
      fc.property(exactas, enteros, enteros, (a, p, q) => {
        expect(ajustar(ajustar(a, p, q), q, p)).toEqual(a)
      }),
    )
  })

  it('se muestra con a lo sumo 2 decimales, con coma, sin ceros de más y nunca como «0»', async () => {
    await fc.assert(
      fc.property(exactas, enteros, enteros, (a, p, q) => {
        const texto = textoDeCantidadExacta(ajustar(a, p, q))
        expect(texto).toMatch(/^\d+(,\d{1,2})?$/)
        expect(texto).not.toMatch(/,\d*0$/)
        expect(Number(texto.replace(',', '.'))).toBeGreaterThan(0)
      }),
    )
  })

  it('un decimal de hasta 2 cifras se ve igual que se escribió', async () => {
    await fc.assert(
      fc.property(fc.integer({ min: 1, max: 1000000 }), (centesimos) => {
        const texto = textoDeCantidadExacta(cantidadExacta(centesimos / 100))
        expect(Number(texto.replace(',', '.'))).toBeCloseTo(centesimos / 100, 10)
      }),
    )
  })
})

describe('los rangos', () => {
  it('«Esta semana» va de domingo a sábado y contiene hoy; la siguiente empieza el domingo que sigue', async () => {
    await fc.assert(
      fc.property(fechas, (hoy) => {
        const { inicio, fin } = rangoDe('esta-semana', hoy)
        expect(diaDeLaSemana(inicio)).toBe(0)
        expect(diaDeLaSemana(fin)).toBe(6)
        expect(fechaISO(inicio) <= fechaISO(hoy) && fechaISO(hoy) <= fechaISO(fin)).toBe(true)
        expect(fechaISO(sumarDias(inicio, 6))).toBe(fechaISO(fin))
        expect(rangoDe('semana-que-viene', hoy).inicio).toEqual(sumarDias(inicio, 7))
      }),
    )
  })

  it('«Este mes» cubre del 1 al último día del mes de hoy', async () => {
    await fc.assert(
      fc.property(fechas, (hoy) => {
        const { inicio, fin } = rangoDe('este-mes', hoy)
        const dias = diasDelMes(hoy)
        expect(inicio).toEqual(dias[0])
        expect(fin).toEqual(dias[dias.length - 1])
      }),
    )
  })

  it('«Elegir fechas» acepta inicio ≤ fin (también un día) y rechaza el resto', async () => {
    await fc.assert(
      fc.property(fechas, fechas, (a, b) => {
        const r = elegirFechas(a, b)
        expect(r.ok).toBe(fechaISO(a) <= fechaISO(b))
        if (r.ok) expect(textoDelRango(r.rango)).toMatch(/^Del \d+/)
      }),
    )
  })
})

const nombres = fc.constantFrom('Huevos', 'huevos ', 'HUEVOS', 'Ajo', 'Cebolla', 'Pan', 'Álamo', 'Zanahoria')
const unidades = fc.constantFrom(null, 'g', 'G', 'kg')
const ingredientes = fc.record({ nombre: nombres, cantidad: fc.option(cantidades, { nil: null }), unidad: unidades })
const recetas = fc
  .array(fc.record({ ingredientes: fc.array(ingredientes, { maxLength: 4 }), porciones: fc.option(enteros, { nil: null }) }), {
    minLength: 1,
    maxLength: 4,
  })
  .map((rs): RecetaDeCompras[] => rs.map((r, i) => ({ id: String(i), ...r }) as RecetaDeCompras))
const diasPara = (rs: RecetaDeCompras[]) => {
  const comida = fc.record({ recetas: fc.subarray(rs.map((r) => r.id)), personas: fc.option(enteros, { nil: null }) })
  return fc.array(fc.record({ almuerzo: comida, cena: comida }) as fc.Arbitrary<Dia>, { maxLength: 7 })
}
const escenario = recetas.chain((rs) => diasPara(rs).map((ds) => ({ rs, ds })))
const HOY: Fecha = { anio: 2026, mes: 12, dia: 17 }
const SEMANA = rangoDe('esta-semana', HOY)
const SIGUIENTE = rangoDe('semana-que-viene', HOY)
const enLaSemana = (ds: Dia[]): [string, Dia][] => ds.map((d, i) => [fechaISO(sumarDias(SEMANA.inicio, i)), d])

describe('la lista de compras', () => {
  it('cada clave aparece una vez y el orden es alfabético por nombre', async () => {
    await fc.assert(
      fc.property(escenario, ({ rs, ds }) => {
        const items = itemsDelRango(SEMANA, enLaSemana(ds), rs)
        expect(new Set(items.map((i) => i.clave)).size).toBe(items.length)
        const vistos = items.map((i) => i.nombre.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, ''))
        expect(vistos).toEqual([...vistos].sort((a, b) => a.localeCompare(b, 'es')))
      }),
    )
  })

  it('sin comidas o sin recetas en los días no hay ítems', async () => {
    await fc.assert(
      fc.property(recetas, (rs) => {
        expect(itemsDelRango(SEMANA, [], rs)).toEqual([])
        expect(itemsDelRango(SEMANA, [['2026-12-17', DIA_VACIO]], rs)).toEqual([])
      }),
    )
  })

  it('el total de un ítem es la suma de sus partes: la misma receta en dos comidas suma dos veces', async () => {
    await fc.assert(
      fc.property(cantidades, (c) => {
        const receta = { id: 'r', porciones: null, ingredientes: [{ nombre: 'Pan', cantidad: c, unidad: 'g' }] } as unknown as RecetaDeCompras
        const comida = { recetas: ['r'], personas: null }
        const dos = itemsDelRango(SEMANA, [['2026-12-17', { almuerzo: comida, cena: comida }]], [receta])
        expect(dos).toHaveLength(1)
        expect(dos[0]!.cantidad).toBe(textoDeCantidadExacta(sumar(cantidadExacta(c), cantidadExacta(c))))
      }),
    )
  })

  it('las líneas tienen todos los ítems, los pendientes antes que los tildados', async () => {
    await fc.assert(
      fc.property(escenario, fc.array(fc.boolean(), { maxLength: 30 }), ({ rs, ds }, marcas) => {
        const items = itemsDelRango(SEMANA, enLaSemana(ds), rs)
        const tildes = items.reduce<TildeDeCompras[]>((t, item, i) => (marcas[i] ? tildar(t, SEMANA, item) : t), [])
        const lineas = lineasDeLaLista(items, SEMANA, tildes)
        expect(lineas.map((l) => l.item.clave).sort()).toEqual(items.map((i) => i.clave).sort())
        const primero = lineas.findIndex((l) => l.tildado)
        if (primero >= 0) expect(lineas.slice(primero).every((l) => l.tildado)).toBe(true)
      }),
    )
  })
})

describe('los tildes', () => {
  const casos = escenario.chain(({ rs, ds }) => diasPara(rs).map((despues) => ({ rs, antes: ds, despues })))

  it('tildesQueQuedan es idempotente, nunca agrega y conserva los que ven la misma cantidad', async () => {
    await fc.assert(
      fc.property(casos, ({ rs, antes, despues }) => {
        const itemsAntes = itemsDelRango(SEMANA, enLaSemana(antes), rs)
        const tildes = itemsAntes.reduce<TildeDeCompras[]>((t, item) => tildar(t, SEMANA, item), [])
        const itemsDespues = itemsDelRango(SEMANA, enLaSemana(despues), rs)
        const quedan = tildesQueQuedan(tildes, SEMANA, itemsDespues)
        expect(tildesQueQuedan(quedan, SEMANA, itemsDespues)).toEqual(quedan)
        for (const t of quedan) expect(tildes).toContain(t)
        const ahora = new Map(itemsDespues.map((i) => [i.clave, i.cantidad]))
        for (const item of itemsAntes) {
          if (ahora.get(item.clave) === item.cantidad) expect(quedan).toContainEqual(tildeDe(SEMANA, item))
        }
      }),
    )
  })

  it('no toca los tildes de otros rangos', async () => {
    await fc.assert(
      fc.property(escenario, ({ rs, ds }) => {
        const tildes = itemsDelRango(SEMANA, enLaSemana(ds), rs).map((i) => tildeDe(SIGUIENTE, i))
        expect(tildesQueQuedan(tildes, SEMANA, [])).toEqual(tildes)
      }),
    )
  })

  it('revisar todos los rangos es idempotente, no agrega y el período cubre todos los tildes', async () => {
    await fc.assert(
      fc.property(casos, ({ rs, antes, despues }) => {
        const tildes = [
          ...itemsDelRango(SEMANA, enLaSemana(antes), rs).map((i) => tildeDe(SEMANA, i)),
          ...itemsDelRango(SIGUIENTE, enLaSemana(antes), rs).map((i) => tildeDe(SIGUIENTE, i)),
        ]
        const dias = enLaSemana(despues)
        const quedan = tildesQueQuedanEnTodosLosRangos(tildes, dias, rs)
        expect(tildesQueQuedanEnTodosLosRangos(quedan, dias, rs)).toEqual(quedan)
        for (const t of quedan) expect(tildes).toContain(t)
        const periodo = periodoDeLosTildes(tildes)
        if (tildes.length === 0) expect(periodo).toBeNull()
        else {
          for (const t of tildes) {
            expect(fechaISO(periodo!.inicio) <= t.inicio).toBe(true)
            expect(t.fin <= fechaISO(periodo!.fin)).toBe(true)
          }
        }
      }),
    )
  })
})
