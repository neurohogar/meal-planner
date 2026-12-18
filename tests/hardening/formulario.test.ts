import { describe, expect, it } from 'vitest'
import { actualizarConLoGuardado, agregarFila, formularioParaEditar, quitarFila } from '../../src/core/formulario'
import { validarReceta } from '../../src/core/receta'
import type { Receta } from '../../src/core/receta'
import { ERROR_PORCIONES } from '../../src/core/textos'

const sinIngredientes: Receta = { id: 'r', nombre: 'Tarta', ingredientes: [], porciones: null, carbohidratosPorPorcion: null, nota: null }

describe('formulario hardening', () => {
  it('las filas nuevas se numeran de uno en uno desde 1', () => {
    const f = agregarFila(agregarFila(formularioParaEditar(sinIngredientes)))
    expect(f.filas.map((fila) => fila.clave)).toEqual(['nueva-1', 'nueva-2', 'nueva-3'])
    expect(f.filasNuevas).toBe(3)
  })

  it('lo que agrega otro miembro va antes de todas las filas nuevas de quien edita si no hay filas de la receta', () => {
    const f = agregarFila(agregarFila(formularioParaEditar(sinIngredientes)))
    const con = { ...sinIngredientes, ingredientes: [{ id: 'i1', nombre: 'Harina', cantidad: null, unidad: null }] }
    const { formulario } = actualizarConLoGuardado(f, con)
    expect(formulario.filas.map((fila) => fila.nombre)).toEqual(['Harina', '', '', ''])
  })

  it('con filas de la receta, lo que agrega otro va después de la última de ellas y antes de las nuevas', () => {
    const base: Receta = {
      ...sinIngredientes,
      ingredientes: [
        { id: 'i1', nombre: 'Harina', cantidad: null, unidad: null },
        { id: 'i2', nombre: 'Sal', cantidad: null, unidad: null },
      ],
    }
    const f = agregarFila(formularioParaEditar(base))
    const otro: Receta = { ...base, ingredientes: [...base.ingredientes, { id: 'i3', nombre: 'Agua', cantidad: null, unidad: null }] }
    const { formulario } = actualizarConLoGuardado(f, otro)
    expect(formulario.filas.map((fila) => fila.nombre)).toEqual(['Harina', 'Sal', 'Agua', '', ''])
  })

  it('sin filas nuevas de quien edita, lo que agrega otro va al final', () => {
    const base: Receta = {
      ...sinIngredientes,
      ingredientes: [
        { id: 'i1', nombre: 'Harina', cantidad: null, unidad: null },
        { id: 'i2', nombre: 'Sal', cantidad: null, unidad: null },
      ],
    }
    const f0 = formularioParaEditar(base)
    const f = quitarFila(f0, f0.filas[2].clave)
    const otro: Receta = { ...base, ingredientes: [...base.ingredientes, { id: 'i3', nombre: 'Agua', cantidad: null, unidad: null }] }
    const { formulario } = actualizarConLoGuardado(f, otro)
    expect(formulario.filas.map((fila) => fila.nombre)).toEqual(['Harina', 'Sal', 'Agua'])
  })

  it('una fila con un origen que la base no conoce no cuenta como fila de la receta', () => {
    const f = agregarFila(formularioParaEditar(sinIngredientes))
    const rara = { ...f, filas: [{ clave: 'x', origen: 'desconocido', nombre: 'a', cantidad: '', unidad: '' }, ...f.filas] }
    const otro: Receta = { ...sinIngredientes, ingredientes: [{ id: 'i1', nombre: 'Harina', cantidad: null, unidad: null }] }
    const { formulario } = actualizarConLoGuardado(rara, otro)
    expect(formulario.filas.map((fila) => fila.nombre)).toEqual(['Harina', 'a', '', ''])
  })
})

describe('receta hardening', () => {
  const con = (porciones: string) => validarReceta({ campos: { nombre: 'T', porciones, carbohidratosPorPorcion: '', nota: '' }, filas: [] })

  it('las porciones solo aceptan dígitos aunque el número escrito sea entero y esté en rango', () => {
    for (const escrito of ['1e1', '0x10', '+5', '5.0']) {
      const r = con(escrito)
      expect(r.ok, escrito).toBe(false)
      if (!r.ok) expect(r.errores.campos.porciones).toBe(ERROR_PORCIONES)
    }
    expect(con('10').ok).toBe(true)
  })
})
