import { crearYAgregarALaComida as crearYAgregarEnLaBase } from '../adapters/calendario'
import {
  alCambiarLasRecetas,
  borrarReceta as borrarEnLaBase,
  guardarReceta as guardarEnLaBase,
  leerRecetas as leerDeLaBase,
} from '../adapters/recetas'
import type { NombreDeComida } from '../core/dia'
import type { RecetasConocidas } from '../core/pistas'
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
} from '../core/formulario'
import type { Fecha } from '../core/mes'
import { errorDeNombreRepetido, validarReceta, type CampoDeFila, type CampoDeReceta, type ErroresDeReceta, type Receta } from '../core/receta'
import { ACCION_FALLIDA, RECETA_BORRADA, preguntaDeBorrarReceta, yaHayUnaReceta } from '../core/textos'
import { avisarQueCambioLaLista } from './cambios-de-la-lista'
import { conConexion, marcarFalloDeLaRed, marcarLecturaOk, puedeLeer } from './conexion.svelte'
import { persistir } from './guardado.svelte'

export type VistaDeRecetas = 'lista' | 'receta' | 'formulario'

/** Pregunta en pantalla: qué se hace si la persona confirma. */
export interface PreguntaDeRecetas {
  tipo: 'descartar' | 'borrar'
  texto: string
}

/** S21, S29: la receta o el formulario se abrieron desde el detalle de un día; ahí se vuelve. */
export interface OrigenDelDia {
  fecha: Fecha
  /** Con valor, el formulario crea la receta y la agrega a esa comida. */
  crearEn: NombreDeComida | null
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
  /** Desde dónde se abrió lo que se ve: un día del calendario, o null si fue desde la lista de Recetas. */
  origen: null as OrigenDelDia | null,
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
  e.origen = null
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
  // Mientras esta persona guarda, lo que cambia es lo suyo.
  if (e.vista === 'formulario' && e.formulario?.base && !e.ocupado) {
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
    if (de === generacion && numero === ultimaLectura) {
      aplicarLectura(nuevas)
      persistir()
    }
    marcarLecturaOk()
  } catch (error) {
    // Sin conexión no es una falla de la acción: lo avisa el aviso de arriba.
    if (!marcarFalloDeLaRed(error) && de === generacion && !recetasEstado.leidas) recetasEstado.aviso = ACCION_FALLIDA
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
  if (grupoActual === null || !puedeLeer()) return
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

/** S8, S10: lo que el dispositivo sabe de las recetas del grupo, para decidir los mensajes y las pistas de un grupo sin recetas. */
export function recetasConocidas(): RecetasConocidas<Receta> {
  return { recetas: recetasEstado.recetas, sabidas: recetasEstado.leidas, conConexion: conConexion() }
}

/** S6: las recetas que había guardadas se ven enseguida, sin «Cargando…»; después llegan las de ahora. */
export function hidratarLasRecetas(recetas: readonly Receta[]): void {
  recetasEstado.recetas = [...recetas]
  recetasEstado.leidas = true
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

/** Con `origen`, la receta se abrió desde el detalle de un día (S21). */
export function abrirReceta(id: string, origen: OrigenDelDia | null = null): void {
  const e = recetasEstado
  e.avisoDeLista = null
  e.aviso = null
  e.abierta = id
  e.vista = 'receta'
  e.origen = origen
}

let alAgregarEnElDia: (() => void) | null = null

/** El calendario pide que se le avise cuando una receta se creó y se agregó a una comida. */
export function alAgregarDesdeElDia(alAgregar: () => void): void {
  alAgregarEnElDia = alAgregar
}

/** S27, S28: el formulario de receta nueva, con el nombre que se escribió en el buscador de una comida. */
export function nuevaRecetaDesdeElDia(fecha: Fecha, comida: NombreDeComida, buscado: string): void {
  const e = recetasEstado
  volverALaLista()
  e.avisoDeLista = null
  e.aviso = null
  e.formulario = formularioDesdeElBuscador(buscado)
  e.vista = 'formulario'
  e.origen = { fecha, crearEn: comida }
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
  const origen = e.origen
  volverALaLista()
  if (abierta !== null && recetasEstado.recetas.some((receta) => receta.id === abierta)) {
    e.abierta = abierta
    e.vista = 'receta'
    e.origen = origen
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
    // S27: borrar la receta la quita de sus días, y eso puede cambiar la lista de Compras.
    avisarQueCambioLaLista()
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
  const origen = e.origen
  const creandoEnElDia = id === null && origen?.crearEn ? { fecha: origen.fecha, comida: origen.crearEn } : null
  try {
    const resultado = creandoEnElDia
      ? await crearYAgregarEnLaBase(creandoEnElDia.fecha, creandoEnElDia.comida, validada.receta)
      : await guardarEnLaBase(id, validada.receta)
    if (resultado.tipo !== 'repetido') avisarQueCambioLaLista()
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
    // S29: lo que se creó desde un día se agrega a su comida y se vuelve al detalle del día, no a la receta.
    if (creandoEnElDia) {
      alAgregarEnElDia?.()
      return
    }
    if (e.recetas.some((receta) => receta.id === resultado.id)) {
      e.abierta = resultado.id
      e.vista = 'receta'
      e.origen = origen
    }
  } catch {
    if (de === generacion) e.aviso = ACCION_FALLIDA
  } finally {
    if (de === generacion) e.ocupado = false
  }
}
