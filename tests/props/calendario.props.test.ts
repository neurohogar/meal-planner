import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import {
  agregarALaComida,
  cambiarPersonas,
  COMIDAS,
  DIA_VACIO,
  quitarDeLaComida,
  quitarRecetaDelDia,
  validarPersonas,
  type Dia,
} from '../../src/core/dia'
import { diasDelMes, fechaDeISO, fechaISO, mesAnterior, mesSiguiente, semanasDelMes, type Fecha, type Mes } from '../../src/core/mes'

const meses = fc.record({ anio: fc.integer({ min: 1, max: 9999 }), mes: fc.integer({ min: 1, max: 12 }) }) as fc.Arbitrary<Mes>
const fechas = meses.chain((m) => fc.integer({ min: 1, max: diasDelMes(m).length }).map((dia): Fecha => ({ ...m, dia })))
const ids = fc.string({ minLength: 1, maxLength: 4 })
const comidas = fc.constantFrom(...COMIDAS)
const personas = fc.option(fc.integer({ min: 1, max: 50 }), { nil: null })
const unaComida = fc.record({ recetas: fc.uniqueArray(ids, { maxLength: 5 }), personas })
const dias = fc.record({ almuerzo: unaComida, cena: unaComida }) as fc.Arbitrary<Dia>

describe('la grilla del mes', () => {
  it('tiene de 4 a 6 semanas de 7 lugares y cada día del mes aparece una vez y en orden', async () => {
    await fc.assert(
      fc.property(meses, (m) => {
        const semanas = semanasDelMes(m)
        expect(semanas.length).toBeGreaterThanOrEqual(4)
        expect(semanas.length).toBeLessThanOrEqual(6)
        for (const s of semanas) expect(s).toHaveLength(7)
        const numeros = semanas.flat().filter((n): n is number => n !== null)
        expect(numeros).toEqual(diasDelMes(m).map((f) => f.dia))
      }),
    )
  })

  it('el 1 cae en la columna del día de la semana que dice el calendario (domingo primero)', async () => {
    await fc.assert(
      fc.property(fc.integer({ min: 1900, max: 2200 }), fc.integer({ min: 1, max: 12 }), (anio, mes) => {
        const columna = semanasDelMes({ anio, mes })[0].indexOf(1)
        expect(columna).toBe(new Date(Date.UTC(anio, mes - 1, 1)).getUTCDay())
      }),
    )
  })

  it('la cantidad de días coincide con la del calendario real', async () => {
    await fc.assert(
      fc.property(fc.integer({ min: 1900, max: 2200 }), fc.integer({ min: 1, max: 12 }), (anio, mes) => {
        expect(diasDelMes({ anio, mes })).toHaveLength(new Date(Date.UTC(anio, mes, 0)).getUTCDate())
      }),
    )
  })
})

describe('navegación entre meses', () => {
  it('▶ y ◀ se deshacen en los dos sentidos', async () => {
    await fc.assert(
      fc.property(meses, (m) => {
        expect(mesAnterior(mesSiguiente(m))).toEqual(m)
        expect(mesSiguiente(mesAnterior(m))).toEqual(m)
      }),
    )
  })

  it('el mes de llegada siempre va de 1 a 12', async () => {
    await fc.assert(
      fc.property(meses, (m) => {
        for (const otro of [mesSiguiente(m), mesAnterior(m)]) {
          expect(otro.mes).toBeGreaterThanOrEqual(1)
          expect(otro.mes).toBeLessThanOrEqual(12)
        }
      }),
    )
  })
})

describe('fechas en texto', () => {
  it('fechaDeISO deshace a fechaISO', async () => {
    await fc.assert(fc.property(fechas, (f) => { expect(fechaDeISO(fechaISO(f))).toEqual(f) }))
  })

  it('el texto ordena como las fechas', async () => {
    await fc.assert(
      fc.property(fechas, fechas, (a, b) => {
        const porFecha = a.anio - b.anio || a.mes - b.mes || a.dia - b.dia
        expect(Math.sign(fechaISO(a).localeCompare(fechaISO(b)))).toBe(Math.sign(porFecha))
      }),
    )
  })
})

describe('las comidas de un día', () => {
  it('agregar dos veces la misma receta es lo mismo que agregarla una', async () => {
    await fc.assert(
      fc.property(dias, comidas, ids, (d, c, id) => {
        const una = agregarALaComida(d, c, id)
        expect(agregarALaComida(una, c, id)).toEqual(una)
      }),
    )
  })

  it('agregar deja la receta al final si era nueva, no reordena y no toca la otra comida', async () => {
    await fc.assert(
      fc.property(dias, comidas, ids, (d, c, id) => {
        const nuevo = agregarALaComida(d, c, id)
        const antes = d[c].recetas
        expect(nuevo[c].recetas).toEqual(antes.includes(id) ? antes : [...antes, id])
        const otra = COMIDAS.find((x) => x !== c)!
        expect(nuevo[otra]).toEqual(d[otra])
      }),
    )
  })

  it('quitar saca solo esa receta, en orden, y es idempotente', async () => {
    await fc.assert(
      fc.property(dias, comidas, ids, (d, c, id) => {
        const q = quitarDeLaComida(d, c, id)
        expect(q[c].recetas).toEqual(d[c].recetas.filter((x) => x !== id))
        expect(q[c].personas).toBe(d[c].personas)
        expect(quitarDeLaComida(q, c, id)).toEqual(q)
      }),
    )
  })

  it('quitar una receta del día la saca de las dos comidas y no toca las personas', async () => {
    await fc.assert(
      fc.property(dias, ids, (d, id) => {
        const q = quitarRecetaDelDia(d, id)
        for (const c of COMIDAS) {
          expect(q[c].recetas).not.toContain(id)
          expect(q[c].personas).toBe(d[c].personas)
        }
      }),
    )
  })

  it('cambiar las personas no toca las recetas y la última escritura manda', async () => {
    await fc.assert(
      fc.property(dias, comidas, personas, personas, (d, c, p, q) => {
        const una = cambiarPersonas(d, c, p)
        expect(una[c].recetas).toEqual(d[c].recetas)
        expect(cambiarPersonas(una, c, q)).toEqual(cambiarPersonas(d, c, q))
      }),
    )
  })

  it('el día vacío no cambia al quitar algo que no tiene', async () => {
    await fc.assert(fc.property(comidas, ids, (c, id) => { expect(quitarDeLaComida(DIA_VACIO, c, id)).toEqual(DIA_VACIO) }))
  })
})

describe('validarPersonas', () => {
  it('acepta los enteros de 1 a 50 y devuelve ese número', async () => {
    await fc.assert(
      fc.property(fc.integer({ min: 1, max: 50 }), (n) => {
        expect(validarPersonas(String(n))).toEqual({ ok: true, personas: n })
      }),
    )
  })

  it('rechaza los enteros fuera de rango', async () => {
    await fc.assert(
      fc.property(fc.oneof(fc.integer({ min: -1000, max: 0 }), fc.integer({ min: 51, max: 100000 })), (n) => {
        expect(validarPersonas(String(n)).ok).toBe(false)
      }),
    )
  })

  it('un campo en blanco es vacío', async () => {
    await fc.assert(fc.property(fc.stringMatching(/^[ \t]*$/), (b) => { expect(validarPersonas(b)).toEqual({ ok: true, personas: null }) }))
  })

  it('o es válido y en rango, o trae un error', async () => {
    await fc.assert(
      fc.property(fc.string(), (t) => {
        const r = validarPersonas(t)
        if (r.ok) expect(r.personas === null || (Number.isInteger(r.personas) && r.personas >= 1 && r.personas <= 50)).toBe(true)
        else expect(r.error.length).toBeGreaterThan(0)
      }),
    )
  })
})
