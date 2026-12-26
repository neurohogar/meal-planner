import assert from 'node:assert/strict'
import { queHaceElAtras, focoAlCerrarElBuscador, type Foco, type Lugar } from '../../src/core/lugar'
import { fechaCompleta } from '../../src/core/mes'
import { fechaEscrita } from './diario'
import { claveDelItem } from './compras'
import { enfocarAlVolver, lugarDe, situacionDelAtras } from './lugar'
import { filaDeLaCantidad, recetasDeLaPersona } from './recetas'
import { cancelar, limpiar, recibido, vista } from './repositorio'
import { steps } from './index'
import type { StepDefinition, World } from './world'

const COLUMNA = '<[A-Za-z0-9_]+>'

/** Hace lo que dice el texto de otro paso, con las mismas palabras que él. */
export function hacerComoElPaso(w: World, texto: string): void {
  const coinciden = steps.flatMap((definicion) => {
    const m = definicion.pattern.exec(texto)
    return m ? [{ definicion, capturas: m.slice(1) }] : []
  })
  if (coinciden.length !== 1) throw new Error(`Paso no soportado o ambiguo (${coinciden.length}): "${texto}"`)
  coinciden[0].definicion.run(w, ...coinciden[0].capturas)
}

/** Va a la pantalla que `core` dice, con lo que cada pantalla conserva (el mes, el rango, lo escrito en Recetas). */
function irA(w: World, persona: string, a: Lugar): void {
  const v = vista(w, persona)
  v.recetaId = null
  v.formulario = null
  v.sugiriendo = null
  v.buscadorDia = null
  switch (a.pantalla) {
    case 'sin-grupo':
      v.creandoGrupo = false
      return
    case 'calendario':
    case 'recetas':
    case 'compras':
      v.destino = a.pantalla
      v.dia = null
      return
    case 'dia':
      v.destino = 'dia'
      v.dia = a.fecha
      return
    case 'receta':
      v.destino = 'receta'
      v.recetaId = a.recetaId
      v.origen = a.dia ? 'dia' : 'lista'
      v.dia = a.dia
      return
    default:
      throw new Error(`El atrás no lleva a la pantalla "${a.pantalla}"`)
  }
}

function cerrarElBuscador(w: World, persona: string): void {
  const v = vista(w, persona)
  assert.ok(v.buscadorDia, `${persona} no tiene el buscador del día abierto`)
  v.foco = focoAlCerrarElBuscador(v.buscadorDia.comida)
  v.buscadorDia = null
}

function usarElAtras(w: World, persona: string): void {
  const desde = lugarDe(w, persona)
  const atras = queHaceElAtras(situacionDelAtras(w, persona))
  vista(w, persona).atras = atras
  switch (atras.tipo) {
    case 'nada':
    case 'salir':
      return
    case 'cerrar-pregunta':
      return cancelar(w, persona)
    case 'cerrar-buscador':
      return cerrarElBuscador(w, persona)
    case 'preguntar': {
      const v = limpiar(w, persona)
      v.pregunta = atras.pregunta
      v.pendiente = { tipo: 'descartar' }
      return
    }
    case 'volver':
      irA(w, persona, atras.a)
      enfocarAlVolver(w, persona, desde)
  }
}

function saleDeLaApp(w: World, persona: string): void {
  const v = vista(w, persona)
  assert.equal(v.atras?.tipo, 'salir', `${persona} no salió de la app con el atrás`)
  assert.deepEqual([v.pregunta, v.aviso], [null, null], `${persona} ve algo de la app al salir`)
}

// El foco

const CAMPOS_DE_RECETA = { nombre: 'nombre', porciones: 'porciones', 'carbohidratos por porción': 'carbohidratosPorPorcion', nota: 'nota' } as const
const CAMPOS_DE_FILA = { 'nombre del ingrediente': 'nombre', cantidad: 'cantidad', unidad: 'unidad' } as const

function tituloVisto(w: World, persona: string): string {
  const v = vista(w, persona)
  const { pantalla } = recibido(w, persona)
  if (pantalla === 'dia' && v.dia) return fechaCompleta(v.dia)
  if (pantalla === 'receta') return recetasDeLaPersona(w, persona).find((r) => r.id === v.recetaId)?.nombre ?? ''
  return ''
}

function elCampo(w: World, persona: string, campo: string): Foco {
  if (campo in CAMPOS_DE_RECETA) return { en: 'campo', campo: CAMPOS_DE_RECETA[campo as keyof typeof CAMPOS_DE_RECETA] }
  assert.ok(campo in CAMPOS_DE_FILA, `Campo desconocido: "${campo}"`)
  const abierto = vista(w, persona).formulario
  assert.ok(abierto, `${persona} no tiene un formulario abierto`)
  return { en: 'fila', clave: filaDeLaCantidad(abierto).clave, campo: CAMPOS_DE_FILA[campo as keyof typeof CAMPOS_DE_FILA] }
}

/** El foco que dice el feature, con el título o la lista que nombra en lo que se ve. */
function focoEsperado(w: World, persona: string, texto: string): Foco {
  let m = /^el título "(.+)"$/.exec(texto)
  if (m) {
    assert.equal(tituloVisto(w, persona), m[1])
    return { en: 'titulo' }
  }
  if (texto === 'el título de la pestaña Recetas') {
    assert.equal(recibido(w, persona).pantalla, 'recetas')
    return { en: 'titulo' }
  }
  m = /^el campo (.+)$/.exec(texto)
  if (m) return elCampo(w, persona, m[1])
  m = /^el día (.+)$/.exec(texto)
  if (m) return { en: 'dia', fecha: fechaEscrita(m[1]) }
  m = /^la receta "(.+)"$/.exec(texto)
  if (m) {
    const receta = recetasDeLaPersona(w, persona).find((r) => r.nombre === m![1])
    assert.ok(receta, `${persona} no ve la receta "${m[1]}"`)
    return { en: 'receta', recetaId: receta.id }
  }
  m = /^el botón "(Editar|\+)"$/.exec(texto)
  if (m) return { en: 'boton', boton: m[1] as 'Editar' | '+' }
  m = /^el buscador (del almuerzo|de la cena)$/.exec(texto)
  if (m) return { en: 'buscador', comida: m[1] === 'del almuerzo' ? 'almuerzo' : 'cena' }
  m = /^el ítem "(.+)"$/.exec(texto)
  if (m) return { en: 'item', clave: claveDelItem(w, persona, m[1]) }
  throw new Error(`Foco desconocido: "${texto}"`)
}

function tieneElFocoEn(w: World, persona: string, texto: string): void {
  assert.deepEqual(vista(w, persona).foco, focoEsperado(w, persona, texto))
}

function aprietaEscape(w: World, persona: string): void {
  cerrarElBuscador(w, persona)
}

export const pasosDeAtras: StepDefinition[] = [
  { pattern: /^(\S+) usa el atrás$/, run: usarElAtras },
  { pattern: /^(\S+) aprieta Escape$/, run: aprietaEscape },
  { pattern: /^(\S+) sale de la app$/, run: saleDeLaApp },
  { pattern: new RegExp(`^(\\S+) ve (${COLUMNA})$`), run: (w, p, pantalla) => hacerComoElPaso(w, `${p} ve ${pantalla}`) },
  { pattern: new RegExp(`^(\\S+) tiene el foco en (${COLUMNA})$`), run: tieneElFocoEn },
]
