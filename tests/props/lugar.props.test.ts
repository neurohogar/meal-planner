import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { escribirCampo, formularioNuevo } from '../../src/core/formulario'
import {
  atrasQuedaParaElNavegador,
  pantallaAnterior,
  pantallasHasta,
  primerError,
  queHaceElAtras,
  type Lugar,
  type SituacionDelAtras,
} from '../../src/core/lugar'
import type { CampoDeFila, CampoDeReceta, ErroresDeReceta, FilaEscrita } from '../../src/core/receta'

const PASOS_DE_LA_RESERVA = 5

const fechas = fc.record({ anio: fc.integer({ min: 2000, max: 2100 }), mes: fc.integer({ min: 1, max: 12 }), dia: fc.integer({ min: 1, max: 28 }) })
const lugares: fc.Arbitrary<Lugar> = fc.oneof(
  fc.constantFrom<Lugar>(
    { pantalla: 'entrada' },
    { pantalla: 'sin-grupo' },
    { pantalla: 'crear-grupo' },
    { pantalla: 'receta-nueva' },
    { pantalla: 'calendario' },
    { pantalla: 'recetas' },
    { pantalla: 'compras' },
  ),
  fc.constantFrom('calendario', 'recetas', 'compras', null).map((pestanaAnterior): Lugar => ({ pantalla: 'grupo', pestanaAnterior })),
  fechas.map((fecha): Lugar => ({ pantalla: 'dia', fecha })),
  fc.tuple(fc.constantFrom('receta', 'editar' as const), fc.string(), fc.option(fechas, { nil: null })).map(
    ([pantalla, recetaId, dia]): Lugar => ({ pantalla, recetaId, dia }),
  ),
  fechas.map((dia): Lugar => ({ pantalla: 'crear-desde-el-buscador', dia })),
)

const comidas = fc.option(fc.constantFrom('almuerzo', 'cena' as const), { nil: null })
const situaciones: fc.Arbitrary<SituacionDelAtras> = fc.record({
  lugar: lugares,
  ocupado: fc.boolean(),
  hayPregunta: fc.boolean(),
  buscadorDelDia: comidas,
  formulario: fc.option(fc.string().map((n) => escribirCampo(formularioNuevo(), 'nombre', n)), { nil: null }),
})

describe('pantallaAnterior', async () => {
  it('desde cualquier lugar, repetirla llega a una pantalla sin anterior en pocos pasos, dentro de la reserva del historial', async () => {
    await fc.assert(
      fc.property(lugares, (lugar) => {
        let actual: Lugar | null = lugar
        let pasos = 0
        while (actual && pasos <= PASOS_DE_LA_RESERVA) {
          const anterior = pantallaAnterior(actual)
          if (!anterior) break
          actual = anterior
          pasos++
        }
        expect(pasos).toBeLessThanOrEqual(PASOS_DE_LA_RESERVA)
        expect(pantallaAnterior(actual as Lugar)).toBeNull()
      }),
    )
  })

  it('la pantalla anterior nunca es la misma pantalla', async () => {
    await fc.assert(
      fc.property(lugares, (lugar) => {
        expect(pantallaAnterior(lugar)?.pantalla).not.toBe(lugar.pantalla)
      }),
    )
  })
})

describe('pantallasHasta', async () => {
  it('cuando hay camino, empieza en desde y cada una es la anterior de la que le sigue', async () => {
    await fc.assert(
      fc.property(lugares, lugares, (desde, hasta) => {
        const cerradas = pantallasHasta(desde, hasta)
        if (!cerradas) return
        expect(cerradas[0]).toEqual(desde)
        cerradas.slice(1).forEach((l, i) => expect(l).toEqual(pantallaAnterior(cerradas[i])))
        expect(pantallaAnterior(cerradas[cerradas.length - 1])?.pantalla).toBe(hasta.pantalla)
      }),
    )
  })
})

describe('pantallasHasta, hacia una pantalla de atrás', () => {
  it('desde una pantalla que no es pestaña, cada anterior hasta la pestaña se alcanza cerrando las que hay en el medio', async () => {
    await fc.assert(
      fc.property(lugares, fc.nat(5), (desde, k) => {
        const camino: Lugar[] = [desde]
        const esTab = (l: Lugar) => ['calendario', 'recetas', 'compras', 'grupo'].includes(l.pantalla)
        for (let a = pantallaAnterior(desde); a && camino.length < 10; a = pantallaAnterior(a)) {
          camino.push(a)
          if (esTab(a)) break
        }
        const hasta = camino[Math.min(k + 1, camino.length - 1)]
        const cerradas = pantallasHasta(desde, hasta)
        const esPestana = ['calendario', 'recetas', 'compras', 'grupo'].includes(desde.pantalla)
        if (esPestana || hasta === desde) {
          expect(cerradas).toBeNull()
          return
        }
        expect(cerradas).toEqual(camino.slice(0, camino.indexOf(hasta)))
      }),
    )
  })
})

describe('el atrás', async () => {
  it('queda para el navegador si y solo si la app no tiene nada que hacer con él', async () => {
    await fc.assert(
      fc.property(situaciones, (s) => {
        expect(atrasQuedaParaElNavegador(s)).toBe(queHaceElAtras(s).tipo === 'salir')
      }),
    )
  })

  it('ocupado no hace nada; si no, la pregunta abierta y el buscador tienen prioridad sobre volver', async () => {
    await fc.assert(
      fc.property(situaciones, (s) => {
        const tipo = queHaceElAtras(s).tipo
        if (s.ocupado) expect(tipo).toBe('nada')
        else if (s.hayPregunta) expect(tipo).toBe('cerrar-pregunta')
        else if (s.buscadorDelDia) expect(tipo).toBe('cerrar-buscador')
      }),
    )
  })

  it('sale solo donde no hay pantalla anterior, y vuelve exactamente a la anterior', async () => {
    await fc.assert(
      fc.property(situaciones, (s) => {
        const atras = queHaceElAtras({ ...s, ocupado: false, hayPregunta: false, buscadorDelDia: null, formulario: null })
        const anterior = pantallaAnterior(s.lugar)
        expect(atras).toEqual(anterior ? { tipo: 'volver', a: anterior } : { tipo: 'salir' })
      }),
    )
  })
})

describe('primerError', async () => {
  const CAMPOS: CampoDeReceta[] = ['nombre', 'porciones', 'carbohidratosPorPorcion', 'nota']
  const CAMPOS_DE_FILA: CampoDeFila[] = ['nombre', 'cantidad', 'unidad']
  const filas = fc
    .uniqueArray(fc.integer({ min: 0, max: 6 }), { maxLength: 5 })
    .map((ns): FilaEscrita[] => ns.map((n) => ({ clave: `f${n}`, origen: null, nombre: '', cantidad: '', unidad: '' }) as FilaEscrita))
  const conErrores = filas.chain((fs) =>
    fc.record({
      fs: fc.constant(fs),
      campos: fc.subarray(CAMPOS),
      deFilas: fc.array(fc.record({ i: fc.integer({ min: 0, max: 6 }), campos: fc.subarray(CAMPOS_DE_FILA) }), { maxLength: 6 }),
    }),
  )
  const armar = (c: { fs: FilaEscrita[]; campos: CampoDeReceta[]; deFilas: { i: number; campos: CampoDeFila[] }[] }) => {
    const errores: ErroresDeReceta = { campos: {}, filas: {} }
    for (const campo of c.campos) errores.campos[campo] = 'mal'
    for (const { i, campos } of c.deFilas) {
      const fila = c.fs[i]
      if (fila) for (const campo of campos) (errores.filas[fila.clave] ??= {})[campo] = 'mal'
    }
    return errores
  }
  /** Todos los lugares con error, en el orden del formulario. */
  const enOrden = (errores: ErroresDeReceta, fs: FilaEscrita[]): string[] => [
    ...(errores.campos.nombre ? ['campo:nombre'] : []),
    ...fs.flatMap((f) => CAMPOS_DE_FILA.filter((c) => errores.filas[f.clave]?.[c]).map((c) => `fila:${f.clave}:${c}`)),
    ...CAMPOS.slice(1).filter((c) => errores.campos[c]).map((c) => `campo:${c}`),
  ]

  it('devuelve un campo que tiene error y ninguno anterior lo tiene; null solo sin errores', async () => {
    await fc.assert(
      fc.property(conErrores, (c) => {
        const errores = armar(c)
        const foco = primerError(errores, c.fs)
        const todos = enOrden(errores, c.fs)
        if (!foco) {
          expect(todos).toEqual([])
          return
        }
        const clave = foco.en === 'campo' ? `campo:${foco.campo}` : foco.en === 'fila' ? `fila:${foco.clave}:${foco.campo}` : 'otro'
        expect(clave).toBe(todos[0])
      }),
    )
  })
})
