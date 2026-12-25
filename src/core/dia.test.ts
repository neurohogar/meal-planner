import { describe, expect, test } from 'vitest'
import {
  agregarALaComida,
  cambiarPersonas,
  COMIDAS,
  DIA_VACIO,
  mensajeDelBuscador,
  opcionDeCrear,
  quitarDeLaComida,
  quitarRecetaDelDia,
  textoDePersonas,
  recetasDeLaComida,
  resultadosDelBuscador,
  TITULO_DE_COMIDA,
  validarPersonas,
  type Comida,
  type Dia,
} from './dia'
import type { Receta } from './receta'
import { BUSCADOR_SIN_RECETAS, ERROR_PERSONAS, noHayRecetasCon, TODAVIA_NO_HAY_RECETAS } from './textos'

const receta = (id: string, nombre: string, extra: Partial<Receta> = {}): Receta => ({
  id,
  nombre,
  ingredientes: [],
  porciones: null,
  carbohidratosPorPorcion: null,
  nota: null,
  ...extra,
})

const tarta = receta('t', 'Tarta de zapallo', { nota: 'Con masa casera' })
const ensalada = receta('e', 'Ensalada de frutas', {
  ingredientes: [{ id: 'i1', nombre: 'Banana', cantidad: 2, unidad: null }],
})
const limonada = receta('l', 'Limonada', { ingredientes: [{ id: 'i2', nombre: 'Limón', cantidad: 4, unidad: null }] })
const pollo = receta('p', 'Pollo al limón')
const recetas = [tarta, ensalada, limonada, pollo]

const comida = (...ids: string[]): Comida => ({ recetas: ids, personas: null })
const nombres = (lista: readonly Pick<Receta, 'nombre'>[]) => lista.map(({ nombre }) => nombre)

describe('las comidas de un día', () => {
  test('almuerzo y cena, en ese orden, con sus títulos', () => {
    expect(COMIDAS).toEqual(['almuerzo', 'cena'])
    expect(TITULO_DE_COMIDA).toEqual({ almuerzo: 'Almuerzo', cena: 'Cena' })
  })

  test('un día nuevo no tiene recetas ni personas', () => {
    expect(DIA_VACIO).toEqual({ almuerzo: comida(), cena: comida() })
  })
})

describe('agregar y quitar', () => {
  test('agregar va al final de esa comida y no toca la otra', () => {
    let dia: Dia = agregarALaComida(DIA_VACIO, 'almuerzo', 't')
    dia = agregarALaComida(dia, 'almuerzo', 'e')
    dia = agregarALaComida(dia, 'cena', 't')
    expect(dia).toEqual({ almuerzo: comida('t', 'e'), cena: comida('t') })
  })

  test('agregar una receta que ya está en esa comida la deja una sola vez, en su lugar', () => {
    const dia = agregarALaComida({ almuerzo: comida('t', 'e'), cena: comida() }, 'almuerzo', 't')
    expect(dia.almuerzo.recetas).toEqual(['t', 'e'])
  })

  test('agregar conserva las personas', () => {
    const dia = agregarALaComida({ almuerzo: { recetas: [], personas: 4 }, cena: comida() }, 'almuerzo', 't')
    expect(dia.almuerzo).toEqual({ recetas: ['t'], personas: 4 })
  })

  test('quitar saca la receta solo de esa comida y deja las demás en orden', () => {
    const dia = quitarDeLaComida({ almuerzo: comida('t', 'e', 'l'), cena: comida('e') }, 'almuerzo', 'e')
    expect(dia).toEqual({ almuerzo: comida('t', 'l'), cena: comida('e') })
  })

  test('quitar todas las recetas no borra las personas', () => {
    const dia = quitarDeLaComida({ almuerzo: { recetas: ['t'], personas: 8 }, cena: comida() }, 'almuerzo', 't')
    expect(dia.almuerzo).toEqual({ recetas: [], personas: 8 })
  })

  test('una receta borrada se quita de las dos comidas del día', () => {
    const dia = quitarRecetaDelDia({ almuerzo: comida('t', 'e'), cena: { recetas: ['t'], personas: 2 } }, 't')
    expect(dia).toEqual({ almuerzo: comida('e'), cena: { recetas: [], personas: 2 } })
  })
})

describe('las recetas que se ven en una comida', () => {
  test('en el orden en que se agregaron, con el nombre actual, sin las que ya no están en el grupo', () => {
    const renombrada = { ...tarta, nombre: 'Tarta de calabaza' }
    expect(nombres(recetasDeLaComida(comida('l', 'x', 't'), [renombrada, limonada]))).toEqual([
      'Limonada',
      'Tarta de calabaza',
    ])
  })
})

describe('Personas', () => {
  test.each([
    ['4', 4],
    ['1', 1],
    ['50', 50],
    [' 6 ', 6],
    ['', null],
    ['  ', null],
  ])('«%s» es %o', (escrito, personas) => {
    expect(validarPersonas(escrito)).toEqual({ ok: true, personas })
  })

  test.each(['0', '51', '60', '1,5', '1.5', '-4', 'muchas'])('«%s» es un error', (escrito) => {
    expect(validarPersonas(escrito)).toEqual({ ok: false, error: ERROR_PERSONAS })
  })

  test('cambiar las personas de una comida no toca sus recetas ni la otra comida', () => {
    const dia = cambiarPersonas({ almuerzo: comida('t'), cena: { recetas: [], personas: 3 } }, 'almuerzo', 4)
    expect(dia).toEqual({ almuerzo: { recetas: ['t'], personas: 4 }, cena: { recetas: [], personas: 3 } })
    expect(cambiarPersonas(dia, 'almuerzo', null).almuerzo).toEqual({ recetas: ['t'], personas: null })
  })
})

describe('el buscador de una comida', () => {
  test('busca como el de Recetas y muestra los nombres en orden alfabético', () => {
    expect(nombres(resultadosDelBuscador(recetas, comida(), ''))).toEqual([
      'Ensalada de frutas',
      'Limonada',
      'Pollo al limón',
      'Tarta de zapallo',
    ])
    expect(nombres(resultadosDelBuscador(recetas, comida(), 'LIMÓN'))).toEqual(['Limonada', 'Pollo al limón'])
    expect(nombres(resultadosDelBuscador(recetas, comida(), 'casera'))).toEqual(['Tarta de zapallo'])
    expect(nombres(resultadosDelBuscador(recetas, comida(), 'nana'))).toEqual(['Ensalada de frutas'])
  })

  test('no muestra las recetas que ya están en esa comida', () => {
    expect(nombres(resultadosDelBuscador(recetas, comida('l', 'p'), ''))).toEqual(['Ensalada de frutas', 'Tarta de zapallo'])
  })

  const conocidas = (lista: readonly Receta[], cambios: { sabidas?: boolean; conConexion?: boolean } = {}) => ({
    recetas: lista,
    sabidas: true,
    conConexion: true,
    ...cambios,
  })

  test('sin recetas y con el buscador vacío (sin contar espacios), invita a escribir un nombre', () => {
    expect(mensajeDelBuscador(conocidas([]), comida(), '')).toBe(BUSCADOR_SIN_RECETAS)
    expect(mensajeDelBuscador(conocidas([]), comida(), '   ')).toBe(BUSCADOR_SIN_RECETAS)
  })

  test('sin recetas y con texto, «Todavía no hay recetas.»', () => {
    expect(mensajeDelBuscador(conocidas([]), comida(), 'Milanesas')).toBe(TODAVIA_NO_HAY_RECETAS)
  })

  test('sin recetas y sin conexión, siempre «Todavía no hay recetas.»', () => {
    expect(mensajeDelBuscador(conocidas([], { conConexion: false }), comida(), '')).toBe(TODAVIA_NO_HAY_RECETAS)
    expect(mensajeDelBuscador(conocidas([], { conConexion: false }), comida(), 'Milanesas')).toBe(TODAVIA_NO_HAY_RECETAS)
  })

  test('mientras las recetas no se saben, ningún mensaje por falta de recetas', () => {
    expect(mensajeDelBuscador(conocidas([], { sabidas: false }), comida(), '')).toBeNull()
    expect(mensajeDelBuscador(conocidas([], { sabidas: false }), comida(), 'Milanesas')).toBeNull()
  })

  test('con texto y sin resultados lo dice con el texto tal como se escribió, con o sin conexión', () => {
    expect(mensajeDelBuscador(conocidas(recetas), comida(), 'pescado')).toBe(noHayRecetasCon('pescado'))
    expect(mensajeDelBuscador(conocidas(recetas), comida('t'), 'tarta de zapállo')).toBe(noHayRecetasCon('tarta de zapállo'))
    expect(mensajeDelBuscador(conocidas(recetas, { conConexion: false }), comida(), 'pescado')).toBe(noHayRecetasCon('pescado'))
  })

  test('con resultados, o sin texto, no hay mensaje', () => {
    expect(mensajeDelBuscador(conocidas(recetas), comida(), 'limon')).toBeNull()
    expect(mensajeDelBuscador(conocidas(recetas), comida('t', 'e', 'l', 'p'), '')).toBeNull()
  })
})

describe('«Crear «texto»»', () => {
  test('aparece con texto y sin resultados, con el texto tal como se escribió', () => {
    expect(opcionDeCrear(recetas, comida(), 'Milanesas')).toBe('Crear «Milanesas»')
    expect(opcionDeCrear(recetas, comida(), '··Ñoquis··'.replaceAll('·', ' '))).toBe('Crear «  Ñoquis  »')
  })

  test('aparece aunque el grupo no tenga recetas', () => {
    expect(opcionDeCrear([], comida(), 'Milanesas')).toBe('Crear «Milanesas»')
  })

  test('aparece si lo escrito es parte de una receta que ya está en esa comida, pero no su nombre', () => {
    expect(opcionDeCrear(recetas, comida('t'), 'Tarta')).toBe('Crear «Tarta»')
  })

  test('no aparece si ya hay una receta con ese nombre según la regla de nombre único', () => {
    expect(opcionDeCrear(recetas, comida('t'), 'tarta de zapállo')).toBeNull()
    expect(opcionDeCrear(recetas, comida('t'), 'TARTA DE ZAPALLO ')).toBeNull()
  })

  test('no aparece si hay resultados ni sin texto', () => {
    expect(opcionDeCrear(recetas, comida(), 'ensa')).toBeNull()
    expect(opcionDeCrear(recetas, comida('t', 'e', 'l', 'p'), '')).toBeNull()
    expect(opcionDeCrear([], comida(), '   ')).toBeNull()
  })
})

describe('el texto de Personas', () => {
  test('vacío sin número, el número si lo hay', () => {
    expect(textoDePersonas({ recetas: [], personas: null })).toBe('')
    expect(textoDePersonas({ recetas: [], personas: 4 })).toBe('4')
  })
})
