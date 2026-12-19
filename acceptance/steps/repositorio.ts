import { aQuienesPuedeSacar, quitarMiembro, sacarMiembro, sumarMiembro, type Grupo, type Persona } from '../../src/core/grupo'
import { abrirLink, confirmarCambio, confirmarSalida, preguntarSacar, preguntarSalida, type Confirmacion } from '../../src/core/decisiones'
import { validarNombreDeGrupo } from '../../src/core/nombre-grupo'
import { mesDe } from '../../src/core/mes'
import { pantallaAlAbrir, pantallaDe, type Pantalla } from '../../src/core/pantalla'
import { ACCION_FALLIDA, ENTRADA_FALLIDA, avisoDeSacado } from '../../src/core/textos'
import { RANGO_AL_ABRIR } from '../../src/core/rango'
import type { EleccionDeRango, Vista, World } from './world'

const LINK_INEXISTENTE = 'link-que-nunca-existio'

/** S11: al abrir la app, Compras muestra «Esta semana». */
function rangoAlAbrir(): EleccionDeRango {
  return { opcion: RANGO_AL_ABRIR, fechas: null, error: null }
}

function vistaVacia(): Vista {
  return { appAbierta: true, pregunta: null, avisoDeBorrado: null, mensaje: null, aviso: null, errorNombre: null,
    pendiente: null,
    destino: null,
    buscador: '',
    recetaId: null,
    formulario: null,
    sugiriendo: null,
    mes: null,
    ancho: 'angosta',
    dia: null,
    buscadorDia: null,
    origen: 'lista',
    errorPersonas: {},
    compras: rangoAlAbrir(),
  }
}

/** La persona existe desde que se la nombra: ya entró y tiene la app abierta. */
export function persona(w: World, nombre: string): Persona {
  let p = w.personas.get(nombre)
  if (!p) {
    p = { id: nombre, nombre, foto: null }
    w.personas.set(nombre, p)
    w.sesiones.add(nombre)
    w.vistas.set(nombre, vistaVacia())
  }
  return p
}

/** Quien actúa tiene que estar declarado antes en el escenario: un nombre mal escrito no crea a nadie. */
function declarada(w: World, nombre: string): void {
  if (!w.personas.has(nombre)) throw new Error(`${nombre} no está declarada en el escenario`)
}

export function vista(w: World, nombre: string): Vista {
  persona(w, nombre)
  return w.vistas.get(nombre)!
}

export function limpiar(w: World, nombre: string): Vista {
  const v = vista(w, nombre)
  v.pregunta = null
  v.avisoDeBorrado = null
  v.mensaje = null
  v.aviso = null
  v.errorNombre = null
  v.pendiente = null
  return v
}

export function grupoDe(w: World, nombre: string): Grupo | undefined {
  return [...w.grupos.values()].find((g) => g.miembros.some((m) => m.id === nombre))
}

export function grupoNombrado(w: World, nombre: string): Grupo {
  const g = [...w.grupos.values()].find((candidato) => candidato.nombre === nombre)
  if (!g) throw new Error(`No existe el grupo "${nombre}"`)
  return g
}

function grupoDelLink(w: World, codigo: string): Grupo | undefined {
  return [...w.grupos.values()].find((g) => g.codigo === codigo)
}

function nuevoCodigo(w: World): string {
  w.contador += 1
  return `link-${w.contador}`
}

function registrar(w: World, g: Grupo): void {
  w.grupos.set(g.id, g)
}

/** Lo que la pantalla le muestra a la persona. */
export interface Recibido {
  pantalla: Pantalla | 'dia' | 'receta' | 'formulario'
  grupo: { id: string; nombre: string; codigo: string; miembros: string[] } | null
}

export function recibido(w: World, nombre: string): Recibido {
  const g = grupoDe(w, nombre)
  const pantalla = pantallaDe({ conSesion: w.sesiones.has(nombre), tieneGrupo: g !== undefined })
  if (pantalla !== 'grupo' || !g) return { pantalla, grupo: null }
  return { pantalla: vista(w, nombre).destino ?? 'grupo', grupo: { id: g.id, nombre: g.nombre, codigo: g.codigo, miembros: g.miembros.map((m) => m.nombre) } }
}

// Estado inicial

export function crearGrupoCon(w: World, nombre: string, miembros: string[]): Grupo {
  const [primera, ...resto] = miembros.map((m) => persona(w, m))
  for (const p of [primera, ...resto]) {
    if (grupoDe(w, p.id)) throw new Error(`${p.nombre} ya tiene grupo`)
  }
  w.contador += 1
  const codigo = nuevoCodigo(w)
  let g: Grupo = { id: `grupo-${w.contador}`, nombre, codigo, miembros: [primera] }
  for (const p of resto) g = sumarMiembro(g, p)
  registrar(w, g)
  w.codigosIniciales.set(g.id, codigo)
  return g
}

export function sinGrupo(w: World, nombre: string): void {
  persona(w, nombre)
  if (grupoDe(w, nombre)) throw new Error(`${nombre} ya tiene grupo`)
}

export function noEntro(w: World, nombre: string): void {
  persona(w, nombre)
  w.sesiones.delete(nombre)
}

/** S1: quien tiene grupo, al abrir la app, ve la pestaña Calendario en el mes actual. */
function alAbrir(w: World, nombre: string): void {
  const v = vista(w, nombre)
  const pantalla = pantallaAlAbrir({ conSesion: w.sesiones.has(nombre), tieneGrupo: grupoDe(w, nombre) !== undefined })
  v.destino = pantalla === 'calendario' ? 'calendario' : null
  v.mes = pantalla === 'calendario' ? mesDe(w.hoy) : null
  v.dia = null
  v.buscadorDia = null
  v.origen = 'lista'
  v.errorPersonas = {}
  v.compras = rangoAlAbrir()
  v.recetaId = null
  v.formulario = null
  v.buscador = ''
  v.sugiriendo = null
}

export function abrirLaApp(w: World, nombre: string): void {
  declarada(w, nombre)
  const v = vista(w, nombre)
  if (!v.appAbierta) {
    v.appAbierta = true
    limpiar(w, nombre)
  }
  alAbrir(w, nombre)
}

export function cerrarYReabrir(w: World, nombre: string): void {
  limpiar(w, nombre)
  vista(w, nombre).appAbierta = true
  alAbrir(w, nombre)
}

/** La pantalla del grupo se abre desde el encabezado. */
export function abrirElGrupo(w: World, nombre: string): void {
  limpiar(w, nombre)
  vista(w, nombre).destino = 'grupo'
}

export function cerrarLaApp(w: World, nombre: string): void {
  vista(w, nombre).appAbierta = false
}

// Acciones

/** Hace el cambio solo si el repositorio responde; si no, avisa y no cambia nada. */
export function aplicar(w: World, nombre: string, cambio: () => void): void {
  if (!w.conexion) {
    vista(w, nombre).aviso = ACCION_FALLIDA
    return
  }
  cambio()
}

function mostrar(v: Vista, c: Confirmacion): void {
  v.pregunta = c.pregunta
  v.avisoDeBorrado = c.avisoDeBorrado
}

function borrar(w: World, g: Grupo): void {
  w.grupos.delete(g.id)
  w.recetas.delete(g.id)
  w.calendarios.delete(g.id)
  w.tildes.delete(g.id)
  w.borrados.push({ id: g.id, nombre: g.nombre, codigo: g.codigo })
}

function sacarDelGrupo(w: World, g: Grupo, nombre: string, borra: boolean): void {
  if (borra) borrar(w, g)
  else registrar(w, quitarMiembro(g, nombre))
}

export function entrar(w: World, nombre: string, resultado: string): void {
  persona(w, nombre)
  const v = limpiar(w, nombre)
  if (resultado === 'cancela' || resultado === 'Google falla') {
    v.aviso = ENTRADA_FALLIDA
    return
  }
  if (resultado !== 'elige su cuenta') throw new Error(`Resultado de Google desconocido: "${resultado}"`)
  w.sesiones.add(nombre)
  alAbrir(w, nombre)
  const invitacion = w.invitaciones.get(nombre)
  w.invitaciones.delete(nombre)
  if (invitacion !== undefined) abrirLinkConCodigo(w, nombre, invitacion)
}

export function cerrarSesion(w: World, nombre: string): void {
  limpiar(w, nombre)
  w.sesiones.delete(nombre)
}

export function crearGrupo(w: World, nombre: string, escrito: string): void {
  const p = persona(w, nombre)
  const v = limpiar(w, nombre)
  const validado = validarNombreDeGrupo(escrito.replaceAll('·', ' '))
  if (!validado.ok) {
    v.errorNombre = validado.error
    return
  }
  aplicar(w, nombre, () => {
    w.contador += 1
    const g: Grupo = { id: `grupo-${w.contador}`, nombre: validado.nombre, codigo: nuevoCodigo(w), miembros: [p] }
    registrar(w, g)
    w.codigosIniciales.set(g.id, g.codigo)
    vista(w, nombre).destino = 'grupo'
  })
}

export function abrirLinkConCodigo(w: World, nombre: string, codigo: string): void {
  declarada(w, nombre)
  const p = persona(w, nombre)
  const v = limpiar(w, nombre)
  const conSesion = w.sesiones.has(nombre)
  const resultado = abrirLink({
    personaId: conSesion ? p.id : null,
    grupoActual: conSesion ? (grupoDe(w, nombre) ?? null) : null,
    grupoDelLink: conSesion ? (grupoDelLink(w, codigo) ?? null) : null,
  })
  switch (resultado.tipo) {
    case 'guardar-invitacion':
      w.invitaciones.set(nombre, codigo)
      return
    case 'unirse':
      aplicar(w, nombre, () => unirse(w, p, codigo))
      return
    case 'ya-es-miembro':
      alAbrir(w, nombre)
      return
    case 'link-no-sirve':
      v.mensaje = resultado.mensaje
      return
    case 'preguntar':
      mostrar(v, resultado.confirmacion)
      v.pendiente = { tipo: 'cambio', codigo, vioAvisoDeBorrado: resultado.confirmacion.avisoDeBorrado !== null }
      return
  }
}

function unirse(w: World, p: Persona, codigo: string): void {
  const destino = grupoDelLink(w, codigo)
  if (!destino) return
  registrar(w, sumarMiembro(destino, p))
  vista(w, p.id).destino = 'grupo'
}

export function codigoVigente(w: World, nombreDelGrupo: string): string {
  return grupoNombrado(w, nombreDelGrupo).codigo
}

export function codigoAnterior(w: World, nombreDelGrupo: string): string {
  const anteriores = w.reemplazados.get(grupoNombrado(w, nombreDelGrupo).id) ?? []
  const anterior = anteriores[anteriores.length - 1]
  if (anterior === undefined) throw new Error(`El link de "${nombreDelGrupo}" nunca se reemplazó`)
  return anterior
}

export function codigoInexistente(): string {
  return LINK_INEXISTENTE
}

/** Reemplaza el link vigente del grupo. */
function reemplazarLink(w: World, g: Grupo, nuevo: string): void {
  w.reemplazados.set(g.id, [...(w.reemplazados.get(g.id) ?? []), g.codigo])
  registrar(w, { ...g, codigo: nuevo })
}

export function codigoReemplazadoDe(w: World, nombreDelGrupo: string): string {
  const g = grupoNombrado(w, nombreDelGrupo)
  reemplazarLink(w, g, nuevoCodigo(w))
  return codigoAnterior(w, nombreDelGrupo)
}

export function codigoDeUnGrupoBorrado(w: World): string {
  const fulano = persona(w, 'Fulano')
  const g = crearGrupoCon(w, 'Grupo borrado', [fulano.nombre])
  borrar(w, g)
  return g.codigo
}

export function nuevoLink(w: World, nombre: string): void {
  limpiar(w, nombre)
  const g = grupoDe(w, nombre)
  if (!g) throw new Error(`${nombre} no tiene grupo`)
  aplicar(w, nombre, () => reemplazarLink(w, g, nuevoCodigo(w)))
}

export function tocarSalir(w: World, nombre: string): void {
  const v = limpiar(w, nombre)
  const g = grupoDe(w, nombre)
  if (!g) throw new Error(`${nombre} no tiene grupo`)
  const c = preguntarSalida(g, nombre)
  mostrar(v, c)
  v.pendiente = { tipo: 'salir', vioAvisoDeBorrado: c.avisoDeBorrado !== null }
}

export function tocarSacar(w: World, nombre: string, objetivo: string): void {
  const v = limpiar(w, nombre)
  const g = grupoDe(w, nombre)
  if (!g) throw new Error(`${nombre} no tiene grupo`)
  const sacable = aQuienesPuedeSacar(g, nombre).find((m) => m.id === objetivo)
  if (!sacable) throw new Error(`${nombre} no ve el botón "Sacar" junto a ${objetivo}`)
  mostrar(v, preguntarSacar(sacable))
  v.pendiente = { tipo: 'sacar', personaId: sacable.id }
}

export function cancelar(w: World, nombre: string): void {
  limpiar(w, nombre)
}

export function confirmar(w: World, nombre: string): void {
  const antes = vista(w, nombre)
  const pendiente = antes.pendiente
  if (!pendiente) throw new Error(`${nombre} no tiene nada para confirmar`)
  const v = limpiar(w, nombre)
  const g = grupoDe(w, nombre)
  switch (pendiente.tipo) {
    case 'cambio':
      return confirmarElCambio(w, nombre, v, g, pendiente.codigo, pendiente.vioAvisoDeBorrado)
    case 'salir': {
      if (!g) throw new Error(`${nombre} no tiene grupo`)
      const r = confirmarSalida(g, nombre, pendiente.vioAvisoDeBorrado)
      if (r.tipo === 'preguntar') {
        mostrar(v, r.confirmacion)
        v.pendiente = { tipo: 'salir', vioAvisoDeBorrado: r.confirmacion.avisoDeBorrado !== null }
        return
      }
      aplicar(w, nombre, () => sacarDelGrupo(w, g, nombre, r.borraElGrupo))
      return
    }
    case 'sacar': {
      if (!g) throw new Error(`${nombre} no tiene grupo`)
      aplicar(w, nombre, () => {
        registrar(w, sacarMiembro(g, pendiente.personaId, nuevoCodigo(w)))
        w.reemplazados.set(g.id, [...(w.reemplazados.get(g.id) ?? []), g.codigo])
        const sacado = vista(w, pendiente.personaId)
        if (sacado.appAbierta) {
          limpiar(w, pendiente.personaId)
          sacado.mensaje = avisoDeSacado(g.nombre)
        }
      })
      return
    }
  }
}

function confirmarElCambio(w: World, nombre: string, v: Vista, g: Grupo | undefined, codigo: string, vio: boolean): void {
  const destino = grupoDelLink(w, codigo)
  const r = confirmarCambio({
    personaId: nombre,
    grupoActual: g ?? null,
    grupoDelLink: destino ?? null,
    vioAvisoDeBorrado: vio,
  })
  switch (r.tipo) {
    case 'cambiar':
      if (!g) throw new Error(`${nombre} no tiene grupo`)
      aplicar(w, nombre, () => {
        sacarDelGrupo(w, g, nombre, r.borraElAnterior)
        unirse(w, persona(w, nombre), codigo)
      })
      return
    case 'unirse':
      aplicar(w, nombre, () => unirse(w, persona(w, nombre), codigo))
      return
    case 'ya-es-miembro':
      alAbrir(w, nombre)
      return
    case 'guardar-invitacion':
      return
    case 'link-no-sirve':
      v.mensaje = r.mensaje
      return
    case 'preguntar':
      mostrar(v, r.confirmacion)
      v.pendiente = { tipo: 'cambio', codigo, vioAvisoDeBorrado: r.confirmacion.avisoDeBorrado !== null }
      return
  }
}

export function conConexionCortada(w: World, accion: () => void): void {
  w.conexion = false
  try {
    accion()
  } finally {
    w.conexion = true
  }
}
