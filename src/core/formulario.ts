import {
  esFilaVacia,
  formatearCantidad,
  type CampoDeFila,
  type CampoDeReceta,
  type FilaEscrita,
  type Receta,
  type RecetaEscrita,
} from './receta'
import { OTRO_MIEMBRO_CAMBIO, PREGUNTA_DESCARTAR } from './textos'

/** El formulario de agregar o editar una receta. */
export interface Formulario extends RecetaEscrita {
  /**
   * La receta como estaba cuando el formulario se abrió o se actualizó por última vez con lo que guardó
   * otro miembro; null en una receta nueva. Contra ella se decide qué tocó quien edita.
   */
  base: Receta | null
  /** Cuántas filas nuevas se crearon, para darle a cada una una clave distinta. */
  filasNuevas: number
  /** S28 (§8): en una receta nueva, el nombre que puso la app al abrirla desde el buscador de un día; no cuenta como cambio. */
  nombreDeLaApp?: string
}

const CAMPOS: readonly CampoDeReceta[] = ['nombre', 'porciones', 'carbohidratosPorPorcion', 'nota']

const comoTexto = (valor: string | number | null | undefined): string => valor?.toString() ?? ''

function camposDe(receta: Receta | null): Record<CampoDeReceta, string> {
  return {
    nombre: comoTexto(receta?.nombre),
    porciones: comoTexto(receta?.porciones),
    carbohidratosPorPorcion: comoTexto(receta?.carbohidratosPorPorcion),
    nota: comoTexto(receta?.nota),
  }
}

function filasDe(receta: Receta | null): FilaEscrita[] {
  return (receta?.ingredientes ?? []).map((ingrediente) => ({
    clave: ingrediente.id,
    origen: ingrediente.id,
    nombre: ingrediente.nombre,
    cantidad: ingrediente.cantidad === null ? '' : formatearCantidad(ingrediente.cantidad),
    unidad: ingrediente.unidad ?? '',
  }))
}

/** S7: agrega una fila vacía al final. */
export function agregarFila(formulario: Formulario): Formulario {
  const filasNuevas = formulario.filasNuevas + 1
  const fila: FilaEscrita = { clave: `nueva-${filasNuevas}`, origen: null, nombre: '', cantidad: '', unidad: '' }
  return { ...formulario, filas: [...formulario.filas, fila], filasNuevas }
}

function abrir(receta: Receta | null): Formulario {
  return agregarFila({ campos: camposDe(receta), filas: filasDe(receta), base: receta, filasNuevas: 0 })
}

/** S18: el formulario de «+», vacío y con una fila de ingrediente vacía. */
export function formularioNuevo(): Formulario {
  return abrir(null)
}

/** S28 (§8): el formulario de «Crear «texto»», nuevo y con el nombre tal como se escribió en el buscador. */
export function formularioDesdeElBuscador(buscado: string): Formulario {
  const formulario = abrir(null)
  return { ...escribirCampo(formulario, 'nombre', buscado), nombreDeLaApp: buscado }
}

/** S7, S33: el formulario de «Editar», con los datos de la receta (la cantidad con coma) y una fila vacía al final. */
export function formularioParaEditar(receta: Receta): Formulario {
  return abrir(receta)
}

/** Escribir reemplaza lo que había en el campo. */
export function escribirCampo(formulario: Formulario, campo: CampoDeReceta, valor: string): Formulario {
  return { ...formulario, campos: { ...formulario.campos, [campo]: valor } }
}

/** S7: cambiar una fila la deja en su lugar y sigue siendo la misma fila. */
export function escribirEnFila(formulario: Formulario, clave: string, campo: CampoDeFila, valor: string): Formulario {
  return {
    ...formulario,
    filas: formulario.filas.map((fila) => (fila.clave === clave ? { ...fila, [campo]: valor } : fila)),
  }
}

/** S7: quitar una fila deja las demás en orden. */
export function quitarFila(formulario: Formulario, clave: string): Formulario {
  return { ...formulario, filas: formulario.filas.filter((fila) => fila.clave !== clave) }
}

function mismaFila(a: FilaEscrita, b: FilaEscrita): boolean {
  return a.nombre === b.nombre && a.cantidad === b.cantidad && a.unidad === b.unidad
}

function mismosCampos(a: RecetaEscrita['campos'], b: RecetaEscrita['campos']): boolean {
  return CAMPOS.every((campo) => a[campo] === b[campo])
}

/** Lo que se ve del formulario: los campos y las filas con algo escrito, en orden. */
function seVeIgual(a: RecetaEscrita, b: RecetaEscrita): boolean {
  const filasA = a.filas.filter((fila) => !esFilaVacia(fila))
  const filasB = b.filas.filter((fila) => !esFilaVacia(fila))
  return (
    mismosCampos(a.campos, b.campos) &&
    filasA.length === filasB.length &&
    filasA.every((fila, i) => mismaFila(fila, filasB[i]))
  )
}

/**
 * S18, S49, S28 (§8): «Cancelar» pregunta «¿Descartar los cambios?» solo si quien edita cambió algo desde que se
 * abrió el formulario o desde la última actualización; lo que trajo la actualización y el nombre que puso la app
 * desde el buscador de un día no cuentan. Si no, null.
 */
export function preguntaAlCancelar(formulario: Formulario): string | null {
  const campos = camposDe(formulario.base)
  if (formulario.nombreDeLaApp !== undefined) campos.nombre = formulario.nombreDeLaApp
  const comoSeAbrio = { campos, filas: filasDe(formulario.base) }
  return seVeIgual(formulario, comoSeAbrio) ? null : PREGUNTA_DESCARTAR
}

export interface FormularioActualizado {
  formulario: Formulario
  /** «Otro miembro cambió esta receta.» si cambió algo de lo que se ve, o null. */
  aviso: string | null
}

/** S40 a S45, S48: las filas que quedan, cada una como una unidad identificada por su origen. */
function combinarFilas(formulario: Formulario, guardada: Receta): FilaEscrita[] {
  const deLaBase = new Map(filasDe(formulario.base).map((fila) => [fila.clave, fila]))
  const delOtro = filasDe(guardada)
  const porOrigenDelOtro = new Map(delOtro.map((fila) => [fila.clave, fila]))
  const quedan: FilaEscrita[] = []
  for (const fila of formulario.filas) {
    const original = fila.origen === null ? undefined : deLaBase.get(fila.origen)
    if (!original) {
      quedan.push(fila)
      continue
    }
    const laDelOtro = porOrigenDelOtro.get(original.clave)
    const tocada = !mismaFila(fila, original)
    // Tocada se queda; si el otro la borró, al guardar vuelve como fila nueva.
    if (tocada) quedan.push(laDelOtro ? fila : { ...fila, origen: null })
    else if (laDelOtro) quedan.push({ ...laDelOtro, clave: fila.clave })
  }
  // Las nuevas de quien edita son las que siguen a la última fila que venía de la receta.
  const ultimaDeLaReceta = formulario.filas.findLastIndex((fila) => fila.origen !== null && deLaBase.has(fila.origen))
  const nuevasDeQuienEdita = formulario.filas.slice(ultimaDeLaReceta + 1).map(({ clave }) => clave)
  const dondeVanLasDelOtro = quedan.findIndex(({ clave }) => nuevasDeQuienEdita.includes(clave))
  const agregadasPorElOtro = delOtro.filter((fila) => !deLaBase.has(fila.clave))
  const corte = dondeVanLasDelOtro === -1 ? quedan.length : dondeVanLasDelOtro
  return [...quedan.slice(0, corte), ...agregadasPorElOtro, ...quedan.slice(corte)]
}

/**
 * S38 a S48: actualiza el formulario abierto con la receta que guardó otro miembro. Cada campo y cada fila
 * que quien edita tocó (distinto de `formulario.base`) se queda; lo que cambió solo el otro se actualiza.
 * Después, la receta del otro pasa a ser la base. Avisa solo si cambió algo de lo que se ve.
 */
export function actualizarConLoGuardado(formulario: Formulario, guardada: Receta): FormularioActualizado {
  const camposDeLaBase = camposDe(formulario.base)
  const camposDelOtro = camposDe(guardada)
  const campos = { ...formulario.campos }
  for (const campo of CAMPOS) {
    if (formulario.campos[campo] === camposDeLaBase[campo]) campos[campo] = camposDelOtro[campo]
  }
  const actualizado: Formulario = { ...formulario, campos, filas: combinarFilas(formulario, guardada), base: guardada }
  return { formulario: actualizado, aviso: seVeIgual(formulario, actualizado) ? null : OTRO_MIEMBRO_CAMBIO }
}
