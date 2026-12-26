import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { tildeDe, type AccionDeCompras, type ItemDeCompras, type TildeDeCompras } from '../../src/core/compras'
import { DIA_VACIO } from '../../src/core/dia'
import { diasDelMes, fechaISO, sumarDias, type Fecha, type Mes } from '../../src/core/mes'
import { rangoDe, type Rango } from '../../src/core/rango'
import {
  anotarPendiente,
  estaGuardadoElRango,
  fechasDelRango,
  guardarDias,
  loGuardadoSigue,
  periodoParaGuardar,
  sePuedenMandarLosPendientes,
  tildesAlMandar,
  tildesConPendientes,
  type DiasGuardados,
  type TildePendiente,
} from '../../src/core/sin-conexion'

const meses = fc.record({ anio: fc.integer({ min: 1900, max: 2200 }), mes: fc.integer({ min: 1, max: 12 }) }) as fc.Arbitrary<Mes>
const fechas = meses.chain((m) => fc.integer({ min: 1, max: diasDelMes(m).length }).map((dia): Fecha => ({ ...m, dia })))
const rangos = fc
  .tuple(fechas, fc.integer({ min: 0, max: 60 }))
  .map(([inicio, largo]): Rango => ({ inicio, fin: sumarDias(inicio, largo) }))

const claves = fc.constantFrom('a', 'b', 'c')
const cantidades = fc.constantFrom('', '1', '2 y más')
const items = fc
  .record({ clave: claves, cantidad: cantidades })
  .map(({ clave, cantidad }): ItemDeCompras => ({ clave, nombre: clave, unidad: null, cantidad, texto: clave }))
// Pocos rangos distintos, para que los pendientes se pisen entre sí.
const rangosChicos = fc
  .constantFrom(0, 1, 2)
  .map((n): Rango => ({ inicio: { anio: 2026, mes: 12, dia: 1 + n }, fin: { anio: 2026, mes: 12, dia: 10 } }))
const acciones = fc.constantFrom<AccionDeCompras>('tildar', 'destildar')
const hechos = fc.array(fc.tuple(acciones, rangosChicos, items), { maxLength: 12 })

const anotar = (hecho: readonly (readonly [AccionDeCompras, Rango, ItemDeCompras])[]): TildePendiente[] =>
  hecho.reduce<TildePendiente[]>((acc, [accion, rango, item]) => anotarPendiente(acc, accion, rango, item), [])
const tildesDelGrupo = fc.array(
  fc.tuple(rangosChicos, items).map(([r, i]): TildeDeCompras => tildeDe(r, i)),
  { maxLength: 8 },
)

describe('tildes pendientes', () => {
  it('queda a lo sumo un pendiente por ítem y rango, y es el último que se hizo', async () => {
    await fc.assert(
      fc.property(hechos, (hecho) => {
        const pendientes = anotar(hecho)
        const vistos = pendientes.map((p) => `${p.inicio}|${p.fin}|${p.item}`)
        expect(new Set(vistos).size).toBe(vistos.length)
        for (const p of pendientes) {
          const ultimo = hecho.filter(([, r, i]) => i.clave === p.item && fechaISO(r.inicio) === p.inicio).at(-1)!
          expect(p.accion).toBe(ultimo[0])
          expect(p.cantidad).toBe(ultimo[2].cantidad)
        }
      }),
    )
  })

  it('sin pendientes los tildes no cambian, y aplicar los pendientes dos veces es lo mismo que una', async () => {
    await fc.assert(
      fc.property(tildesDelGrupo, hechos, (tildes, hecho) => {
        expect(tildesConPendientes(tildes, [])).toEqual(tildes)
        const pendientes = anotar(hecho)
        const una = tildesConPendientes(tildes, pendientes)
        expect(tildesConPendientes(una, pendientes)).toEqual(una)
      }),
    )
  })

  it('un ítem tildado al final se ve tildado, y uno destildado, no', async () => {
    await fc.assert(
      fc.property(tildesDelGrupo, hechos, (tildes, hecho) => {
        const pendientes = anotar(hecho)
        const vistos = tildesConPendientes(tildes, pendientes)
        for (const p of pendientes) {
          const esta = vistos.some((t) => t.inicio === p.inicio && t.fin === p.fin && t.item === p.item)
          expect(esta).toBe(p.accion === 'tildar')
        }
      }),
    )
  })

  it('al mandar, un ítem que no está en la lista conserva su tilde: sin días ni recetas queda lo mismo que se veía', async () => {
    await fc.assert(
      fc.property(tildesDelGrupo, hechos, (tildes, hecho) => {
        const pendientes = anotar(hecho)
        expect(tildesAlMandar(tildes, pendientes, [], [])).toEqual(tildesConPendientes(tildes, pendientes))
      }),
    )
  })
})

describe('lo guardado', () => {
  const diasGuardados = fc
    .array(fechas, { maxLength: 20 })
    .map((lista): DiasGuardados => Object.fromEntries(lista.map((f) => [fechaISO(f), DIA_VACIO])))

  it('después de guardar un periodo, él y todos sus subrangos están guardados, y lo demás no cambia', async () => {
    await fc.assert(
      fc.property(diasGuardados, rangos, fc.nat(60), fc.nat(60), (previos, periodo, a, b) => {
        const despues = guardarDias(previos, periodo, [])
        const todas = [...fechasDelRango(periodo)]
        expect(estaGuardadoElRango(periodo, despues)).toBe(true)
        const desde = Math.min(a, b, todas.length - 1)
        const hasta = Math.min(Math.max(a, b), todas.length - 1)
        const sub: Rango = { inicio: sumarDias(periodo.inicio, desde), fin: sumarDias(periodo.inicio, hasta) }
        expect(estaGuardadoElRango(sub, despues)).toBe(true)
        for (const [fecha, dia] of Object.entries(previos)) if (!todas.includes(fecha)) expect(despues[fecha]).toBe(dia)
      }),
    )
  })

  it('guardar dos veces lo mismo es guardar una vez', async () => {
    await fc.assert(
      fc.property(diasGuardados, rangos, (previos, periodo) => {
        const una = guardarDias(previos, periodo, [])
        expect(guardarDias(una, periodo, [])).toEqual(una)
      }),
    )
  })

  it('el periodo para guardar incluye siempre esta semana, la que viene y este mes', async () => {
    await fc.assert(
      fc.property(fechas, (hoy) => {
        const guardados = guardarDias({}, periodoParaGuardar(hoy), [])
        for (const opcion of ['esta-semana', 'semana-que-viene', 'este-mes'] as const) {
          expect(estaGuardadoElRango(rangoDe(opcion, hoy), guardados)).toBe(true)
        }
      }),
    )
  })
})

describe('cuándo se borra lo guardado', () => {
  it('si se pueden mandar los pendientes, lo guardado sigue', async () => {
    await fc.assert(
      fc.property(
        fc.constantFrom('p1', 'p2'),
        fc.constantFrom('g1', 'g2'),
        fc.constantFrom('p1', 'p2', null),
        fc.boolean(),
        fc.constantFrom('g1', 'g2', null, undefined),
        (personaId, grupoId, persona, sesionSirve, grupo) => {
          const dueno = { personaId, grupoId }
          const situacion = { personaId: persona, sesionSirve, grupoId: grupo }
          if (sePuedenMandarLosPendientes(dueno, situacion)) expect(loGuardadoSigue(dueno, situacion)).toBe(true)
        },
      ),
    )
  })
})
