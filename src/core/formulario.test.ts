import { describe, expect, test } from 'vitest'
import {
  actualizarConLoGuardado,
  agregarFila,
  escribirCampo,
  escribirEnFila,
  formularioDesdeElBuscador,
  formularioNuevo,
  formularioParaEditar,
  preguntaAlCancelar,
  quitarFila,
  type Formulario,
} from './formulario'
import type { Ingrediente, Receta } from './receta'
import { validarReceta } from './receta'
import { OTRO_MIEMBRO_CAMBIO, PREGUNTA_DESCARTAR } from './textos'

const ing = (id: string, nombre: string, cantidad: number | null = null, unidad: string | null = null): Ingrediente => ({
  id,
  nombre,
  cantidad,
  unidad,
})
const zapallo = ing('i1', 'Zapallo', 1, 'kg')
const cebolla = ing('i2', 'Cebolla', 2)
const sal = ing('i3', 'Sal', null, 'a gusto')
const tarta: Receta = {
  id: 'r1',
  nombre: 'Tarta de zapallo',
  ingredientes: [zapallo, cebolla, sal],
  porciones: 4,
  carbohidratosPorPorcion: 30,
  nota: 'Horno fuerte',
}

/** Las filas con algo escrito, anotadas como en los features. */
const filas = (f: Formulario) =>
  f.filas
    .filter((fila) => fila.nombre || fila.cantidad || fila.unidad)
    .map(({ nombre, cantidad, unidad }) => {
      const detalle = [cantidad, unidad].filter(Boolean).join(' ')
      return detalle ? `${nombre} (${detalle})` : nombre
    })
const claveDe = (f: Formulario, nombre: string) => {
  const fila = f.filas.find((x) => x.nombre === nombre)
  if (!fila) throw new Error(`no hay fila ${nombre}`)
  return fila.clave
}
const cambiarFila = (f: Formulario, nombre: string, a: string, cantidad: string, unidad: string) => {
  const clave = claveDe(f, nombre)
  return escribirEnFila(escribirEnFila(escribirEnFila(f, clave, 'nombre', a), clave, 'cantidad', cantidad), clave, 'unidad', unidad)
}
/** Carga un ingrediente en la fila vacía del final, como en los features. */
const cargar = (f: Formulario, nombre: string, cantidad = '', unidad = '') => {
  const conFila = f.filas.at(-1)?.nombre === '' ? f : agregarFila(f)
  const clave = conFila.filas.at(-1)!.clave
  return escribirEnFila(escribirEnFila(escribirEnFila(conFila, clave, 'nombre', nombre), clave, 'cantidad', cantidad), clave, 'unidad', unidad)
}
/** Lo que guarda el otro miembro: la receta con estos cambios. */
const guardada = (cambios: Partial<Receta>): Receta => ({ ...tarta, ...cambios })

describe('abrir el formulario', () => {
  test('nuevo, vacío y con una fila de ingrediente vacía', () => {
    const f = formularioNuevo()
    expect(f.campos).toEqual({ nombre: '', porciones: '', carbohidratosPorPorcion: '', nota: '' })
    expect(f.filas).toHaveLength(1)
    expect(f.filas[0]).toMatchObject({ origen: null, nombre: '', cantidad: '', unidad: '' })
  })

  test('para editar, con los datos de la receta, la cantidad con coma y una fila vacía al final', () => {
    const f = formularioParaEditar({ ...tarta, ingredientes: [ing('i9', 'Harina', 1.5, 'kg')], nota: null, porciones: null })
    expect(f.campos).toEqual({ nombre: 'Tarta de zapallo', porciones: '', carbohidratosPorPorcion: '30', nota: '' })
    expect(f.filas.map(({ origen, nombre, cantidad, unidad }) => [origen, nombre, cantidad, unidad])).toEqual([
      ['i9', 'Harina', '1,5', 'kg'],
      [null, '', '', ''],
    ])
  })

  test('cada fila tiene una clave distinta, aunque dos ingredientes se llamen igual', () => {
    const f = agregarFila(formularioParaEditar({ ...tarta, ingredientes: [cebolla, ing('i4', 'Cebolla', 1)] }))
    expect(new Set(f.filas.map(({ clave }) => clave)).size).toBe(f.filas.length)
  })
})

describe('acciones del formulario', () => {
  test('una fila agregada va al final y una cambiada queda en su lugar', () => {
    let f = formularioParaEditar(tarta)
    f = quitarFila(f, claveDe(f, 'Cebolla'))
    f = cargar(f, 'Queso', '200', 'gramos')
    f = cambiarFila(f, 'Zapallo', 'Calabaza', '2', 'kg')
    expect(filas(f)).toEqual(['Calabaza (2 kg)', 'Sal (a gusto)', 'Queso (200 gramos)'])
  })

  test('las acciones no modifican el formulario que reciben', () => {
    const f = formularioParaEditar(tarta)
    escribirCampo(f, 'nota', 'otra')
    quitarFila(f, claveDe(f, 'Sal'))
    agregarFila(f)
    escribirEnFila(f, claveDe(f, 'Sal'), 'nombre', 'Pimienta')
    expect(f).toEqual(formularioParaEditar(tarta))
  })
})

describe('«Cancelar»', () => {
  test('sin cambios no pregunta, ni en uno nuevo ni al editar', () => {
    expect(preguntaAlCancelar(formularioNuevo())).toBeNull()
    expect(preguntaAlCancelar(formularioParaEditar(tarta))).toBeNull()
  })

  test('agregar o dejar filas vacías no es un cambio', () => {
    expect(preguntaAlCancelar(agregarFila(formularioNuevo()))).toBeNull()
  })

  test.each([
    ['un campo', (f: Formulario) => escribirCampo(f, 'nombre', 'Limonada')],
    ['un ingrediente', (f: Formulario) => cargar(f, 'Limón')],
  ])('con %s escrito en uno nuevo, pregunta', (_, cambio) => {
    expect(preguntaAlCancelar(cambio(formularioNuevo()))).toBe(PREGUNTA_DESCARTAR)
  })

  test.each([
    ['un campo', (f: Formulario) => escribirCampo(f, 'nota', 'Horno suave')],
    ['una fila', (f: Formulario) => cambiarFila(f, 'Sal', 'Sal', '1', 'pizca')],
    ['quitar una fila', (f: Formulario) => quitarFila(f, claveDe(f, 'Sal'))],
    ['agregar una fila', (f: Formulario) => cargar(f, 'Queso')],
  ])('con %s cambiado al editar, pregunta', (_, cambio) => {
    expect(preguntaAlCancelar(cambio(formularioParaEditar(tarta)))).toBe(PREGUNTA_DESCARTAR)
  })

  test('lo que trajo la actualización no cuenta como cambio de quien edita', () => {
    const { formulario } = actualizarConLoGuardado(formularioParaEditar(tarta), guardada({ nota: 'Horno suave' }))
    expect(preguntaAlCancelar(formulario)).toBeNull()
  })

  test('después de una actualización, lo que cambió quien edita sí cuenta', () => {
    const conCambio = escribirCampo(formularioParaEditar(tarta), 'carbohidratosPorPorcion', '35')
    const { formulario } = actualizarConLoGuardado(conCambio, guardada({ porciones: 6 }))
    expect(preguntaAlCancelar(formulario)).toBe(PREGUNTA_DESCARTAR)
  })
})

describe('el formulario abierto cuando otro miembro guarda la misma receta: campos', () => {
  test('toma lo que cambió solo el otro, conserva lo de quien edita y avisa', () => {
    const editado = escribirCampo(formularioParaEditar(tarta), 'carbohidratosPorPorcion', '35')
    const { formulario, aviso } = actualizarConLoGuardado(editado, guardada({ porciones: 6, carbohidratosPorPorcion: 28 }))
    expect(formulario.campos).toMatchObject({ porciones: '6', carbohidratosPorPorcion: '35' })
    expect(aviso).toBe(OTRO_MIEMBRO_CAMBIO)
  })

  test.each([
    ['nombre', 'Tarta de zapallo y queso', { nombre: 'Tarta de calabaza' }],
    ['porciones', '8', { porciones: 6 }],
    ['carbohidratosPorPorcion', '35', { carbohidratosPorPorcion: 28 }],
    ['nota', 'Horno a 200', { nota: 'Horno suave' }],
  ] as const)('si los dos cambiaron %s, queda lo de quien edita y no avisa', (campo, escrito, delOtro) => {
    const editado = escribirCampo(formularioParaEditar(tarta), campo, escrito)
    const { formulario, aviso } = actualizarConLoGuardado(editado, guardada(delOtro))
    expect(formulario.campos[campo]).toBe(escrito)
    expect(aviso).toBeNull()
  })

  test('cada campo se trata por separado', () => {
    const editado = escribirCampo(formularioParaEditar(tarta), 'nota', 'Horno a 200')
    const { formulario } = actualizarConLoGuardado(editado, guardada({ nombre: 'Tarta de calabaza', porciones: null }))
    expect(formulario.campos).toEqual({
      nombre: 'Tarta de calabaza',
      porciones: '',
      carbohidratosPorPorcion: '30',
      nota: 'Horno a 200',
    })
  })

  test('un campo que quien edita volvió a dejar como estaba no está tocado', () => {
    let f = escribirCampo(formularioParaEditar(tarta), 'nota', 'Horno a 200')
    f = escribirCampo(f, 'nota', 'Horno fuerte')
    expect(actualizarConLoGuardado(f, guardada({ nota: 'Horno suave' })).formulario.campos.nota).toBe('Horno suave')
  })

  test.each([
    ['28', '25'],
    ['30', '30'],
  ])('después de una actualización, tocado es distinto de lo que trajo esa actualización (deja %s, queda %s)', (deja, queda) => {
    let f = escribirCampo(formularioParaEditar(tarta), 'carbohidratosPorPorcion', '35')
    f = actualizarConLoGuardado(f, guardada({ porciones: 6, carbohidratosPorPorcion: 28 })).formulario
    f = escribirCampo(f, 'carbohidratosPorPorcion', deja)
    const segunda = guardada({ porciones: 6, carbohidratosPorPorcion: 25 })
    expect(actualizarConLoGuardado(f, segunda).formulario.campos.carbohidratosPorPorcion).toBe(queda)
  })

  test('si lo guardado no cambia nada de lo que se ve, no avisa', () => {
    expect(actualizarConLoGuardado(formularioParaEditar(tarta), tarta).aviso).toBeNull()
  })
})

describe('el formulario abierto cuando otro miembro guarda la misma receta: ingredientes', () => {
  const editado = () => cambiarFila(formularioParaEditar(tarta), 'Zapallo', 'Zapallo', '1,5', 'kg')

  test('una fila que cambió el otro y quien edita no tocó pasa a ser la del otro, entera', () => {
    const { formulario, aviso } = actualizarConLoGuardado(
      editado(),
      guardada({ ingredientes: [zapallo, ing('i2', 'Cebolla morada', 3), sal] }),
    )
    expect(filas(formulario)).toEqual(['Zapallo (1,5 kg)', 'Cebolla morada (3)', 'Sal (a gusto)'])
    expect(aviso).toBe(OTRO_MIEMBRO_CAMBIO)
  })

  test('es la misma fila aunque el otro le cambie el nombre, y entre dos del mismo nombre sabe cuál', () => {
    const dosCebollas = { ...tarta, ingredientes: [cebolla, ing('i4', 'Cebolla', 1)] }
    const f = escribirEnFila(formularioParaEditar(dosCebollas), 'i4', 'cantidad', '5')
    const { formulario } = actualizarConLoGuardado(f, { ...dosCebollas, ingredientes: [ing('i2', 'Puerro', 2), ing('i4', 'Cebolla', 9)] })
    expect(filas(formulario)).toEqual(['Puerro (2)', 'Cebolla (5)'])
  })

  test('si los dos cambiaron la misma fila, queda entera la de quien edita y no avisa', () => {
    const f = cambiarFila(formularioParaEditar(tarta), 'Cebolla', 'Cebolla de verdeo', '2', '')
    const { formulario, aviso } = actualizarConLoGuardado(
      f,
      guardada({ ingredientes: [zapallo, ing('i2', 'Cebolla', 4, 'unidades'), sal] }),
    )
    expect(filas(formulario)).toEqual(['Zapallo (1 kg)', 'Cebolla de verdeo (2)', 'Sal (a gusto)'])
    expect(aviso).toBeNull()
  })

  test('una fila que agregó el otro aparece después de las que ya tenía la receta', () => {
    const { formulario, aviso } = actualizarConLoGuardado(
      editado(),
      guardada({ ingredientes: [zapallo, cebolla, sal, ing('i5', 'Cebolla', 1)] }),
    )
    expect(filas(formulario)).toEqual(['Zapallo (1,5 kg)', 'Cebolla (2)', 'Sal (a gusto)', 'Cebolla (1)'])
    expect(aviso).toBe(OTRO_MIEMBRO_CAMBIO)
  })

  test.each([
    ['Cebolla', [zapallo, sal], ['Zapallo (1,5 kg)', 'Sal (a gusto)']],
    ['Sal', [zapallo, cebolla], ['Zapallo (1,5 kg)', 'Cebolla (2)']],
  ])('una fila que borró el otro (%s) y quien edita no tocó desaparece', (_, ingredientes, quedan) => {
    const { formulario, aviso } = actualizarConLoGuardado(editado(), guardada({ ingredientes }))
    expect(filas(formulario)).toEqual(quedan)
    expect(aviso).toBe(OTRO_MIEMBRO_CAMBIO)
  })

  test('una fila que borró el otro y quien edita cambió se queda en su lugar, y al guardar vuelve como nueva', () => {
    const f = cambiarFila(formularioParaEditar(tarta), 'Cebolla', 'Cebolla morada', '2', '')
    const { formulario, aviso } = actualizarConLoGuardado(f, guardada({ ingredientes: [zapallo, sal] }))
    expect(filas(formulario)).toEqual(['Zapallo (1 kg)', 'Cebolla morada (2)', 'Sal (a gusto)'])
    expect(aviso).toBeNull()
    const resultado = validarReceta(formulario)
    expect(resultado.ok && resultado.receta.ingredientes.map(({ origen }) => origen)).toEqual(['i1', null, 'i3'])
  })

  test('una fila que borró quien edita y cambió el otro sigue borrada, sin aviso', () => {
    const f = quitarFila(formularioParaEditar(tarta), 'i2')
    const { formulario, aviso } = actualizarConLoGuardado(
      f,
      guardada({ ingredientes: [zapallo, ing('i2', 'Cebolla morada', 3), sal] }),
    )
    expect(filas(formulario)).toEqual(['Zapallo (1 kg)', 'Sal (a gusto)'])
    expect(aviso).toBeNull()
  })

  test('una fila que agregó quien edita se queda', () => {
    const f = cargar(formularioParaEditar(tarta), 'Queso', '200', 'gramos')
    const { formulario, aviso } = actualizarConLoGuardado(f, guardada({ nota: 'Horno suave' }))
    expect(filas(formulario)).toEqual(['Zapallo (1 kg)', 'Cebolla (2)', 'Sal (a gusto)', 'Queso (200 gramos)'])
    expect(formulario.campos.nota).toBe('Horno suave')
    expect(aviso).toBe(OTRO_MIEMBRO_CAMBIO)
  })

  test.each([
    ['Sal', 'Limón'],
    ['Limón', 'Pimienta'],
  ])('si los dos agregan filas, las del otro van antes de las nuevas de quien edita (%s, %s)', (deQuienEdita, delOtro) => {
    const f = cargar(formularioParaEditar(tarta), deQuienEdita)
    const { formulario, aviso } = actualizarConLoGuardado(
      f,
      guardada({ ingredientes: [zapallo, cebolla, sal, ing('i6', delOtro)] }),
    )
    expect(filas(formulario)).toEqual(['Zapallo (1 kg)', 'Cebolla (2)', 'Sal (a gusto)', delOtro, deQuienEdita])
    expect(aviso).toBe(OTRO_MIEMBRO_CAMBIO)
  })

  test('las filas nuevas de quien edita quedan al final, también la vacía', () => {
    const f = cargar(formularioParaEditar(tarta), 'Sal')
    const { formulario } = actualizarConLoGuardado(agregarFila(f), guardada({ ingredientes: [...tarta.ingredientes, ing('i6', 'Limón')] }))
    expect(formulario.filas.map(({ nombre }) => nombre)).toEqual(['Zapallo', 'Cebolla', 'Sal', 'Limón', 'Sal', ''])
  })

  test('las filas del otro quedan ligadas a sus ingredientes guardados', () => {
    const { formulario } = actualizarConLoGuardado(editado(), guardada({ ingredientes: [...tarta.ingredientes, ing('i6', 'Limón')] }))
    expect(formulario.filas.find(({ nombre }) => nombre === 'Limón')?.origen).toBe('i6')
  })

  test('después, la receta del otro pasa a ser la de comparación', () => {
    const otra = guardada({ nota: 'Horno suave' })
    expect(actualizarConLoGuardado(formularioParaEditar(tarta), otra).formulario.base).toEqual(otra)
  })

  test('al guardar queda lo que muestra el formulario', () => {
    const f = escribirCampo(formularioParaEditar(tarta), 'carbohidratosPorPorcion', '35')
    const { formulario } = actualizarConLoGuardado(f, guardada({ porciones: 6, carbohidratosPorPorcion: 28 }))
    const resultado = validarReceta(formulario)
    expect(resultado.ok && [resultado.receta.porciones, resultado.receta.carbohidratosPorPorcion]).toEqual([6, 35])
  })
})

describe('el formulario abierto con «Crear «texto»» desde el buscador de un día', () => {
  test('es uno nuevo con el nombre tal como se escribió en el buscador y una fila vacía', () => {
    const f = formularioDesdeElBuscador('  pollo al HORNO ')
    expect(f.campos).toEqual({ nombre: '  pollo al HORNO ', porciones: '', carbohidratosPorPorcion: '', nota: '' })
    expect(f.base).toBeNull()
    expect(f.filas).toHaveLength(1)
  })

  test('el nombre que puso la app no cuenta como cambio al cancelar', () => {
    expect(preguntaAlCancelar(formularioDesdeElBuscador('Milanesas'))).toBeNull()
    expect(preguntaAlCancelar(agregarFila(formularioDesdeElBuscador('Milanesas')))).toBeNull()
  })

  test.each([
    ['cambiar el nombre', (f: Formulario) => escribirCampo(f, 'nombre', 'Milanesas de carne')],
    ['borrar el nombre', (f: Formulario) => escribirCampo(f, 'nombre', '')],
    ['escribir la nota', (f: Formulario) => escribirCampo(f, 'nota', 'Con puré')],
    ['escribir las porciones', (f: Formulario) => escribirCampo(f, 'porciones', '4')],
    ['cargar un ingrediente', (f: Formulario) => cargar(f, 'Pan rallado')],
  ])('%s sí cuenta como cambio', (_, cambio) => {
    expect(preguntaAlCancelar(cambio(formularioDesdeElBuscador('Milanesas')))).toBe(PREGUNTA_DESCARTAR)
  })

  test('volver a escribir el mismo nombre no es un cambio', () => {
    expect(preguntaAlCancelar(escribirCampo(formularioDesdeElBuscador('Milanesas'), 'nombre', 'Milanesas'))).toBeNull()
  })
})
