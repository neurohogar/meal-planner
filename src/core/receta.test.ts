import { describe, expect, test } from 'vitest'
import {
  errorDeNombreRepetido,
  formatearCantidad,
  mensajeDeLista,
  recetasDeLaLista,
  sugerencias,
  textoDeCarbohidratos,
  textoDeIngrediente,
  textoDePorciones,
  validarReceta,
  type CampoDeReceta,
  type FilaEscrita,
  type Receta,
  type RecetaEscrita,
} from './receta'
import { noHayRecetasCon, RECETAS_SIN_NINGUNA, TODAVIA_NO_HAY_RECETAS } from './textos'

const sinCampos: Record<CampoDeReceta, string> = { nombre: '', porciones: '', carbohidratosPorPorcion: '', nota: '' }
let filas = 0
const fila = (nombre: string, cantidad = '', unidad = '', origen: string | null = null): FilaEscrita => ({
  clave: `f${++filas}`,
  origen,
  nombre,
  cantidad,
  unidad,
})
const escrita = (campos: Partial<Record<CampoDeReceta, string>>, ...filasEscritas: FilaEscrita[]): RecetaEscrita => ({
  campos: { ...sinCampos, nombre: 'Tarta', ...campos },
  filas: filasEscritas,
})
const errores = (r: RecetaEscrita) => {
  const resultado = validarReceta(r)
  if (resultado.ok) throw new Error('se esperaba un error')
  return resultado.errores
}
const validada = (r: RecetaEscrita) => {
  const resultado = validarReceta(r)
  if (!resultado.ok) throw new Error(JSON.stringify(resultado.errores))
  return resultado.receta
}

describe('validar una receta al guardar', () => {
  test('una receta con solo el nombre se acepta, sin ingredientes ni datos opcionales', () => {
    expect(validada(escrita({ nombre: 'Ensalada' }))).toEqual({
      nombre: 'Ensalada',
      ingredientes: [],
      porciones: null,
      carbohidratosPorPorcion: null,
      nota: null,
    })
  })

  test('los textos se guardan sin los espacios de los bordes, y una nota de solo espacios queda vacía', () => {
    const receta = validada(escrita({ nombre: '  Limonada ', nota: '  Bien fría ' }, fila(' Limón ', '1', ' taza ')))
    expect(receta.nombre).toBe('Limonada')
    expect(receta.nota).toBe('Bien fría')
    expect(receta.ingredientes).toEqual([{ origen: null, nombre: 'Limón', cantidad: 1, unidad: 'taza' }])
    expect(validada(escrita({ nota: '   ' })).nota).toBeNull()
  })

  test.each(['', '   '])('el nombre «%s» es un error', (nombre) => {
    expect(Object.keys(errores(escrita({ nombre })).campos)).toEqual(['nombre'])
  })

  test('el nombre cuenta hasta 80 caracteres sin los espacios de los bordes', () => {
    const ochenta = 'a'.repeat(80)
    expect(validada(escrita({ nombre: `  ${ochenta}  ` })).nombre).toBe(ochenta)
    expect(errores(escrita({ nombre: `${ochenta}a` })).campos.nombre).toBeDefined()
  })

  test('la nota puede tener hasta 1000 caracteres', () => {
    expect(validada(escrita({ nota: 'n'.repeat(1000) })).nota).toHaveLength(1000)
    expect(errores(escrita({ nota: 'n'.repeat(1001) })).campos.nota).toBeDefined()
  })

  test.each([
    ['', null],
    ['1', 1],
    ['50', 50],
    [' 4 ', 4],
  ])('las porciones «%s» se aceptan', (escritas, porciones) => {
    expect(validada(escrita({ porciones: escritas })).porciones).toBe(porciones)
  })

  test.each(['0', '51', '60', '1,5', '1.5', '-4', 'muchas'])('las porciones «%s» son un error', (porciones) => {
    expect(Object.keys(errores(escrita({ porciones })).campos)).toEqual(['porciones'])
  })

  test.each([
    ['', null],
    ['0', 0],
    ['45', 45],
    ['3000', 3000],
  ])('los carbohidratos por porción «%s» se aceptan, sin tope', (escritos, carbohidratos) => {
    expect(validada(escrita({ carbohidratosPorPorcion: escritos })).carbohidratosPorPorcion).toBe(carbohidratos)
  })

  test.each(['-1', '12,5', '12.5', 'muchos'])('los carbohidratos por porción «%s» son un error', (carbohidratos) => {
    expect(Object.keys(errores(escrita({ carbohidratosPorPorcion: carbohidratos })).campos)).toEqual([
      'carbohidratosPorPorcion',
    ])
  })

  test.each([
    ['1,5', 1.5],
    ['1.5', 1.5],
    ['2', 2],
    ['0.25', 0.25],
    ['0,125', 0.125],
  ])('la cantidad «%s» acepta coma o punto', (escrita_, cantidad) => {
    expect(validada(escrita({}, fila('Harina', escrita_, 'kg'))).ingredientes[0].cantidad).toBe(cantidad)
  })

  test.each(['0', '0,0', '-2', 'mucho', '1,5,2'])('la cantidad «%s» es un error de esa fila', (cantidad) => {
    const harina = fila('Harina', cantidad)
    expect(errores(escrita({}, harina))).toEqual({
      campos: {},
      filas: { [harina.clave]: { cantidad: expect.any(String) } },
    })
  })

  test('la unidad es independiente de la cantidad', () => {
    const receta = validada(escrita({}, fila('Lechuga', '1'), fila('Sal', '', 'a gusto'), fila('Pimienta')))
    expect(receta.ingredientes).toEqual([
      { origen: null, nombre: 'Lechuga', cantidad: 1, unidad: null },
      { origen: null, nombre: 'Sal', cantidad: null, unidad: 'a gusto' },
      { origen: null, nombre: 'Pimienta', cantidad: null, unidad: null },
    ])
  })

  test('el ingrediente llega hasta 60 caracteres sin los bordes, y la unidad hasta 20', () => {
    const sesenta = 'q'.repeat(60)
    const veinte = 'u'.repeat(20)
    expect(validada(escrita({}, fila(`  ${sesenta} `, '1', veinte))).ingredientes[0]).toMatchObject({
      nombre: sesenta,
      unidad: veinte,
    })
    const largo = fila(`${sesenta}q`, '1', `${veinte}u`)
    expect(Object.keys(errores(escrita({}, largo)).filas[largo.clave]).sort()).toEqual(['nombre', 'unidad'])
  })

  test('una fila completamente vacía se ignora y las demás quedan en orden, con repetidos', () => {
    const receta = validada(escrita({}, fila('Cebolla', '1', 'kg'), fila(' ', ' ', ' '), fila('Cebolla', '2')))
    expect(receta.ingredientes.map(({ nombre, cantidad }) => [nombre, cantidad])).toEqual([
      ['Cebolla', 1],
      ['Cebolla', 2],
    ])
  })

  test.each([
    ['1', ''],
    ['', 'taza'],
    ['1', 'taza'],
  ])('una fila con cantidad «%s» o unidad «%s» pero sin nombre es un error en el nombre', (cantidad, unidad) => {
    const sinNombre = fila('  ', cantidad, unidad)
    expect(errores(escrita({}, sinNombre)).filas).toEqual({ [sinNombre.clave]: { nombre: expect.any(String) } })
  })

  test('cada fila guardada recuerda de qué ingrediente viene', () => {
    expect(validada(escrita({}, fila('Zapallo', '1', 'kg', 'i1'))).ingredientes[0].origen).toBe('i1')
  })

  test('junta los errores de todos los campos y filas', () => {
    const mala = fila('', '0')
    const resultado = errores(escrita({ nombre: '', porciones: '0' }, mala))
    expect(Object.keys(resultado.campos).sort()).toEqual(['nombre', 'porciones'])
    expect(Object.keys(resultado.filas)).toEqual([mala.clave])
  })
})

describe('mostrar una receta', () => {
  test.each([
    [1.5, '1,5'],
    [2, '2'],
    [0.25, '0,25'],
    [0.125, '0,125'],
  ])('la cantidad %s se muestra «%s»', (cantidad, texto) => {
    expect(formatearCantidad(cantidad)).toBe(texto)
  })

  test('las porciones se muestran «Rinde N porciones», en singular con 1, y nada si no hay', () => {
    expect(textoDePorciones(4)).toBe('Rinde 4 porciones')
    expect(textoDePorciones(50)).toBe('Rinde 50 porciones')
    expect(textoDePorciones(1)).toBe('Rinde 1 porción')
    expect(textoDePorciones(null)).toBeNull()
  })
})

const receta = (id: string, nombre: string, datos: Partial<Receta> = {}): Receta => ({
  id,
  nombre,
  ingredientes: [],
  porciones: null,
  carbohidratosPorPorcion: null,
  nota: null,
  ...datos,
})
const ingrediente = (id: string, nombre: string, cantidad: number | null = null, unidad: string | null = null) => ({
  id,
  nombre,
  cantidad,
  unidad,
})

describe('nombre único en el grupo', () => {
  const recetas = [receta('r1', 'Tarta de zapallo'), receta('r2', 'Limonada')]

  test.each(['Tarta de zapallo', '  TARTA DE ZÁPALLO ', 'tarta de zapallo'])(
    '«%s» choca con la receta guardada y el error la nombra como está guardada',
    (nombre) => {
      expect(errorDeNombreRepetido(nombre, recetas, null)).toBe('Ya hay una receta «Tarta de zapallo».')
    },
  )

  test('un nombre distinto no choca', () => {
    expect(errorDeNombreRepetido('Tarta de calabaza', recetas, null)).toBeNull()
  })

  test('una receta no choca consigo misma al editar, pero sí con las demás', () => {
    expect(errorDeNombreRepetido('TARTA DE ZAPALLO', recetas, 'r1')).toBeNull()
    expect(errorDeNombreRepetido('limonada', recetas, 'r1')).toBe('Ya hay una receta «Limonada».')
  })
})

describe('lista y buscador', () => {
  const tarta = receta('r1', 'Tarta de zapallo', {
    ingredientes: [ingrediente('i1', 'Zapallo', 1, 'kg'), ingrediente('i2', 'Queso crema', 200, 'gramos')],
    porciones: 4,
    carbohidratosPorPorcion: 30,
    nota: 'Horno fuerte',
  })
  const limonada = receta('r2', 'limonada', { ingredientes: [ingrediente('i3', 'Limón', 4)] })
  const empanadas = receta('r3', 'Ñoquis')
  const arroz = receta('r4', 'Árbol de frutas')
  const nombres = (recetas: Receta[]) => recetas.map(({ nombre }) => nombre)
  const todas = [tarta, limonada, empanadas, arroz]

  test('el buscador vacío muestra todas en orden alfabético sin distinguir mayúsculas ni acentos', () => {
    expect(nombres(recetasDeLaLista(todas, ''))).toEqual(['Árbol de frutas', 'limonada', 'Ñoquis', 'Tarta de zapallo'])
    expect(nombres(recetasDeLaLista(todas, '   '))).toHaveLength(4)
  })

  test.each([
    ['ZAPA', ['Tarta de zapallo']],
    ['limon', ['limonada']],
    ['queso', ['Tarta de zapallo']],
    ['fuerte', ['Tarta de zapallo']],
    ['a', ['Árbol de frutas', 'limonada', 'Tarta de zapallo']],
  ])('buscar «%s» encuentra en el nombre, los ingredientes y la nota', (buscado, encontradas) => {
    expect(nombres(recetasDeLaLista(todas, buscado))).toEqual(encontradas)
  })

  test.each(['200', 'gramos', 'kg', '4', '30', 'Rinde 4 porciones'])(
    'buscar «%s» no mira cantidades, unidades, porciones ni carbohidratos por porción',
    (buscado) => {
      expect(recetasDeLaLista([tarta], buscado)).toEqual([])
    },
  )

  const conocidas = (recetas: readonly Receta[], cambios: { sabidas?: boolean; conConexion?: boolean } = {}) => ({
    recetas,
    sabidas: true,
    conConexion: true,
    ...cambios,
  })

  test('sin recetas, invita a tocar +, escriba o no algo en el buscador', () => {
    expect(mensajeDeLista(conocidas([]), '')).toBe(RECETAS_SIN_NINGUNA)
    expect(mensajeDeLista(conocidas([]), 'pizza')).toBe(RECETAS_SIN_NINGUNA)
  })

  test('sin recetas y sin conexión, solo «Todavía no hay recetas.»', () => {
    expect(mensajeDeLista(conocidas([], { conConexion: false }), '')).toBe(TODAVIA_NO_HAY_RECETAS)
    expect(mensajeDeLista(conocidas([], { conConexion: false }), 'pizza')).toBe(TODAVIA_NO_HAY_RECETAS)
  })

  test('mientras las recetas no se saben, ningún mensaje', () => {
    expect(mensajeDeLista(conocidas([], { sabidas: false }), '')).toBeNull()
    expect(mensajeDeLista(conocidas([], { sabidas: false, conConexion: false }), 'pizza')).toBeNull()
  })

  test('con recetas, sin resultados o con resultados, con o sin conexión', () => {
    expect(mensajeDeLista(conocidas(todas), 'pizza ')).toBe(noHayRecetasCon('pizza '))
    expect(mensajeDeLista(conocidas(todas, { conConexion: false }), 'pizza ')).toBe(noHayRecetasCon('pizza '))
    expect(mensajeDeLista(conocidas(todas), 'zapa')).toBeNull()
  })
})

describe('sugerencias', () => {
  const recetas = [
    receta('r1', 'Limonada', {
      ingredientes: [ingrediente('i1', 'Limón', 4), ingrediente('i2', 'Azúcar', 1, 'taza'), ingrediente('i3', 'Agua', 1, 'litro')],
    }),
    receta('r2', 'Tarta', {
      ingredientes: [
        ingrediente('i4', 'Zapallo', 1, 'kg'),
        ingrediente('i5', 'Cebolla de verdeo', 2, 'tallos'),
        ingrediente('i6', 'Sal', null, 'a gusto'),
      ],
    }),
    receta('r3', 'Pollo', { ingredientes: [ingrediente('i7', 'limon', 2), ingrediente('i8', 'agua', 1, 'Litro')] }),
  ]

  test.each([
    ['nombre', 'al', ['Zapallo', 'Sal']],
    ['nombre', 'LIMON', ['Limón']],
    ['nombre', 'taza', []],
    ['unidad', 'ta', ['taza', 'tallos']],
    ['unidad', 'lim', []],
  ] as const)('en el %s, «%s» sugiere lo que lo tiene en cualquier parte', (campo, escrito, sugeridas) => {
    expect(sugerencias(recetas, campo, escrito)).toEqual(sugeridas)
  })

  test('cada sugerencia aparece una vez, como está guardada', () => {
    expect(sugerencias(recetas, 'nombre', 'agua')).toEqual(['Agua'])
    expect(sugerencias(recetas, 'unidad', 'litro')).toEqual(['litro'])
  })

  test('sin nada escrito no sugiere nada', () => {
    expect(sugerencias(recetas, 'nombre', '  ')).toEqual([])
  })
})

describe('texto de la receta abierta', () => {
  test('el ingrediente muestra nombre, cantidad con coma y unidad, sin lo que no tiene', () => {
    expect(textoDeIngrediente({ nombre: 'Harina', cantidad: 2.5, unidad: 'kg' })).toBe('Harina 2,5 kg')
    expect(textoDeIngrediente({ nombre: 'Lechuga', cantidad: 1, unidad: null })).toBe('Lechuga 1')
    expect(textoDeIngrediente({ nombre: 'Sal', cantidad: null, unidad: 'pizca' })).toBe('Sal pizca')
    expect(textoDeIngrediente({ nombre: 'Ajo', cantidad: null, unidad: null })).toBe('Ajo')
  })

  test('los carbohidratos por porción se muestran, también el cero, y sin dato no hay línea', () => {
    expect(textoDeCarbohidratos(30)).toBe('Carbohidratos por porción: 30 g')
    expect(textoDeCarbohidratos(0)).toBe('Carbohidratos por porción: 0 g')
    expect(textoDeCarbohidratos(null)).toBeNull()
  })
})
