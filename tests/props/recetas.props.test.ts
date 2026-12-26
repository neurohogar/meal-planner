import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { claveDeComparacion, contiene } from '../../src/core/comparacion'
import {
  actualizarConLoGuardado,
  escribirCampo,
  escribirEnFila,
  formularioParaEditar,
  preguntaAlCancelar,
  quitarFila,
  type Formulario,
} from '../../src/core/formulario'
import {
  errorDeNombreRepetido,
  mensajeDeLista,
  recetasDeLaLista,
  sugerencias,
  validarReceta,
  type Ingrediente,
  type Receta,
} from '../../src/core/receta'
import { yaHayUnaReceta } from '../../src/core/textos'

const texto = fc.string({ maxLength: 12 })
const textoConAcentos = fc.string({ unit: fc.constantFrom('a', 'A', 'á', 'Á', 'e', 'é', 'ñ', 'Ñ', 'u', 'ü', ' ', 'l', 'L'), maxLength: 10 })

const ingredientes = fc
  .array(
    fc.record({
      nombre: fc.string({ minLength: 1, maxLength: 10 }),
      cantidad: fc.option(fc.integer({ min: 1, max: 500 }).map((n) => n / 4), { nil: null }),
      unidad: fc.option(fc.string({ minLength: 1, maxLength: 6 }), { nil: null }),
    }),
    { maxLength: 6 },
  )
  .map((lista): Ingrediente[] => lista.map((i, n) => ({ id: `i${n}`, ...i })))

const recetas = fc.record({
  nombre: fc.string({ minLength: 1, maxLength: 12 }),
  ingredientes,
  porciones: fc.option(fc.integer({ min: 1, max: 50 }), { nil: null }),
  carbohidratosPorPorcion: fc.option(fc.nat(500), { nil: null }),
  nota: fc.option(fc.string({ minLength: 1, maxLength: 20 }), { nil: null }),
})
const recetasConId = fc
  .array(recetas, { maxLength: 6 })
  .map((lista): Receta[] => lista.map((r, n) => ({ id: `r${n}`, ...r })))
const receta = recetas.map((r): Receta => ({ id: 'r', ...r }))

describe('clave de comparación', () => {
  it('es idempotente y no distingue mayúsculas, acentos ni espacios de los bordes', async () => {
    await fc.assert(
      fc.property(textoConAcentos, (t) => {
        const clave = claveDeComparacion(t)
        expect(claveDeComparacion(clave)).toBe(clave)
        expect(claveDeComparacion(`  ${t.toUpperCase()} `)).toBe(claveDeComparacion(t.toUpperCase()))
        expect(claveDeComparacion(t.toLocaleUpperCase('es'))).toBe(clave)
      }),
    )
  })

  it('contiene encuentra cualquier trozo del texto y el texto vacío está en todo', async () => {
    await fc.assert(
      fc.property(texto, fc.nat(12), fc.nat(12), (t, a, b) => {
        const [desde, hasta] = [Math.min(a, b), Math.max(a, b)]
        expect(contiene(t, t.slice(desde, hasta))).toBe(true)
        expect(contiene(t, '')).toBe(true)
      }),
    )
  })
})

describe('validación al guardar', () => {
  it('los textos se guardan recortados y validar lo ya validado no cambia nada', async () => {
    await fc.assert(
      fc.property(receta, fc.nat(3), (r, espacios) => {
        const borde = ' '.repeat(espacios)
        const filas = r.ingredientes.map((i, n) => ({
          clave: `c${n}`,
          origen: i.id,
          nombre: `${borde}${i.nombre}${borde}`,
          cantidad: i.cantidad === null ? '' : String(i.cantidad).replace('.', ','),
          unidad: i.unidad ?? '',
        }))
        const escrita = {
          campos: {
            nombre: `${borde}${r.nombre}${borde}`,
            porciones: r.porciones?.toString() ?? '',
            carbohidratosPorPorcion: r.carbohidratosPorPorcion?.toString() ?? '',
            nota: r.nota ?? '',
          },
          filas,
        }
        const primera = validarReceta(escrita)
        fc.pre(primera.ok && r.nombre.trim() !== '' && r.ingredientes.every((i) => i.nombre.trim() !== ''))
        if (!primera.ok) return
        expect(primera.receta.nombre).toBe(r.nombre.trim())
        expect(primera.receta.ingredientes.map((i) => i.nombre)).toEqual(r.ingredientes.map((i) => i.nombre.trim()))
        expect(primera.receta.ingredientes.map((i) => i.cantidad)).toEqual(r.ingredientes.map((i) => i.cantidad))
      }),
    )
  })

  it('las porciones válidas son los enteros de 1 a 50 y nada más', async () => {
    await fc.assert(
      fc.property(fc.integer({ min: -20, max: 100 }), (n) => {
        const resultado = validarReceta({
          campos: { nombre: 'X', porciones: String(n), carbohidratosPorPorcion: '', nota: '' },
          filas: [],
        })
        expect(resultado.ok).toBe(n >= 1 && n <= 50)
      }),
    )
  })

  it('una cantidad es válida si y solo si es mayor que cero', async () => {
    await fc.assert(
      fc.property(fc.integer({ min: -100, max: 100 }), (n) => {
        const resultado = validarReceta({
          campos: { nombre: 'X', porciones: '', carbohidratosPorPorcion: '', nota: '' },
          filas: [{ clave: 'a', origen: null, nombre: 'Sal', cantidad: String(n / 4), unidad: '' }],
        })
        expect(resultado.ok).toBe(n > 0)
      }),
    )
  })
})

describe('la lista', () => {
  it('está en orden alfabético, no inventa recetas y buscar vacío las muestra todas', async () => {
    await fc.assert(
      fc.property(recetasConId, (lista) => {
        const visibles = recetasDeLaLista(lista, '')
        expect(visibles).toHaveLength(lista.length)
        const claves = visibles.map((r) => claveDeComparacion(r.nombre))
        expect(claves).toEqual([...claves].sort((a, b) => a.localeCompare(b, 'es')))
      }),
    )
  })

  it('buscar encuentra la receta por su nombre, por un ingrediente o por la nota, y no la altera', async () => {
    await fc.assert(
      fc.property(recetasConId, fc.nat(5), (lista, n) => {
        fc.pre(lista.length > 0)
        const elegida = lista[n % lista.length]
        const antes = structuredClone(lista)
        expect(recetasDeLaLista(lista, elegida.nombre)).toContainEqual(elegida)
        for (const i of elegida.ingredientes) expect(recetasDeLaLista(lista, i.nombre)).toContainEqual(elegida)
        if (elegida.nota) expect(recetasDeLaLista(lista, elegida.nota)).toContainEqual(elegida)
        expect(lista).toEqual(antes)
      }),
    )
  })

  it('el mensaje aparece solo cuando no hay nada que mostrar', async () => {
    await fc.assert(
      fc.property(recetasConId, texto, fc.boolean(), (lista, buscado, conConexion) => {
        const conocidas = { recetas: lista, sabidas: true, conConexion }
        expect(mensajeDeLista(conocidas, buscado) === null).toBe(recetasDeLaLista(lista, buscado).length > 0)
      }),
    )
  })
})

describe('nombre repetido', () => {
  it('una receta no choca consigo misma y sí con otra de igual clave', async () => {
    await fc.assert(
      fc.property(recetasConId, textoConAcentos, (lista, nombre) => {
        const otras = lista.filter((r) => claveDeComparacion(r.nombre) !== claveDeComparacion(nombre))
        expect(errorDeNombreRepetido(nombre, otras, null)).toBeNull()
        const propia = { id: 'propia', nombre: nombre.toUpperCase() }
        expect(errorDeNombreRepetido(nombre, [...otras, propia], 'propia')).toBeNull()
        const error = errorDeNombreRepetido(nombre, [...otras, propia], null)
        expect(error).toBe(yaHayUnaReceta(propia.nombre))
      }),
    )
  })
})

describe('sugerencias', () => {
  it('no repiten por clave, salen de lo guardado y todas contienen lo escrito', async () => {
    await fc.assert(
      fc.property(recetasConId, texto, fc.constantFrom('nombre', 'unidad'), (lista, escrito, campo) => {
        const dadas = sugerencias(lista, campo, escrito)
        const claves = dadas.map(claveDeComparacion)
        expect(new Set(claves).size).toBe(claves.length)
        const guardadas = new Set(lista.flatMap((r) => r.ingredientes.map((i) => i[campo])))
        for (const s of dadas) {
          expect(guardadas.has(s)).toBe(true)
          expect(contiene(s, escrito)).toBe(true)
        }
        if (claveDeComparacion(escrito) === '') expect(dadas).toEqual([])
      }),
    )
  })
})

describe('formulario abierto', () => {
  const abierto = (r: Receta): Formulario => formularioParaEditar(r)

  it('si el otro guarda lo mismo, el formulario no cambia y no hay aviso', async () => {
    await fc.assert(
      fc.property(receta, (r) => {
        const { formulario, aviso } = actualizarConLoGuardado(abierto(r), r)
        expect(aviso).toBeNull()
        expect(formulario).toEqual(abierto(r))
      }),
    )
  })

  it('actualizar dos veces con lo mismo es igual que una, y sin aviso la segunda', async () => {
    await fc.assert(
      fc.property(receta, receta, texto, (r, otra, escrito) => {
        const guardada = { ...otra, id: r.id }
        const editado = escribirCampo(abierto(r), 'nota', escrito)
        const una = actualizarConLoGuardado(editado, guardada)
        const dos = actualizarConLoGuardado(una.formulario, guardada)
        expect(dos.formulario).toEqual(una.formulario)
        expect(dos.aviso).toBeNull()
      }),
    )
  })

  it('lo que quien edita tocó se queda aunque el otro cambie el mismo campo', async () => {
    await fc.assert(
      fc.property(receta, receta, texto, (r, otra, escrito) => {
        fc.pre(escrito !== (r.nota ?? ''))
        const guardada = { ...otra, id: r.id }
        const { formulario } = actualizarConLoGuardado(escribirCampo(abierto(r), 'nota', escrito), guardada)
        expect(formulario.campos.nota).toBe(escrito)
      }),
    )
  })

  it('lo que el otro cambió y quien edita no tocó se actualiza', async () => {
    await fc.assert(
      fc.property(receta, receta, (r, otra) => {
        const guardada = { ...otra, id: r.id }
        const { formulario } = actualizarConLoGuardado(abierto(r), guardada)
        expect(formulario.campos).toEqual(abierto(guardada).campos)
        expect(formulario.base).toEqual(guardada)
      }),
    )
  })

  it('cancelar sin cambios no pregunta, también después de actualizar', async () => {
    await fc.assert(
      fc.property(receta, receta, (r, otra) => {
        expect(preguntaAlCancelar(abierto(r))).toBeNull()
        const { formulario } = actualizarConLoGuardado(abierto(r), { ...otra, id: r.id })
        expect(preguntaAlCancelar(formulario)).toBeNull()
      }),
    )
  })

  it('cancelar pregunta cuando quien edita cambió un campo, y deja de hacerlo si lo deshace', async () => {
    await fc.assert(
      fc.property(receta, texto, (r, escrito) => {
        fc.pre(escrito !== (r.nota ?? ''))
        const cambiado = escribirCampo(abierto(r), 'nota', escrito)
        expect(preguntaAlCancelar(cambiado)).not.toBeNull()
        expect(preguntaAlCancelar(escribirCampo(cambiado, 'nota', r.nota ?? ''))).toBeNull()
      }),
    )
  })

  it('una fila tocada por quien edita sobrevive, y una quitada sigue quitada', async () => {
    await fc.assert(
      fc.property(receta, receta, (r, otra) => {
        fc.pre(r.ingredientes.length > 1)
        const f0 = abierto(r)
        const primera = f0.filas[0].clave
        const segunda = f0.filas[1].clave
        const editado = quitarFila(escribirEnFila(f0, primera, 'nombre', 'Tocada'), segunda)
        const { formulario } = actualizarConLoGuardado(editado, { ...otra, id: r.id })
        expect(formulario.filas.some((f) => f.nombre === 'Tocada')).toBe(true)
        expect(formulario.filas.some((f) => f.clave === segunda)).toBe(false)
      }),
    )
  })
})
