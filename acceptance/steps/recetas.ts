import assert from 'node:assert/strict'
import * as formularioDelCore from '../../src/core/formulario'
import {
  actualizarConLoGuardado,
  agregarFila,
  escribirCampo,
  escribirEnFila,
  formularioNuevo,
  formularioParaEditar,
  preguntaAlCancelar,
  quitarFila,
} from '../../src/core/formulario'
import {
  errorDeNombreRepetido,
  esFilaVacia,
  formatearCantidad,
  mensajeDeLista,
  recetasDeLaLista,
  sugerencias,
  textoDePorciones,
  validarReceta,
  type CampoDeFila,
  type CampoDeReceta,
  type FilaEscrita,
  type Ingrediente,
  type Receta,
} from '../../src/core/receta'
import { agregarALaComida, mensajeDelBuscador } from '../../src/core/dia'
import { primerError } from '../../src/core/lugar'
import { RECETA_BORRADA, preguntaDeBorrarReceta } from '../../src/core/textos'
import { diaDeLaPersona, diaDelGrupo, guardarDia, quitarRecetaDeLosDias } from './diario'
import { mensajeDeCompras } from './compras'
import { reconciliarTildes } from './tildes'
import { conexionDe, loVisto, mensajeDelMesVisto, recetasConocidas } from './dispositivo'
import { enfocarAlAbrir, enfocarAlVolver, lugarDe } from './lugar'
import { aplicar, grupoDe, grupoNombrado, limpiar, recibido, vista } from './repositorio'
import type { FormularioAbierto, Vista, World } from './world'

const CAMPOS_DE_RECETA: Record<string, CampoDeReceta> = {
  nombre: 'nombre',
  porciones: 'porciones',
  'carbohidratos por porción': 'carbohidratosPorPorcion',
  nota: 'nota',
}

const CAMPOS_DE_FILA: Record<string, CampoDeFila> = {
  'nombre del ingrediente': 'nombre',
  cantidad: 'cantidad',
  unidad: 'unidad',
}

/** En los ejemplos, «·» es un espacio. */
export function escrito(valor: string): string {
  return valor.replaceAll('·', ' ')
}

function nuevoId(w: World, prefijo: string): string {
  w.contador += 1
  return `${prefijo}-${w.contador}`
}

// Lo que cada persona recibe

function grupoDeLaPersona(w: World, persona: string): string {
  const g = grupoDe(w, persona)
  if (!g) throw new Error(`${persona} no tiene grupo`)
  return g.id
}

export function recetasDeLaPersona(w: World, persona: string): Receta[] {
  return [...loVisto(w, persona).recetas]
}

function recetaDeLaPersona(w: World, persona: string, nombre: string): Receta {
  const receta = recetasDeLaPersona(w, persona).find((r) => r.nombre === nombre)
  if (!receta) throw new Error(`${persona} no ve la receta "${nombre}"`)
  return receta
}

function recetaDelGrupo(w: World, grupo: string, nombre: string): Receta {
  const receta = (w.recetas.get(grupoNombrado(w, grupo).id) ?? []).find((r) => r.nombre === nombre)
  if (!receta) throw new Error(`"${grupo}" no tiene la receta "${nombre}"`)
  return receta
}

function guardarEnElGrupo(w: World, grupoId: string, receta: Receta): void {
  const lista = w.recetas.get(grupoId) ?? []
  const hay = lista.some((r) => r.id === receta.id)
  w.recetas.set(grupoId, hay ? lista.map((r) => (r.id === receta.id ? receta : r)) : [...lista, receta])
  reconciliarTildes(w, grupoId)
}

// Estado inicial

export function grupoTieneRecetas(w: World, grupo: string, nombres: string[]): void {
  const g = grupoNombrado(w, grupo)
  for (const nombre of nombres) {
    guardarEnElGrupo(w, g.id, { id: nuevoId(w, 'receta'), nombre, ingredientes: [], porciones: null, carbohidratosPorPorcion: null, nota: null })
  }
}

function ingredienteEscrito(w: World, texto: string): Ingrediente {
  const m = /^(.+?)(?: \((.+)\))?$/.exec(texto)
  if (!m) throw new Error(`Ingrediente ilegible: "${texto}"`)
  const [, nombre, detalle] = m
  let cantidad: number | null = null
  let unidad: string | null = null
  if (detalle !== undefined) {
    const partes = /^(\d+(?:[.,]\d+)?)(?: (.+))?$/.exec(detalle)
    if (partes) {
      cantidad = Number(partes[1].replace(',', '.'))
      unidad = partes[2] ?? null
    } else {
      unidad = detalle
    }
  }
  return { id: nuevoId(w, 'ingrediente'), nombre, cantidad, unidad }
}

function cambiarReceta(w: World, grupo: string, nombre: string, cambio: (r: Receta) => Receta): void {
  const g = grupoNombrado(w, grupo)
  guardarEnElGrupo(w, g.id, cambio(recetaDelGrupo(w, grupo, nombre)))
}

function grupoDeLaReceta(w: World, nombre: string): string {
  const g = [...w.grupos.values()].find((candidato) => (w.recetas.get(candidato.id) ?? []).some((r) => r.nombre === nombre))
  if (!g) throw new Error(`Ningún grupo tiene la receta "${nombre}"`)
  return g.nombre
}

export function recetaTieneIngredientes(w: World, nombre: string, lista: string): void {
  const ingredientes = lista.split('; ').map((texto) => ingredienteEscrito(w, texto))
  cambiarReceta(w, grupoDeLaReceta(w, nombre), nombre, (r) => ({ ...r, ingredientes }))
}

export function recetaTiene(w: World, nombre: string, dato: 'porciones' | 'carbohidratosPorPorcion' | 'nota', valor: string): void {
  const nuevo = dato === 'nota' ? valor : Number(valor)
  cambiarReceta(w, grupoDeLaReceta(w, nombre), nombre, (r) => ({ ...r, [dato]: nuevo }))
}

// Pantallas

export function tenerAbiertaLaPestana(w: World, persona: string): void {
  const v = limpiar(w, persona)
  v.destino = 'recetas'
  v.recetaId = null
  v.formulario = null
  v.dia = null
  v.buscadorDia = null
  v.sugiriendo = null
}

export function buscar(w: World, persona: string, texto: string): void {
  vista(w, persona).buscador = escrito(texto)
}

/** Abre la receta desde la lista o desde el detalle de un día; volver lleva de nuevo ahí. */
function abrirReceta(w: World, persona: string, nombre: string, origen: 'lista' | 'dia'): void {
  const receta = recetaDeLaPersona(w, persona, nombre)
  const v = limpiar(w, persona)
  v.origen = origen
  v.buscadorDia = null
  v.destino = 'receta'
  v.recetaId = receta.id
  v.formulario = null
  v.sugiriendo = null
  enfocarAlAbrir(w, persona)
}

/** «P toca la receta "R"»: desde el detalle de un día abre R desde ese día; si no, desde la lista. */
export function tocarReceta(w: World, persona: string, nombre: string): void {
  abrirReceta(w, persona, nombre, vista(w, persona).destino === 'dia' ? 'dia' : 'lista')
}

function abrirFormulario(v: Vista, abierto: FormularioAbierto): void {
  v.destino = 'formulario'
  v.recetaId = abierto.recetaId
  v.formulario = abierto
  v.sugiriendo = null
}

export function tocarMas(w: World, persona: string): void {
  const v = limpiar(w, persona)
  grupoDeLaPersona(w, persona)
  v.origen = 'lista'
  abrirFormulario(v, { formulario: formularioNuevo(), recetaId: null, errores: null, aviso: null, reservadas: new Set(), agregarA: null })
  enfocarAlAbrir(w, persona)
}

/** «P toca "Editar"»: en la receta que está abierta. */
export function tocarEditarLaAbierta(w: World, persona: string): void {
  const receta = recetaAbierta(w, persona)
  const v = limpiar(w, persona)
  abrirFormulario(v, {
    formulario: formularioParaEditar(receta),
    recetaId: receta.id,
    errores: null,
    aviso: null,
    reservadas: new Set(),
    agregarA: null,
  })
  enfocarAlAbrir(w, persona)
}

/** «P toca "Editar" en "R"»: abre R desde la lista. */
export function tocarEditar(w: World, persona: string, nombre: string): void {
  abrirReceta(w, persona, nombre, 'lista')
  tocarEditarLaAbierta(w, persona)
}

export function tenerAbiertaLaEdicion(w: World, persona: string, nombre: string, conCambios: boolean): void {
  tocarEditar(w, persona, nombre)
  if (!conCambios) return
  const abierto = formularioDe(w, persona)
  abierto.formulario = escribirCampo(abierto.formulario, 'nota', `${abierto.formulario.campos.nota} (sin guardar)`)
}

function formularioDe(w: World, persona: string): FormularioAbierto {
  const abierto = vista(w, persona).formulario
  if (!abierto) throw new Error(`${persona} no tiene un formulario abierto`)
  return abierto
}

/** «P toca "Borrar"»: en la receta que está abierta. */
export function tocarBorrarLaAbierta(w: World, persona: string): void {
  const receta = recetaAbierta(w, persona)
  const v = limpiar(w, persona)
  v.pregunta = preguntaDeBorrarReceta(receta.nombre)
  v.pendiente = { tipo: 'borrar-receta', recetaId: receta.id }
}

/** «P toca "Borrar" en "R"»: abre R desde la lista. */
export function tocarBorrar(w: World, persona: string, nombre: string): void {
  abrirReceta(w, persona, nombre, 'lista')
  tocarBorrarLaAbierta(w, persona)
}

// El formulario

function ultimaFila(abierto: FormularioAbierto): FilaEscrita {
  const fila = abierto.formulario.filas[abierto.formulario.filas.length - 1]
  if (!fila) throw new Error('El formulario no tiene filas de ingrediente')
  return fila
}

/** «El campo cantidad» es el de la última fila de ingrediente: la última con un nombre escrito, o la última si ninguna lo tiene. */
export function filaDeLaCantidad(abierto: FormularioAbierto): FilaEscrita {
  const conNombre = abierto.formulario.filas.filter((f) => f.nombre !== '')
  return conNombre[conNombre.length - 1] ?? ultimaFila(abierto)
}

export function escribirEnElCampo(w: World, persona: string, valor: string, campo: string): void {
  const abierto = formularioDe(w, persona)
  const texto = escrito(valor)
  if (campo in CAMPOS_DE_RECETA) {
    abierto.formulario = escribirCampo(abierto.formulario, CAMPOS_DE_RECETA[campo], texto)
    return
  }
  if (!(campo in CAMPOS_DE_FILA)) throw new Error(`Campo desconocido: "${campo}"`)
  const delCampo = CAMPOS_DE_FILA[campo]
  const fila = delCampo === 'cantidad' ? filaDeLaCantidad(abierto) : ultimaFila(abierto)
  abierto.formulario = escribirEnFila(abierto.formulario, fila.clave, delCampo, texto)
  vista(w, persona).sugiriendo = delCampo === 'nombre' || delCampo === 'unidad' ? delCampo : null
}

export function escribirUnaNota(w: World, persona: string, largo: string): void {
  escribirEnElCampo(w, persona, 'a'.repeat(Number(largo)), 'nota')
}

function llenarFila(abierto: FormularioAbierto, clave: string, nombre: string, cantidad: string, unidad: string): void {
  let f = escribirEnFila(abierto.formulario, clave, 'nombre', escrito(nombre))
  f = escribirEnFila(f, clave, 'cantidad', escrito(cantidad))
  abierto.formulario = escribirEnFila(f, clave, 'unidad', escrito(unidad))
}

export function cargarIngrediente(w: World, persona: string, nombre: string, cantidad: string, unidad: string): void {
  const abierto = formularioDe(w, persona)
  const ultima = ultimaFila(abierto)
  if (!esFilaVacia(ultima) || abierto.reservadas.has(ultima.clave)) abierto.formulario = agregarFila(abierto.formulario)
  llenarFila(abierto, ultimaFila(abierto).clave, nombre, cantidad, unidad)
}

export function dejarFilaVacia(w: World, persona: string): void {
  const abierto = formularioDe(w, persona)
  abierto.formulario = agregarFila(abierto.formulario)
  abierto.reservadas.add(ultimaFila(abierto).clave)
}

function filaDelIngrediente(abierto: FormularioAbierto, nombre: string): FilaEscrita {
  const fila = abierto.formulario.filas.find((f) => f.nombre === nombre)
  if (!fila) throw new Error(`El formulario no tiene el ingrediente "${nombre}"`)
  return fila
}

export function quitarIngrediente(w: World, persona: string, nombre: string): void {
  const abierto = formularioDe(w, persona)
  abierto.formulario = quitarFila(abierto.formulario, filaDelIngrediente(abierto, nombre).clave)
}

export function cambiarIngrediente(w: World, persona: string, nombre: string, nuevo: string, cantidad: string, unidad: string): void {
  const abierto = formularioDe(w, persona)
  llenarFila(abierto, filaDelIngrediente(abierto, nombre).clave, nuevo, cantidad, unidad)
}

function sugeridas(w: World, persona: string): string[] {
  const v = vista(w, persona)
  const abierto = formularioDe(w, persona)
  if (!v.sugiriendo) throw new Error(`${persona} no está escribiendo un ingrediente ni una unidad`)
  return sugerencias(recetasDeLaPersona(w, persona), v.sugiriendo, ultimaFila(abierto)[v.sugiriendo])
}

export function elegirSugerencia(w: World, persona: string, sugerencia: string): void {
  assert.ok(sugeridas(w, persona).includes(sugerencia), `${persona} no ve la sugerencia "${sugerencia}"`)
  const abierto = formularioDe(w, persona)
  const campo = vista(w, persona).sugiriendo!
  abierto.formulario = escribirEnFila(abierto.formulario, ultimaFila(abierto).clave, campo, sugerencia)
}

// Guardar, cancelar y borrar

function cerrarFormulario(w: World, persona: string, v: Vista): void {
  const desde = lugarDe(w, persona)
  const volverA = v.formulario?.recetaId ?? null
  const desdeElBuscador = v.formulario?.agregarA != null
  v.formulario = null
  v.sugiriendo = null
  v.recetaId = volverA
  v.destino = volverA ? 'receta' : desdeElBuscador ? 'dia' : 'recetas'
  enfocarAlVolver(w, persona, desde)
}

export function tocarCancelar(w: World, persona: string): void {
  const v = limpiar(w, persona)
  const pregunta = preguntaAlCancelar(formularioDe(w, persona).formulario)
  if (pregunta === null) return cerrarFormulario(w, persona, v)
  v.pregunta = pregunta
  v.pendiente = { tipo: 'descartar' }
}

/** Las personas del grupo a las que les llega lo que cambia al momento: sin conexión o con una conexión lenta, llega después. */
function delGrupo(w: World, grupoId: string): string[] {
  return [...w.vistas.keys()].filter((persona) => grupoDe(w, persona)?.id === grupoId && conexionDe(w, persona) === 'si')
}

/** S21, S27, S38 a S49: lo que guarda una persona llega al momento a lo que ven las demás del grupo. */
function repartirLoGuardado(w: World, autora: string, grupoId: string, guardada: Receta): void {
  for (const persona of delGrupo(w, grupoId)) {
    const abierto = vista(w, persona).formulario
    if (persona === autora || abierto?.recetaId !== guardada.id) continue
    const { formulario, aviso } = actualizarConLoGuardado(abierto.formulario, guardada)
    abierto.formulario = formulario
    abierto.aviso = aviso ?? abierto.aviso
  }
}

/** S22, S2: si desaparece la receta que se ve o se edita, se vuelve a la lista (o al detalle del día) con un aviso. */
function repartirElBorrado(w: World, autora: string, grupoId: string, recetaId: string): void {
  for (const persona of delGrupo(w, grupoId)) {
    if (persona === autora || vista(w, persona).recetaId !== recetaId) continue
    verQueSeBorro(w, persona)
  }
}

function verQueSeBorro(w: World, persona: string): void {
  const v = vista(w, persona)
  const desde = lugarDe(w, persona)
  v.destino = v.origen === 'dia' && v.dia ? 'dia' : 'recetas'
  v.recetaId = null
  v.formulario = null
  v.pregunta = null
  v.pendiente = null
  v.mensaje = RECETA_BORRADA
  enfocarAlVolver(w, persona, desde)
}

/** S27: al llegar los datos, la receta que se ve o se edita se actualiza con lo que guardó otro miembro, o se vuelve a la lista si se borró. */
export function alLlegarLosDatos(w: World, persona: string): void {
  const v = vista(w, persona)
  if (!v.appAbierta || v.recetaId === null || conexionDe(w, persona) !== 'si') return
  const g = grupoDe(w, persona)
  const guardada = (g ? (w.recetas.get(g.id) ?? []) : []).find((r) => r.id === v.recetaId)
  if (!guardada) return verQueSeBorro(w, persona)
  const abierto = v.formulario
  if (!abierto || JSON.stringify(abierto.formulario.base) === JSON.stringify(guardada)) return
  const { formulario, aviso } = actualizarConLoGuardado(abierto.formulario, guardada)
  abierto.formulario = formulario
  abierto.aviso = aviso ?? abierto.aviso
}

function recordarComoEstaba(w: World, receta: Receta | undefined): void {
  if (receta && !w.originales.has(receta.id)) w.originales.set(receta.id, receta)
}

export function tocarGuardar(w: World, persona: string): void {
  const v = limpiar(w, persona)
  const abierto = formularioDe(w, persona)
  const validada = validarReceta(abierto.formulario)
  if (!validada.ok) {
    abierto.errores = validada.errores
    v.foco = primerError(validada.errores, abierto.formulario.filas)
    return
  }
  abierto.errores = null
  const grupoId = grupoDeLaPersona(w, persona)
  const lista = w.recetas.get(grupoId) ?? []
  const repetido = errorDeNombreRepetido(validada.receta.nombre, lista, abierto.recetaId)
  if (repetido) {
    v.mensaje = repetido
    return
  }
  aplicar(w, persona, () => {
    const desde = lugarDe(w, persona)
    const anterior = lista.find((r) => r.id === abierto.recetaId)
    if (abierto.recetaId && !anterior) throw new Error('La receta que se edita ya no existe')
    recordarComoEstaba(w, anterior)
    const { ingredientes, ...datos } = validada.receta
    const guardada: Receta = {
      ...datos,
      id: abierto.recetaId ?? nuevoId(w, 'receta'),
      ingredientes: ingredientes.map((i) => ({
        id: i.origen ?? nuevoId(w, 'ingrediente'),
        nombre: i.nombre,
        cantidad: i.cantidad,
        unidad: i.unidad,
      })),
    }
    guardarEnElGrupo(w, grupoId, guardada)
    v.formulario = null
    v.sugiriendo = null
    if (abierto.agregarA && v.dia) {
      // Crear desde el buscador: se guarda y se agrega a la comida como una sola acción, y se vuelve al detalle del día.
      guardarDia(w, grupoId, v.dia, agregarALaComida(diaDelGrupo(w, grupoId, v.dia), abierto.agregarA, guardada.id))
      v.recetaId = null
      v.destino = 'dia'
      enfocarAlVolver(w, persona, desde)
    } else {
      v.recetaId = guardada.id
      v.destino = 'receta'
      if (abierto.recetaId) enfocarAlVolver(w, persona, desde)
      else enfocarAlAbrir(w, persona)
    }
    repartirLoGuardado(w, persona, grupoId, guardada)
  })
}

function borrarReceta(w: World, persona: string, recetaId: string): void {
  const grupoId = grupoDeLaPersona(w, persona)
  const v = limpiar(w, persona)
  aplicar(w, persona, () => {
    const desde = lugarDe(w, persona)
    recordarComoEstaba(w, (w.recetas.get(grupoId) ?? []).find((r) => r.id === recetaId))
    w.recetas.set(grupoId, (w.recetas.get(grupoId) ?? []).filter((r) => r.id !== recetaId))
    quitarRecetaDeLosDias(w, grupoId, recetaId)
    reconciliarTildes(w, grupoId)
    v.destino = v.origen === 'dia' && v.dia ? 'dia' : 'recetas'
    v.recetaId = null
    v.formulario = null
    enfocarAlVolver(w, persona, desde)
    repartirElBorrado(w, persona, grupoId, recetaId)
  })
}

/** «Confirmar» las preguntas de recetas; false si la pendiente no es de recetas. */
export function confirmarDeRecetas(w: World, persona: string): boolean {
  const pendiente = vista(w, persona).pendiente
  if (pendiente?.tipo === 'descartar') {
    cerrarFormulario(w, persona, limpiar(w, persona))
    return true
  }
  if (pendiente?.tipo === 'borrar-receta') {
    borrarReceta(w, persona, pendiente.recetaId)
    return true
  }
  return false
}

// Acciones completas

export function agregarLaReceta(w: World, persona: string, nombre: string): void {
  tocarMas(w, persona)
  escribirEnElCampo(w, persona, nombre, 'nombre')
  tocarGuardar(w, persona)
}

export function editarLaReceta(w: World, persona: string, receta: string, valor: string, campo: string): void {
  tocarEditar(w, persona, receta)
  escribirEnElCampo(w, persona, valor, campo)
  tocarGuardar(w, persona)
}

export function borrarLaReceta(w: World, persona: string, nombre: string): void {
  tocarBorrar(w, persona, nombre)
  confirmarDeRecetas(w, persona)
}

// Resultados

export function recetaAbierta(w: World, persona: string): Receta {
  const v = vista(w, persona)
  assert.equal(recibido(w, persona).pantalla, 'receta', `${persona} no ve una receta`)
  const receta = recetasDeLaPersona(w, persona).find((r) => r.id === v.recetaId)
  assert.ok(receta, `${persona} ve una receta que ya no existe`)
  return receta
}

export function veLaPestana(w: World, persona: string): void {
  assert.equal(recibido(w, persona).pantalla, 'recetas')
}

export function veLaReceta(w: World, persona: string, nombre: string): void {
  assert.equal(recetaAbierta(w, persona).nombre, nombre)
}

function anotado(nombre: string, cantidad: string, unidad: string): string {
  const detalle = [cantidad, unidad].filter((parte) => parte !== '').join(' ')
  return detalle === '' ? nombre : `${nombre} (${detalle})`
}

function esperados(lista: string, vacio: string): string[] {
  return lista === vacio ? [] : lista.split('; ')
}

export function veLosIngredientes(w: World, persona: string, lista: string): void {
  const vistos = recetaAbierta(w, persona).ingredientes.map((i) =>
    anotado(i.nombre, i.cantidad === null ? '' : formatearCantidad(i.cantidad), i.unidad ?? ''),
  )
  assert.deepEqual(vistos, esperados(lista, 'ninguno'))
}

export function veElIngrediente(w: World, persona: string, nombre: string, cantidad: string, unidad: string): void {
  const hay = recetaAbierta(w, persona).ingredientes.some(
    (i) => i.nombre === nombre && (i.cantidad === null ? '' : formatearCantidad(i.cantidad)) === cantidad && (i.unidad ?? '') === unidad,
  )
  assert.ok(hay, `${persona} no ve el ingrediente "${nombre}" con cantidad "${cantidad}" y unidad "${unidad}"`)
}

export function veLasPorciones(w: World, persona: string, texto: string): void {
  assert.equal(textoDePorciones(recetaAbierta(w, persona).porciones) ?? 'ninguna', texto)
}

export function veLosCarbohidratos(w: World, persona: string, texto: string): void {
  const { carbohidratosPorPorcion } = recetaAbierta(w, persona)
  assert.equal(carbohidratosPorPorcion === null ? 'ninguno' : String(carbohidratosPorPorcion), texto)
}

export function veLaNota(w: World, persona: string, texto: string): void {
  assert.equal(recetaAbierta(w, persona).nota ?? 'ninguna', texto)
}

export function veUnaNotaDe(w: World, persona: string, largo: string): void {
  assert.equal(recetaAbierta(w, persona).nota?.length, Number(largo))
}

export function veLosBotonesDeLaReceta(w: World, persona: string): void {
  recetaAbierta(w, persona)
}

export function veElBotonMas(w: World, persona: string): void {
  assert.equal(recibido(w, persona).pantalla, 'recetas')
}

export function veLasRecetas(w: World, persona: string, lista: string): void {
  const nombres = recetasDeLaLista(recetasDeLaPersona(w, persona), vista(w, persona).buscador).map((r) => r.nombre)
  assert.deepEqual(nombres, lista === 'ninguna' ? [] : lista.split(', '))
}

export function lasRecetasDelGrupoSon(w: World, grupo: string, lista: string): void {
  const nombres = recetasDeLaLista(w.recetas.get(grupoNombrado(w, grupo).id) ?? [], '').map((r) => r.nombre)
  assert.deepEqual(nombres, lista === 'ninguna' ? [] : lista.split(', '))
}

export function laRecetaSigueComoEstaba(w: World, nombre: string): void {
  const original = [...w.originales.values()].find((r) => r.nombre === nombre)
  const todas = [...w.recetas.values()].flat()
  if (!original) {
    assert.ok(todas.some((r) => r.nombre === nombre), `No existe la receta "${nombre}"`)
    return
  }
  assert.deepEqual(todas.find((r) => r.id === original.id), original)
}

export function noVeRecetasDe(w: World, persona: string, grupo: string): void {
  const ajenas = new Set((w.recetas.get(grupoNombrado(w, grupo).id) ?? []).map((r) => r.id))
  const recibidas = recetasDeLaPersona(w, persona)
  assert.deepEqual(recibidas.filter((r) => ajenas.has(r.id)), [])
  assert.equal(ajenas.has(vista(w, persona).recetaId ?? ''), false)
}

/** El mensaje que se ve: el de la persona o, en la pestaña, el de la lista. */
export function mensajeVisto(w: World, persona: string): string | null {
  const v = vista(w, persona)
  if (v.mensaje !== null) return v.mensaje
  const pantalla = recibido(w, persona).pantalla
  if (pantalla === 'dia' && v.buscadorDia && v.dia) {
    return mensajeDelBuscador(recetasConocidas(w, persona), diaDeLaPersona(w, persona, v.dia)[v.buscadorDia.comida], v.buscadorDia.texto)
  }
  if (pantalla === 'compras') return mensajeDeCompras(w, persona)
  if (pantalla === 'calendario' && v.mes) return mensajeDelMesVisto(w, persona, v.mes)
  if (pantalla !== 'recetas') return null
  return mensajeDeLista(recetasConocidas(w, persona), v.buscador)
}

export function veUnErrorEnElCampo(w: World, persona: string, campo: string): void {
  const abierto = formularioDe(w, persona)
  assert.ok(abierto.errores, `${persona} no ve errores en el formulario`)
  if (campo in CAMPOS_DE_RECETA) {
    assert.ok(abierto.errores.campos[CAMPOS_DE_RECETA[campo]], `${persona} no ve un error en el campo ${campo}`)
    return
  }
  assert.ok(campo in CAMPOS_DE_FILA, `Campo desconocido: "${campo}"`)
  assert.ok(abierto.errores.filas[ultimaFila(abierto).clave]?.[CAMPOS_DE_FILA[campo]], `${persona} no ve un error en el campo ${campo}`)
}

export function veEnElCampo(w: World, persona: string, valor: string, campo: string): void {
  const abierto = formularioDe(w, persona)
  if (campo in CAMPOS_DE_RECETA) return assert.equal(abierto.formulario.campos[CAMPOS_DE_RECETA[campo]], escrito(valor))
  assert.ok(campo in CAMPOS_DE_FILA, `Campo desconocido: "${campo}"`)
  assert.equal(ultimaFila(abierto)[CAMPOS_DE_FILA[campo]], escrito(valor))
}

export function veEnElFormularioLosIngredientes(w: World, persona: string, lista: string): void {
  const filas = formularioDe(w, persona).formulario.filas.filter((fila) => !esFilaVacia(fila))
  assert.deepEqual(
    filas.map((f) => anotado(f.nombre, f.cantidad, f.unidad)),
    esperados(lista, 'ninguno'),
  )
}

export function veArribaDelFormulario(w: World, persona: string, texto: string): void {
  assert.equal(formularioDe(w, persona).aviso ?? 'ningún aviso', texto)
}

export function veLasSugerencias(w: World, persona: string, lista: string): void {
  assert.deepEqual([...sugeridas(w, persona)].sort(), esperados(lista.replaceAll(', ', '; '), 'ninguna').sort())
}

export function veUnaSolaSugerencia(w: World, persona: string, lista: string): void {
  const vistas = sugeridas(w, persona)
  assert.equal(vistas.length, 1)
  const campo = vista(w, persona).sugiriendo!
  const guardados = recetasDeLaPersona(w, persona).flatMap((r) => r.ingredientes.map((i) => i[campo]))
  const opciones = lista.split(', ')
  // Cada una de las que se nombran está guardada en alguna receta: la lista no puede inventar opciones.
  for (const opcion of opciones) assert.ok(guardados.includes(opcion), `"${opcion}" no está guardada en ninguna receta`)
  assert.ok(opciones.includes(vistas[0]), `"${vistas[0]}" no es una de: ${lista}`)
}

export function noPuedeReordenar(w: World, persona: string): void {
  formularioDe(w, persona)
  const acciones = Object.keys(formularioDelCore).filter((nombre) => /orden|mover|subir|bajar/i.test(nombre))
  assert.deepEqual(acciones, [], 'el formulario no ofrece reordenar filas')
}
