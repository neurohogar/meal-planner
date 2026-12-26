import { describe, expect, it } from 'vitest'
import { pantallasHasta, type Lugar } from '../../src/core/lugar'

const dia: Lugar = { pantalla: 'dia', fecha: '2026-12-10' as never }
const receta: Lugar = { pantalla: 'receta', recetaId: 'r1', dia: '2026-12-10' as never }
const editar: Lugar = { pantalla: 'editar', recetaId: 'r1', dia: '2026-12-10' as never }

describe('pantallasHasta: las pantallas que se cierran hasta llegar a la pedida', () => {
  it('se detiene en la pantalla pedida y no la incluye', () => {
    expect(pantallasHasta(receta, dia)).toEqual([receta])
    expect(pantallasHasta(editar, dia)).toEqual([editar, receta])
    expect(pantallasHasta(editar, { pantalla: 'receta', recetaId: 'x', dia: null })).toEqual([editar])
  })

  it('si la pantalla pedida está en el camino pero detrás de una pestaña, o no está, da null', () => {
    expect(pantallasHasta(receta, { pantalla: 'compras' })).toBeNull()
    expect(pantallasHasta(dia, { pantalla: 'recetas' })).toBeNull()
    expect(pantallasHasta({ pantalla: 'calendario' }, dia)).toBeNull()
  })

  it('llegar a la pestaña pedida cuenta como estar en el camino', () => {
    expect(pantallasHasta(dia, { pantalla: 'calendario' })).toEqual([dia])
  })
})
