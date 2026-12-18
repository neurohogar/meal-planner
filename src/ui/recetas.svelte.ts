import {
  alCambiarLasRecetas,
  borrarReceta as borrarEnLaBase,
  guardarReceta as guardarEnLaBase,
  leerRecetas as leerDeLaBase,
} from '../adapters/recetas'
import {
  actualizarConLoGuardado,
  agregarFila,
  escribirCampo,
  escribirEnFila,
  formularioNuevo,
  formularioParaEditar,
  preguntaAlCancelar,
  quitarFila,
  type Formulario,
} from '../core/formulario'
import { errorDeNombreRepetido, validarReceta, type CampoDeFila, type CampoDeReceta, type ErroresDeReceta, type Receta } from '../core/receta'
import { ACCION_FALLIDA, RECETA_BORRADA, preguntaDeBorrarReceta, yaHayUnaReceta } from '../core/textos'

export type VistaDeRecetas = 'lista' | 'receta' | 'formulario'

/** Pregunta en pantalla: qué se hace si la persona confirma. */
export interface PreguntaDeRecetas {
  tipo: 'descartar' | 'borrar'
  texto: string
}

export const recetasEstado = $state({
  /** Las recetas del grupo, como las confirmó la base. */
  recetas: [] as Receta[],
  /** Ya se leyeron al menos una vez. */
  leidas: false,
  buscado: '',
  vista: 'lista' as VistaDeRecetas,
  /** La receta que se ve o se edita; null en la lista y en el formulario de una receta nueva. */
  abierta: null as string | null,
  formulario: null as Formulario | null,
  errores: null as ErroresDeReceta | null,
  /** «Ya hay una receta «X».» */
  errorDeNombre: null as string | null,
  /** «Otro miembro cambió esta receta.» */
  avisoDelFormulario: null as string | null,
  /** «Esta receta se borró.» */
  avisoDeLista: null as string | null,
  /** Aviso de acción fallida. */
  aviso: null as string | null,
  pregunta: null as PreguntaDeRecetas | null,
  ocupado: false,
})

let grupoActual: string | null = null
/** Cambia cuando se cambia de grupo o se cierra la sesión: lo que responde de antes no cuenta. */
let generacion = 0
let ultimaLectura = 0
let lecturaEnCurso: Promise<void> = Promise.resolve()
/** La receta que esta persona está borrando: que desaparezca no es un aviso. */
let borrando: string | null = null

export function recetaAbierta(): Receta | null {
  return recetasEstado.recetas.find((receta) => receta.id === recetasEstado.abierta) ?? null
}

function volverALaLista() {
  const e = recetasEstado
  e.vista = 'lista'
  e.abierta = null
  e.formulario = null
  e.errores = null
  e.errorDeNombre = null
  e.avisoDelFormulario = null
  e.pregunta = null
}

function reiniciar() {
  const e = recetasEstado
  generacion++
  volverALaLista()
  e.recetas = []
  e.leidas = false
  e.buscado = ''
  e.avisoDeLista = null
  e.aviso = null
  e.ocupado = false
  borrando = null
}

/** S21, S22, S27, S38 a S49: lo que leyó la base pasa a la lista, a la receta abierta y al formulario abierto. */
function aplicarLectura(nuevas: Receta[]) {
  const e = recetasEstado
  e.recetas = nuevas
  e.leidas = true
  e.aviso = null
  if (e.abierta === null) return
  const actual = nuevas.find((receta) => receta.id === e.abierta)
  if (!actual) {
    // S22: se vuelve a la lista y lo que se estaba editando no se guarda.
    const avisar = e.abierta !== borrando
    volverALaLista()
    if (avisar) e.avisoDeLista = RECETA_BORRADA
    return
  }
  const base = e.formulario?.base
  // Mientras esta persona guarda, lo que cambia es lo suyo.
  if (e.vista === 'formulario' && e.formulario && base && !e.ocupado && JSON.stringify(base) !== JSON.stringify(actual)) {
    const { formulario, aviso } = actualizarConLoGuardado(e.formulario, actual)
    e.formulario = formulario
    if (aviso) e.avisoDelFormulario = aviso
  }
}

async function leer(numero: number): Promise<void> {
  const de = generacion
  try {
    const nuevas = await leerDeLaBase()
    // Una respuesta de otro grupo o de otra sesión no cuenta; una vieja no pisa a una más nueva.
    if (de === generacion && numero === ultimaLectura) aplicarLectura(nuevas)
  } catch (error) {
    if (de === generacion && !recetasEstado.leidas) recetasEstado.aviso = ACCION_FALLIDA
    throw error
  }
}

/** Lee todo de nuevo. Si llegó una lectura más nueva, espera a que termine. Falla si no hay conexión. */
export async function leerLasRecetas(): Promise<void> {
  const numero = ++ultimaLectura
  const lectura = leer(numero)
  lecturaEnCurso = lectura.catch(() => {})
  await lectura
  while (numero !== ultimaLectura) {
    const pendiente = lecturaEnCurso
    await pendiente
    if (pendiente === lecturaEnCurso) break
  }
}

/** Al volver a la app o recuperar la conexión: sin conexión se queda lo que había. */
export async function releerLasRecetas(): Promise<void> {
  if (grupoActual === null) return
  try {
    await leerLasRecetas()
  } catch {
    // Al volver la conexión se lee de nuevo.
  }
}

/** Las recetas son las del grupo que se ve: si cambia, lo del anterior sale de la pantalla y se lee el nuevo. */
export function usarElGrupo(grupoId: string | null): void {
  if (grupoId === grupoActual) return
  grupoActual = grupoId
  reiniciar()
  if (grupoId !== null) void releerLasRecetas()
}

let dejarDeEscuchar: (() => void) | null = null

export function escucharLasRecetas(): void {
  dejarDeEscuchar?.()
  const alVolver = () => void releerLasRecetas()
  dejarDeEscuchar = alCambiarLasRecetas(alVolver, alVolver)
}

/** Al irse la sesión: deja de escuchar y saca de la vista todo lo leído. */
export function olvidarLasRecetas(): void {
  dejarDeEscuchar?.()
  dejarDeEscuchar = null
  grupoActual = null
  reiniciar()
}

export function abrirReceta(id: string): void {
  const e = recetasEstado
  e.avisoDeLista = null
  e.aviso = null
  e.abierta = id
  e.vista = 'receta'
}

export function volverALaListaDeRecetas(): void {
  recetasEstado.avisoDeLista = null
  recetasEstado.aviso = null
  volverALaLista()
}

export function nuevaReceta(): void {
  const e = recetasEstado
  volverALaLista()
  e.avisoDeLista = null
  e.aviso = null
  e.formulario = formularioNuevo()
  e.vista = 'formulario'
}

export function editarReceta(): void {
  const e = recetasEstado
  const receta = recetaAbierta()
  if (!receta) return
  e.aviso = null
  e.errores = null
  e.errorDeNombre = null
  e.avisoDelFormulario = null
  e.formulario = formularioParaEditar(receta)
  e.vista = 'formulario'
}

function cambiarFormulario(cambiar: (formulario: Formulario) => Formulario) {
  const e = recetasEstado
  if (e.formulario && !e.ocupado) e.formulario = cambiar(e.formulario)
}

export function escribirEnElCampo(campo: CampoDeReceta, valor: string): void {
  cambiarFormulario((formulario) => escribirCampo(formulario, campo, valor))
  const e = recetasEstado
  if (e.errores?.campos[campo]) delete e.errores.campos[campo]
  if (campo === 'nombre') e.errorDeNombre = null
}

export function escribirEnLaFila(clave: string, campo: CampoDeFila, valor: string): void {
  cambiarFormulario((formulario) => escribirEnFila(formulario, clave, campo, valor))
  const errores = recetasEstado.errores?.filas[clave]
  if (errores?.[campo]) delete errores[campo]
}

export function agregarUnaFila(): void {
  cambiarFormulario(agregarFila)
}

export function quitarUnaFila(clave: string): void {
  cambiarFormulario((formulario) => quitarFila(formulario, clave))
}

/** Vuelve a la receta que se editaba, o a la lista si era nueva. */
function salirDelFormulario() {
  const e = recetasEstado
  const abierta = e.abierta
  volverALaLista()
  if (abierta !== null && recetasEstado.recetas.some((receta) => receta.id === abierta)) {
    e.abierta = abierta
    e.vista = 'receta'
  }
}

/** S18, S49: «Cancelar» pregunta solo si quien edita cambió algo. */
export function pedirCancelar(): void {
  const e = recetasEstado
  if (!e.formulario) return
  const pregunta = preguntaAlCancelar(e.formulario)
  if (pregunta === null) salirDelFormulario()
  else e.pregunta = { tipo: 'descartar', texto: pregunta }
}

/** S19 */
export function pedirBorrar(): void {
  const receta = recetaAbierta()
  if (!receta) return
  recetasEstado.aviso = null
  recetasEstado.pregunta = { tipo: 'borrar', texto: preguntaDeBorrarReceta(receta.nombre) }
}

export function cancelarLaPregunta(): void {
  recetasEstado.pregunta = null
}

export async function confirmarLaPregunta(): Promise<void> {
  const e = recetasEstado
  const pregunta = e.pregunta
  if (!pregunta || e.ocupado) return
  if (pregunta.tipo === 'descartar') {
    e.pregunta = null
    salirDelFormulario()
    return
  }
  await borrar()
}

async function borrar(): Promise<void> {
  const e = recetasEstado
  const id = e.abierta
  if (id === null) return
  e.ocupado = true
  borrando = id
  const de = generacion
  try {
    const estabaEnLaBase = await borrarEnLaBase(id)
    if (de !== generacion) return
    await leerLasRecetas().catch(() => {})
    if (de !== generacion) return
    volverALaLista()
    if (!estabaEnLaBase) e.avisoDeLista = RECETA_BORRADA
  } catch {
    if (de === generacion) {
      e.pregunta = null
      e.aviso = ACCION_FALLIDA
    }
  } finally {
    if (de === generacion) {
      borrando = null
      e.ocupado = false
    }
  }
}

/** S18, S20: valida, guarda y vuelve a la receta; si algo falla, el formulario queda como estaba. */
export async function guardar(): Promise<void> {
  const e = recetasEstado
  const formulario = e.formulario
  if (!formulario || e.ocupado) return
  e.aviso = null
  const validada = validarReceta(formulario)
  if (!validada.ok) {
    e.errores = validada.errores
    e.errorDeNombre = null
    return
  }
  e.errores = null
  e.errorDeNombre = errorDeNombreRepetido(validada.receta.nombre, e.recetas, e.abierta)
  if (e.errorDeNombre) return
  e.ocupado = true
  const de = generacion
  const id = e.abierta
  try {
    const resultado = await guardarEnLaBase(id, validada.receta)
    if (de !== generacion) return
    if (resultado.tipo === 'repetido') {
      e.errorDeNombre = yaHayUnaReceta(resultado.nombre)
      return
    }
    await leerLasRecetas().catch(() => {})
    if (de !== generacion) return
    volverALaLista()
    if (resultado.tipo === 'borrada') {
      e.avisoDeLista = RECETA_BORRADA
      return
    }
    if (e.recetas.some((receta) => receta.id === resultado.id)) {
      e.abierta = resultado.id
      e.vista = 'receta'
    }
  } catch {
    if (de === generacion) e.aviso = ACCION_FALLIDA
  } finally {
    if (de === generacion) e.ocupado = false
  }
}
