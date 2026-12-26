import { describe, expect, test } from 'vitest'
import type { ItemDeCompras } from './compras'
import { escribirCampo, formularioNuevo, formularioParaEditar, formularioDesdeElBuscador } from './formulario'
import {
  atrasQuedaParaElNavegador,
  focoAlAbrir,
  focoAlCerrarElBuscador,
  focoAlTildar,
  focoAlVolver,
  pantallaAnterior,
  primerError,
  queHaceElAtras,
  type Lugar,
  type SituacionDelAtras,
} from './lugar'
import type { Fecha } from './mes'
import type { FilaEscrita, Receta } from './receta'

const dia17: Fecha = { anio: 2026, mes: 12, dia: 17 }
const tarta: Receta = { id: 'r1', nombre: 'Tarta', ingredientes: [], porciones: null, carbohidratosPorPorcion: null, nota: null }

const enElDia: Lugar = { pantalla: 'dia', fecha: dia17 }
const editando: Lugar = { pantalla: 'editar', recetaId: 'r1', dia: null }

function situacion(lugar: Lugar, cambios: Partial<SituacionDelAtras> = {}): SituacionDelAtras {
  return { lugar, ocupado: false, hayPregunta: false, buscadorDelDia: null, formulario: null, ...cambios }
}

describe('la pantalla anterior', () => {
  test('del día se vuelve al mes', () => {
    expect(pantallaAnterior(enElDia)).toEqual({ pantalla: 'calendario' })
  })

  test('de la receta se vuelve a la lista de Recetas o al día desde donde se abrió', () => {
    expect(pantallaAnterior({ pantalla: 'receta', recetaId: 'r1', dia: null })).toEqual({ pantalla: 'recetas' })
    expect(pantallaAnterior({ pantalla: 'receta', recetaId: 'r1', dia: dia17 })).toEqual(enElDia)
  })

  test('del formulario se vuelve adonde lleva «Cancelar»: la receta, la lista o el día', () => {
    expect(pantallaAnterior({ pantalla: 'editar', recetaId: 'r1', dia: dia17 })).toEqual({ pantalla: 'receta', recetaId: 'r1', dia: dia17 })
    expect(pantallaAnterior({ pantalla: 'receta-nueva' })).toEqual({ pantalla: 'recetas' })
    expect(pantallaAnterior({ pantalla: 'crear-desde-el-buscador', dia: dia17 })).toEqual(enElDia)
  })

  test('de «Crear un grupo» se vuelve a la pantalla sin grupo', () => {
    expect(pantallaAnterior({ pantalla: 'crear-grupo' })).toEqual({ pantalla: 'sin-grupo' })
  })

  test('de la pantalla del grupo se vuelve a la pestaña que se veía, o al Calendario si no había ninguna', () => {
    expect(pantallaAnterior({ pantalla: 'grupo', pestanaAnterior: 'compras' })).toEqual({ pantalla: 'compras' })
    expect(pantallaAnterior({ pantalla: 'grupo', pestanaAnterior: null })).toEqual({ pantalla: 'calendario' })
  })

  test('de Recetas o Compras sin nada abierto se va al Calendario: las pestañas no se apilan', () => {
    expect(pantallaAnterior({ pantalla: 'recetas' })).toEqual({ pantalla: 'calendario' })
    expect(pantallaAnterior({ pantalla: 'compras' })).toEqual({ pantalla: 'calendario' })
  })

  test('el Calendario sin nada abierto y las primeras pantallas no tienen pantalla anterior', () => {
    expect(pantallaAnterior({ pantalla: 'calendario' })).toBeNull()
    expect(pantallaAnterior({ pantalla: 'entrada' })).toBeNull()
    expect(pantallaAnterior({ pantalla: 'sin-grupo' })).toBeNull()
  })
})

describe('qué hace el atrás', () => {
  test('mientras algo se guarda o se borra, no hace nada aunque haya una pregunta abierta', () => {
    expect(queHaceElAtras(situacion(editando, { ocupado: true, hayPregunta: true }))).toEqual({ tipo: 'nada' })
  })

  test('con una pregunta abierta, la cierra como «Cancelar» y no vuelve', () => {
    const formulario = escribirCampo(formularioParaEditar(tarta), 'nota', 'Horno suave')
    expect(queHaceElAtras(situacion(editando, { hayPregunta: true, formulario }))).toEqual({ tipo: 'cerrar-pregunta' })
    expect(queHaceElAtras(situacion({ pantalla: 'calendario' }, { hayPregunta: true }))).toEqual({ tipo: 'cerrar-pregunta' })
  })

  test('con el buscador del día abierto, lo cierra como «Escape» y se queda en el día', () => {
    expect(queHaceElAtras(situacion(enElDia, { buscadorDelDia: 'cena' }))).toEqual({ tipo: 'cerrar-buscador', comida: 'cena' })
  })

  test('en el formulario con cambios, pide «¿Descartar los cambios?»', () => {
    const formulario = escribirCampo(formularioParaEditar(tarta), 'nota', 'Horno suave')
    expect(queHaceElAtras(situacion(editando, { formulario }))).toEqual({ tipo: 'preguntar', pregunta: '¿Descartar los cambios?' })
  })

  test('en el formulario sin cambios vuelve sin preguntar; el nombre que puso «Crear «texto»» no cuenta', () => {
    expect(queHaceElAtras(situacion(editando, { formulario: formularioParaEditar(tarta) }))).toEqual({
      tipo: 'volver',
      a: { pantalla: 'receta', recetaId: 'r1', dia: null },
    })
    const crear: Lugar = { pantalla: 'crear-desde-el-buscador', dia: dia17 }
    expect(queHaceElAtras(situacion(crear, { formulario: formularioDesdeElBuscador('Milanesas') }))).toEqual({ tipo: 'volver', a: enElDia })
    expect(queHaceElAtras(situacion({ pantalla: 'receta-nueva' }, { formulario: formularioNuevo() }))).toEqual({
      tipo: 'volver',
      a: { pantalla: 'recetas' },
    })
  })

  test('sin nada a medio hacer, va a la pantalla anterior', () => {
    expect(queHaceElAtras(situacion(enElDia))).toEqual({ tipo: 'volver', a: { pantalla: 'calendario' } })
  })

  test('sin pantalla anterior, queda para el navegador', () => {
    expect(queHaceElAtras(situacion({ pantalla: 'calendario' }))).toEqual({ tipo: 'salir' })
    expect(queHaceElAtras(situacion({ pantalla: 'sin-grupo' }))).toEqual({ tipo: 'salir' })
    expect(queHaceElAtras(situacion({ pantalla: 'entrada' }))).toEqual({ tipo: 'salir' })
  })
})

describe('si el atrás queda para el navegador', () => {
  test('en el Calendario sin nada abierto y en las primeras pantallas, sí', () => {
    expect(atrasQuedaParaElNavegador(situacion({ pantalla: 'calendario' }))).toBe(true)
    expect(atrasQuedaParaElNavegador(situacion({ pantalla: 'sin-grupo' }))).toBe(true)
  })

  test('con algo que deshacer, no: una pantalla abierta, una pregunta o algo que se guarda', () => {
    expect(atrasQuedaParaElNavegador(situacion({ pantalla: 'compras' }))).toBe(false)
    expect(atrasQuedaParaElNavegador(situacion({ pantalla: 'calendario' }, { hayPregunta: true }))).toBe(false)
    expect(atrasQuedaParaElNavegador(situacion({ pantalla: 'calendario' }, { ocupado: true }))).toBe(false)
  })
})

describe('el foco al abrir', () => {
  test('va al título del día y de la receta, y al campo nombre de cualquier formulario de receta', () => {
    expect(focoAlAbrir(enElDia)).toEqual({ en: 'titulo' })
    expect(focoAlAbrir({ pantalla: 'receta', recetaId: 'r1', dia: dia17 })).toEqual({ en: 'titulo' })
    expect(focoAlAbrir(editando)).toEqual({ en: 'campo', campo: 'nombre' })
    expect(focoAlAbrir({ pantalla: 'receta-nueva' })).toEqual({ en: 'campo', campo: 'nombre' })
    expect(focoAlAbrir({ pantalla: 'crear-desde-el-buscador', dia: dia17 })).toEqual({ en: 'campo', campo: 'nombre' })
  })

  test('en las pestañas no se mueve', () => {
    expect(focoAlAbrir({ pantalla: 'recetas' })).toBeNull()
  })
})

describe('el foco al volver', () => {
  test('va a lo que se tocó para abrir: el día en el mes, la receta, «Editar» o «+»', () => {
    expect(focoAlVolver(enElDia, true)).toEqual({ en: 'dia', fecha: dia17 })
    expect(focoAlVolver({ pantalla: 'receta', recetaId: 'r1', dia: dia17 }, true)).toEqual({ en: 'receta', recetaId: 'r1' })
    expect(focoAlVolver(editando, true)).toEqual({ en: 'boton', boton: 'Editar' })
    expect(focoAlVolver({ pantalla: 'receta-nueva' }, true)).toEqual({ en: 'boton', boton: '+' })
  })

  test('si la receta se borró, va al título de la pantalla a la que se volvió', () => {
    expect(focoAlVolver({ pantalla: 'receta', recetaId: 'r1', dia: null }, false)).toEqual({ en: 'titulo' })
    expect(focoAlVolver(editando, false)).toEqual({ en: 'titulo' })
  })

  test('de «Crear «texto»» va al título del día, porque el buscador se cerró', () => {
    expect(focoAlVolver({ pantalla: 'crear-desde-el-buscador', dia: dia17 }, true)).toEqual({ en: 'titulo' })
  })
})

test('al cerrar el buscador del día, el foco queda en el campo «Buscar o crear receta» de esa comida', () => {
  expect(focoAlCerrarElBuscador('almuerzo')).toEqual({ en: 'buscador', comida: 'almuerzo' })
})

test('al tildar, el foco sigue en el mismo ítem, por su nombre y unidad', () => {
  const item: ItemDeCompras = { clave: 'cebolla|g', nombre: 'Cebolla', unidad: 'g', cantidad: '300', texto: 'Cebolla 300 g' }
  expect(focoAlTildar(item)).toEqual({ en: 'item', clave: 'cebolla|g' })
})

describe('el primer error', () => {
  const fila = (clave: string): FilaEscrita => ({ clave, origen: null, nombre: '', cantidad: '', unidad: '' })
  const filas = [fila('a'), fila('b'), fila('c')]

  test('es el nombre antes que cualquier otro', () => {
    const errores = { campos: { nota: 'x', porciones: 'x', nombre: 'x' }, filas: { a: { cantidad: 'x' } } }
    expect(primerError(errores, filas)).toEqual({ en: 'campo', campo: 'nombre' })
  })

  test('después, la primera fila con error en su orden, y en ella nombre, cantidad y unidad', () => {
    const errores = { campos: { porciones: 'x' }, filas: { c: { nombre: 'x' }, b: { unidad: 'x', cantidad: 'x' } } }
    expect(primerError(errores, filas)).toEqual({ en: 'fila', clave: 'b', campo: 'cantidad' })
  })

  test('después, porciones, carbohidratos por porción y nota', () => {
    expect(primerError({ campos: { nota: 'x', carbohidratosPorPorcion: 'x' }, filas: {} }, filas)).toEqual({
      en: 'campo',
      campo: 'carbohidratosPorPorcion',
    })
    expect(primerError({ campos: { nota: 'x', carbohidratosPorPorcion: 'x', porciones: 'x' }, filas: {} }, filas)).toEqual({
      en: 'campo',
      campo: 'porciones',
    })
  })

  test('sin errores no hay', () => {
    expect(primerError({ campos: {}, filas: {} }, filas)).toBeNull()
  })
})
