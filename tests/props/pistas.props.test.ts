import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { hayComidaElegida, itemsDelRango, mensajeDeLaLista, type RecetaDeCompras } from '../../src/core/compras'
import { DIA_VACIO, mensajeDelBuscador, type Dia } from '../../src/core/dia'
import { diasDelMes, fechaISO, type Fecha } from '../../src/core/mes'
import { pistaDelCalendario, pistaDelGrupo, sinRecetasSabido, type RecetasConocidas } from '../../src/core/pistas'
import type { Rango } from '../../src/core/rango'
import { mensajeDeLista } from '../../src/core/receta'
import { RECETAS_SIN_INGREDIENTES, SIN_COMIDAS_EN_EL_RANGO } from '../../src/core/textos'

const receta = (id: string): RecetaDeCompras & { nombre: string } => ({
  id,
  nombre: id,
  porciones: null,
  ingredientes: [{ id: `${id}-i`, nombre: 'sal', cantidad: 1, unidad: '' }],
})
const conocidas = fc.record({
  recetas: fc.array(fc.constant(receta('a')), { maxLength: 3 }),
  sabidas: fc.boolean(),
  conConexion: fc.boolean(),
})

describe('pistas', () => {
  it('se ven solo si las recetas se saben, no hay ninguna y hay conexión; y la del calendario coincide con la del grupo', async () => {
    await fc.assert(
      fc.property(conocidas, (c: RecetasConocidas<unknown>) => {
        const visible = c.sabidas && c.recetas.length === 0 && c.conConexion
        expect(pistaDelGrupo(c) !== null).toBe(visible)
        expect(pistaDelCalendario(c) !== null).toBe(visible)
        expect(sinRecetasSabido(c)).toBe(c.sabidas && c.recetas.length === 0)
      }),
    )
  })

  it('mientras no se sabe si hay recetas, ni la lista ni el buscador dicen nada', async () => {
    await fc.assert(
      fc.property(fc.boolean(), fc.string({ maxLength: 8 }), (conConexion, buscado) => {
        const c = { recetas: [], sabidas: false, conConexion }
        expect(mensajeDeLista(c, buscado)).toBeNull()
        expect(mensajeDelBuscador(c, { recetas: [], personas: null }, buscado)).toBeNull()
      }),
    )
  })
})

const fecha: Fecha = { anio: 2026, mes: 3, dia: 10 }
const rango: Rango = { inicio: fecha, fin: fecha }
const diaConIds = (almuerzo: string[], cena: string[]): Dia => ({
  ...DIA_VACIO,
  almuerzo: { recetas: almuerzo, personas: null },
  cena: { recetas: cena, personas: null },
})

describe('mensaje de Compras', () => {
  const ids = fc.array(fc.constantFrom('a', 'b', 'inexistente'), { maxLength: 3 })
  it('es null si y solo si hay ítems, y si no depende de si hay comida con recetas en el rango', async () => {
    await fc.assert(
      fc.property(ids, ids, fc.integer({ min: 0, max: 2 }), fc.option(fc.integer({ min: 1, max: 50 })), (almuerzo, cena, sinIngredientes, personas) => {
        const recetas = [receta('a'), receta('b')].map((r, i) => (i < sinIngredientes ? { ...r, ingredientes: [] } : r))
        const dia = diaConIds(almuerzo, cena)
        dia.almuerzo.personas = personas
        const dias = [[fechaISO(fecha), dia]] as const
        const items = itemsDelRango(rango, dias, recetas)
        const elegida = hayComidaElegida(rango, dias, recetas)
        const mensaje = mensajeDeLaLista(items, elegida)
        expect(mensaje === null).toBe(items.length > 0)
        if (mensaje !== null) expect(mensaje).toBe(elegida ? RECETAS_SIN_INGREDIENTES : SIN_COMIDAS_EN_EL_RANGO)
        expect(elegida).toBe([...almuerzo, ...cena].some((id) => id === 'a' || id === 'b'))
      }),
    )
  })

  it('Personas sin recetas no cuenta como comida elegida, ni un día fuera del rango', async () => {
    await fc.assert(
      fc.property(fc.integer({ min: 1, max: 50 }), fc.integer({ min: 1, max: diasDelMes({ anio: 2026, mes: 3 }).length }), (personas, d) => {
        fc.pre(d !== fecha.dia)
        const vacioConPersonas: Dia = { ...DIA_VACIO, almuerzo: { recetas: [], personas }, cena: { recetas: [], personas } }
        const dias = [
          [fechaISO(fecha), vacioConPersonas],
          [fechaISO({ ...fecha, dia: d }), diaConIds(['a'], ['a'])],
        ] as const
        expect(hayComidaElegida(rango, dias, [receta('a')])).toBe(false)
      }),
    )
  })
})
