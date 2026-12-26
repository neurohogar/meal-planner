import assert from 'node:assert/strict'
import * as diaDelCore from '../../src/core/dia'
import {
  agregarALaComida,
  cambiarPersonas,
  COMIDAS,
  opcionDeCrear,
  quitarDeLaComida,
  recetasDeLaComida,
  resultadosDelBuscador,
  TITULO_DE_COMIDA,
  validarPersonas,
  type Dia,
  type NombreDeComida,
} from '../../src/core/dia'
import { formularioDesdeElBuscador } from '../../src/core/formulario'
import * as mesDelCore from '../../src/core/mes'
import {
  diaDondeArrancaLaLista,
  diaMarcado,
  diasDelMes,
  fechaDeISO,
  fechaCompleta,
  mesAnterior,
  mesDe,
  mesSiguiente,
  nombreDelDiaEnLaLista,
  semanasDelMes,
  tituloDelMes,
  type Fecha,
  type Mes,
} from '../../src/core/mes'
import { PESTANAS } from '../../src/core/pantalla'
import type { Receta } from '../../src/core/receta'
import { ACCION_FALLIDA, crearReceta } from '../../src/core/textos'
import { diaDeLaPersona, diaDelGrupo, fechaEscrita, guardarDia } from './diario'
import { loVisto, mensajeDelMesVisto, sincronizar } from './dispositivo'
import { tocarLaPestanaCompras } from './compras'
import { borrarLaReceta, escrito, recetasDeLaPersona, tenerAbiertaLaPestana, tocarBorrarLaAbierta, tocarEditarLaAbierta, tocarGuardar } from './recetas'
import { enfocarAlAbrir, enfocarAlVolver, lugarDe } from './lugar'
import { aplicar, grupoDe, grupoNombrado, limpiar, recibido, vista } from './repositorio'
import type { StepDefinition, Vista, World } from './world'

const PLACEHOLDER = '<[A-Za-z0-9_]+>'
/** Un texto anotado que puede traer valores de `Examples` en cualquier parte: el runtime solo reemplaza capturas enteras. */
const NOTACION = `([^<]*)(${PLACEHOLDER})?`.repeat(6)
const COMIDA = `(el almuerzo|la cena|${PLACEHOLDER})`
const DE_LA_COMIDA = `(del almuerzo|de la cena|${PLACEHOLDER})`

function unir(piezas: (string | undefined)[]): string {
  return piezas.map((pieza) => pieza ?? '').join('')
}

// Comidas escritas en el spec

function comidaEscrita(texto: string): NombreDeComida {
  if (/^((el|del) )?almuerzo$/.test(texto)) return 'almuerzo'
  if (/^((la|de la) )?cena$/.test(texto)) return 'cena'
  throw new Error(`Comida desconocida: "${texto}"`)
}

function comidaDelTitulo(titulo: string): NombreDeComida {
  const comida = COMIDAS.find((c) => TITULO_DE_COMIDA[c] === titulo)
  if (!comida) throw new Error(`Comida desconocida: "${titulo}"`)
  return comida
}

/** «Almuerzo: R, R / Cena: R» sin las comidas vacías, o «nada». */
function anotar(dia: Dia, recetasDelGrupo: readonly Receta[]): string {
  const partes = COMIDAS.flatMap((c) => {
    const nombres = recetasDeLaComida(dia[c], recetasDelGrupo).map((r) => r.nombre)
    return nombres.length === 0 ? [] : [`${TITULO_DE_COMIDA[c]}: ${nombres.join(', ')}`]
  })
  return partes.length === 0 ? 'nada' : partes.join(' / ')
}

function leer(notacion: string): [NombreDeComida, string[]][] {
  if (notacion === 'nada') return []
  return notacion.split(' / ').map((parte) => {
    const m = /^(Almuerzo|Cena): (.+)$/.exec(parte)
    if (!m) throw new Error(`Comida ilegible: "${parte}"`)
    return [comidaDelTitulo(m[1]), m[2].split(', ')]
  })
}

// Estado inicial

function recetaDelGrupoPorNombre(w: World, grupoId: string, nombre: string): Receta {
  const receta = (w.recetas.get(grupoId) ?? []).find((r) => r.nombre === nombre)
  if (!receta) throw new Error(`El grupo no tiene la receta "${nombre}"`)
  return receta
}

function grupoTieneElDia(w: World, nombreDelGrupo: string, fecha: string, notacion: string): void {
  const g = grupoNombrado(w, nombreDelGrupo)
  const f = fechaEscrita(fecha)
  let dia = diaDelGrupo(w, g.id, f)
  for (const [comida, nombres] of leer(notacion)) {
    for (const nombre of nombres) dia = agregarALaComida(dia, comida, recetaDelGrupoPorNombre(w, g.id, nombre).id)
  }
  guardarDia(w, g.id, f, dia)
}

function grupoTienePersonas(w: World, nombreDelGrupo: string, comida: string, fecha: string, personas: string): void {
  const g = grupoNombrado(w, nombreDelGrupo)
  const f = fechaEscrita(fecha)
  const validado = validarPersonas(personas === 'vacío' ? '' : personas)
  if (!validado.ok) throw new Error(`Personas inválido en el estado inicial: "${personas}"`)
  guardarDia(w, g.id, f, cambiarPersonas(diaDelGrupo(w, g.id, f), comidaEscrita(comida), validado.personas))
}

// Acciones

function mesVisto(w: World, v: Vista): Mes {
  return v.mes ?? mesDe(w.hoy)
}

export function tocarLaPestana(w: World, persona: string, pestana: string): void {
  if (pestana === 'Recetas') return tenerAbiertaLaPestana(w, persona)
  if (pestana === 'Compras') return tocarLaPestanaCompras(w, persona)
  assert.equal(pestana, 'Calendario')
  const v = limpiar(w, persona)
  v.mes = mesVisto(w, v)
  v.destino = 'calendario'
  v.recetaId = null
  v.formulario = null
  v.dia = null
  v.buscadorDia = null
  v.sugiriendo = null
}

function enElMes(w: World, persona: string): Vista {
  assert.equal(recibido(w, persona).pantalla, 'calendario', `${persona} no ve la pestaña Calendario`)
  return vista(w, persona)
}

function tocarFlecha(w: World, persona: string, flecha: string, veces: string): void {
  const v = enElMes(w, persona)
  assert.ok(flecha === '◀' || flecha === '▶', `Flecha desconocida: "${flecha}"`)
  assert.match(veces, /^\d+$/, `Cantidad de veces desconocida: "${veces}"`)
  let mes = mesVisto(w, v)
  for (let i = 0; i < Number(veces); i++) mes = flecha === '▶' ? mesSiguiente(mes) : mesAnterior(mes)
  v.mes = mes
  // Con conexión, el mes que se mira queda guardado como se recibió.
  sincronizar(w, persona)
}

function mesNumero({ anio, mes }: Mes): number {
  return anio * 12 + mes
}

/** Va con ◀ y ▶ al mes de la fecha y toca el día. */
export function abrirElDia(w: World, persona: string, texto: string): void {
  const fecha = fechaEscrita(texto)
  tocarLaPestana(w, persona, 'Calendario')
  const v = vista(w, persona)
  let mes = mesVisto(w, v)
  const destino = mesDe(fecha)
  while (mesNumero(mes) !== mesNumero(destino)) mes = mesNumero(mes) < mesNumero(destino) ? mesSiguiente(mes) : mesAnterior(mes)
  v.mes = mes
  sincronizar(w, persona)
  v.dia = fecha
  v.destino = 'dia'
  v.errorPersonas = {}
  enfocarAlAbrir(w, persona)
}

function volverAtras(w: World, persona: string): void {
  const v = limpiar(w, persona)
  const { pantalla } = recibido(w, persona)
  const desde = lugarDe(w, persona)
  if (pantalla === 'dia') {
    v.destino = 'calendario'
    v.dia = null
    v.buscadorDia = null
    return enfocarAlVolver(w, persona, desde)
  }
  assert.equal(pantalla, 'receta', `${persona} no ve un botón para volver atrás`)
  v.recetaId = null
  v.destino = v.origen === 'dia' ? 'dia' : 'recetas'
  enfocarAlVolver(w, persona, desde)
}

function enElDetalle(w: World, persona: string): { v: Vista; fecha: Fecha; dia: Dia; grupoId: string } {
  assert.equal(recibido(w, persona).pantalla, 'dia', `${persona} no ve el detalle de un día`)
  const v = vista(w, persona)
  const g = grupoDe(w, persona)
  assert.ok(g && v.dia, `${persona} no tiene un día abierto`)
  return { v, fecha: v.dia, dia: diaDeLaPersona(w, persona, v.dia), grupoId: g.id }
}

export function buscarEnLaComida(w: World, persona: string, texto: string, comida: string): void {
  enElDetalle(w, persona)
  const v = limpiar(w, persona)
  v.buscadorDia = { comida: comidaEscrita(comida), texto: escrito(texto) }
}

function resultadosVistos(w: World, persona: string): Receta[] {
  const { v, dia } = enElDetalle(w, persona)
  assert.ok(v.buscadorDia, `${persona} no tiene el buscador abierto`)
  return resultadosDelBuscador(recetasDeLaPersona(w, persona), dia[v.buscadorDia.comida], v.buscadorDia.texto)
}

/** Agrega la receta a la comida si el grupo todavía la tiene; si no, falla como cualquier falla. */
function agregarAlDia(w: World, persona: string, fecha: Fecha, comida: NombreDeComida, recetaId: string): void {
  const g = grupoDe(w, persona)
  assert.ok(g, `${persona} no tiene grupo`)
  aplicar(w, persona, () => {
    if (!(w.recetas.get(g.id) ?? []).some((r) => r.id === recetaId)) {
      vista(w, persona).aviso = ACCION_FALLIDA
      return
    }
    guardarDia(w, g.id, fecha, agregarALaComida(diaDelGrupo(w, g.id, fecha), comida, recetaId))
    vista(w, persona).buscadorDia = null
  })
}

function resultadoElegido(w: World, persona: string, nombre: string): Receta {
  const receta = resultadosVistos(w, persona).find((r) => r.nombre === nombre)
  assert.ok(receta, `${persona} no ve el resultado "${nombre}"`)
  return receta
}

function tocarResultado(w: World, persona: string, nombre: string): void {
  const receta = resultadoElegido(w, persona, nombre)
  const { v, fecha } = enElDetalle(w, persona)
  const comida = v.buscadorDia!.comida
  limpiar(w, persona)
  agregarAlDia(w, persona, fecha, comida, receta.id)
}

function tocarResultadoYaBorrada(w: World, persona: string, nombre: string, otra: string): void {
  const receta = resultadoElegido(w, persona, nombre)
  const { v, fecha } = enElDetalle(w, persona)
  const comida = v.buscadorDia!.comida
  borrarLaReceta(w, otra, nombre)
  limpiar(w, persona)
  agregarAlDia(w, persona, fecha, comida, receta.id)
}

function agregarALaVez(w: World, a: string, b: string, nombre: string, comida: string, fecha: string): void {
  const elegidas = [a, b].map((persona) => {
    abrirElDia(w, persona, fecha)
    buscarEnLaComida(w, persona, nombre, comida)
    return { persona, receta: resultadoElegido(w, persona, nombre) }
  })
  for (const { persona, receta } of elegidas) {
    limpiar(w, persona)
    agregarAlDia(w, persona, fechaEscrita(fecha), comidaEscrita(comida), receta.id)
  }
}

function tocarLaCruz(w: World, persona: string, nombre: string, comida: string): void {
  const { fecha, dia, grupoId } = enElDetalle(w, persona)
  const c = comidaEscrita(comida)
  const receta = recetasDeLaComida(dia[c], recetasDeLaPersona(w, persona)).find((r) => r.nombre === nombre)
  assert.ok(receta, `${persona} no ve "${nombre}" en ${comida}`)
  limpiar(w, persona)
  aplicar(w, persona, () => guardarDia(w, grupoId, fecha, quitarDeLaComida(diaDelGrupo(w, grupoId, fecha), c, receta.id)))
}

function escribirPersonas(w: World, persona: string, texto: string, comida: string): void {
  const { v, fecha, grupoId } = enElDetalle(w, persona)
  const c = comidaEscrita(comida)
  const validado = validarPersonas(escrito(texto))
  limpiar(w, persona)
  if (!validado.ok) {
    v.errorPersonas = { ...v.errorPersonas, [c]: validado.error }
    return
  }
  v.errorPersonas = { ...v.errorPersonas, [c]: undefined }
  aplicar(w, persona, () => guardarDia(w, grupoId, fecha, cambiarPersonas(diaDelGrupo(w, grupoId, fecha), c, validado.personas)))
}

export function tocarCrear(w: World, persona: string, texto: string): void {
  const { v, dia } = enElDetalle(w, persona)
  assert.ok(v.buscadorDia, `${persona} no tiene el buscador abierto`)
  const opcion = opcionDeCrear(recetasDeLaPersona(w, persona), dia[v.buscadorDia.comida], v.buscadorDia.texto)
  assert.equal(opcion, crearReceta(escrito(texto)), `${persona} no ve la opción «Crear»`)
  const comida = v.buscadorDia.comida
  const buscado = v.buscadorDia.texto
  limpiar(w, persona)
  v.origen = 'dia'
  v.buscadorDia = null
  v.destino = 'formulario'
  v.recetaId = null
  v.sugiriendo = null
  v.formulario = { formulario: formularioDesdeElBuscador(buscado), recetaId: null, errores: null, aviso: null, reservadas: new Set(), agregarA: comida }
  enfocarAlAbrir(w, persona)
}

function agregarEnElDia(w: World, persona: string, nombre: string, fecha: string, comida: string): void {
  abrirElDia(w, persona, fecha)
  buscarEnLaComida(w, persona, nombre, comida)
  tocarResultado(w, persona, nombre)
}

function quitarDelDia(w: World, persona: string, nombre: string, comida: string, fecha: string): void {
  abrirElDia(w, persona, fecha)
  tocarLaCruz(w, persona, nombre, comida)
}

// Acciones que fallan (con el detalle de un día abierto)

export function fallandoEnElDetalle(w: World, persona: string, accion: string, cortar: (hacer: () => void) => void): boolean {
  let m = /^agregar "(.*)" en (el almuerzo|la cena)$/.exec(accion)
  if (m) {
    const [, nombre, comida] = m
    cortar(() => {
      buscarEnLaComida(w, persona, nombre, comida)
      tocarResultado(w, persona, nombre)
    })
    return true
  }
  m = /^quitar "(.*)" del (almuerzo|cena)$/.exec(accion)
  if (m) {
    cortar(() => tocarLaCruz(w, persona, m![1], m![2]))
    return true
  }
  m = /^escribir "(.*)" en Personas del (almuerzo|cena)$/.exec(accion)
  if (m) {
    cortar(() => escribirPersonas(w, persona, m![1], `del ${m![2]}`))
    return true
  }
  m = /^crear "(.*)" desde el buscador del (almuerzo|cena)$/.exec(accion)
  if (m) {
    const [, nombre, comida] = m
    cortar(() => {
      buscarEnLaComida(w, persona, nombre, `del ${comida}`)
      tocarCrear(w, persona, nombre)
      tocarGuardar(w, persona)
    })
    return true
  }
  return false
}

// Resultados

function veElMes(w: World, persona: string, titulo: string): void {
  const v = enElMes(w, persona)
  assert.equal(tituloDelMes(mesVisto(w, v)), titulo)
}

function veMarcado(w: World, persona: string, esperado: string): void {
  const v = enElMes(w, persona)
  assert.equal(String(diaMarcado(mesVisto(w, v), w.hoy) ?? 'ningún día'), esperado)
}

function veLaGrilla(w: World, persona: string): Mes {
  const v = enElMes(w, persona)
  assert.equal(v.ancho, 'ancha', `${persona} no usa una pantalla ancha`)
  return mesVisto(w, v)
}

function veLaLista(w: World, persona: string): Fecha[] {
  const v = enElMes(w, persona)
  assert.equal(v.ancho, 'angosta', `${persona} no usa una pantalla angosta`)
  return diasDelMes(mesVisto(w, v))
}

function semanaVista(semana: (number | null)[] | undefined): string {
  assert.ok(semana)
  return semana.map((dia) => dia ?? '-').join(', ')
}

function veLaListaArrancandoEn(w: World, persona: string, texto: string): void {
  const dias = veLaLista(w, persona)
  const v = vista(w, persona)
  const arranca = diaDondeArrancaLaLista(mesVisto(w, v), w.hoy)
  assert.notEqual(arranca, null)
  const fecha = dias.find((d) => d.dia === arranca)
  assert.ok(fecha)
  assert.equal(nombreDelDiaEnLaLista(fecha), texto)
}

/** Lo que muestra el mes de un día: las recetas de cada comida, sin las personas. */
function veEnElMes(w: World, persona: string, texto: string, notacion: string): void {
  const v = enElMes(w, persona)
  const fecha = fechaEscrita(texto)
  const mes = mesVisto(w, v)
  assert.equal(mesDe(fecha).anio * 12 + mesDe(fecha).mes, mes.anio * 12 + mes.mes, `${persona} no mira el mes de ${texto}`)
  const hay =
    v.ancho === 'ancha'
      ? semanasDelMes(mes).some((semana) => semana.includes(fecha.dia))
      : diasDelMes(mes).some((d) => d.dia === fecha.dia)
  assert.ok(hay, `${persona} no ve el ${texto} en el mes`)
  assert.equal(mensajeDelMesVisto(w, persona, mes), null, `${persona} no ve los días de ${tituloDelMes(mes)}`)
  assert.equal(anotar(diaDeLaPersona(w, persona, fecha), recetasDeLaPersona(w, persona)), notacion)
}

function noVeLosDias(w: World, persona: string): void {
  const v = enElMes(w, persona)
  assert.notEqual(mensajeDelMesVisto(w, persona, mesVisto(w, v)), null, `${persona} ve los días del mes`)
}

function veElDetalleDelDia(w: World, persona: string, titulo: string): void {
  const { fecha } = enElDetalle(w, persona)
  assert.equal(fechaCompleta(fecha), titulo)
}

function veEnElDetalle(w: World, persona: string, notacion: string): void {
  const { dia } = enElDetalle(w, persona)
  assert.equal(anotar(dia, recetasDeLaPersona(w, persona)), notacion)
}

function veLosResultados(w: World, persona: string, lista: string): void {
  const nombres = resultadosVistos(w, persona).map((r) => r.nombre)
  assert.deepEqual(nombres, lista === 'ninguno' ? [] : lista.split(', '))
}

function veLaOpcionDeCrear(w: World, persona: string, esperada: string): void {
  const { v, dia } = enElDetalle(w, persona)
  assert.ok(v.buscadorDia, `${persona} no tiene el buscador abierto`)
  const opcion = opcionDeCrear(recetasDeLaPersona(w, persona), dia[v.buscadorDia.comida], v.buscadorDia.texto)
  assert.equal(opcion ?? 'ninguna', escrito(esperada))
}

function vePersonas(w: World, persona: string, comida: string, esperado: string): void {
  const { dia } = enElDetalle(w, persona)
  const personas = dia[comidaEscrita(comida)].personas
  assert.equal(personas === null ? 'vacío' : String(personas), esperado)
}

function veUnErrorEnPersonas(w: World, persona: string, comida: string): void {
  const { v } = enElDetalle(w, persona)
  assert.ok(v.errorPersonas[comidaEscrita(comida)], `${persona} no ve un error en Personas ${comida}`)
}

function delGrupo(w: World, grupo: string, fecha: string): Dia {
  return diaDelGrupo(w, grupoNombrado(w, grupo).id, fechaEscrita(fecha))
}

function enElGrupoElDiaTiene(w: World, grupo: string, fecha: string, notacion: string): void {
  assert.equal(anotar(delGrupo(w, grupo, fecha), w.recetas.get(grupoNombrado(w, grupo).id) ?? []), notacion)
}

function enElGrupoPersonasEs(w: World, grupo: string, comida: string, fecha: string, esperado: string): void {
  const personas = delGrupo(w, grupo, fecha)[comidaEscrita(comida)].personas
  assert.equal(personas === null ? 'vacío' : String(personas), esperado)
}

function noVeDiasDe(w: World, persona: string, grupo: string): void {
  const ajeno = grupoNombrado(w, grupo)
  const propio = loVisto(w, persona).grupo
  assert.notEqual(propio?.id, ajeno.id, `${persona} es de "${grupo}"`)
  for (const [iso, dia] of w.calendarios.get(ajeno.id) ?? []) {
    assert.notDeepEqual(diaDeLaPersona(w, persona, fechaDeISO(iso)), dia, `${persona} ve el ${iso} de "${grupo}"`)
  }
}

function noQuedaNingunDia(w: World, grupo: string): void {
  const borrado = w.borrados.find((b) => b.nombre === grupo)
  assert.ok(borrado, `"${grupo}" nunca existió`)
  assert.equal(w.calendarios.has(borrado.id), false)
}

function veLasPestanas(w: World, persona: string, lista: string): void {
  assert.notEqual(grupoDe(w, persona), undefined, `${persona} no tiene grupo`)
  assert.deepEqual(
    PESTANAS.map((p) => p[0].toUpperCase() + p.slice(1)),
    lista.split(', '),
  )
}

export const pasosDeCalendario: StepDefinition[] = [
  // Estado inicial
  { pattern: /^hoy es (.+)$/, run: (w, f) => void (w.hoy = fechaEscrita(f)) },
  { pattern: new RegExp(`^"([^"]+)" tiene el (.+?): ${NOTACION}$`), run: (w, g, f, ...n) => grupoTieneElDia(w, g, f, unir(n)) },
  {
    pattern: new RegExp(`^"([^"]+)" tiene Personas ${DE_LA_COMIDA} del (.+?): (.+)$`),
    run: (w, g, c, f, n) => grupoTienePersonas(w, g, c, f, n),
  },
  {
    pattern: /^(\S+) usa una pantalla (ancha|angosta|<[A-Za-z0-9_]+>)$/,
    run: (w, p, ancho) => {
      assert.ok(ancho === 'ancha' || ancho === 'angosta', `Ancho de pantalla desconocido: "${ancho}"`)
      vista(w, p).ancho = ancho
    },
  },
  // Acciones
  { pattern: /^(\S+) toca la pestaña (Calendario|Recetas|Compras)$/, run: (w, p, pestana) => tocarLaPestana(w, p, pestana) },
  { pattern: /^(\S+) toca "([^"]+)" (\S+) veces$/, run: (w, p, flecha, veces) => tocarFlecha(w, p, flecha, veces) },
  { pattern: /^(\S+) abre el día (.+)$/, run: (w, p, f) => abrirElDia(w, p, f) },
  { pattern: /^(\S+) vuelve atrás$/, run: (w, p) => volverAtras(w, p) },
  { pattern: /^(\S+) toca "Editar"$/, run: (w, p) => tocarEditarLaAbierta(w, p) },
  { pattern: /^(\S+) toca "Borrar"$/, run: (w, p) => tocarBorrarLaAbierta(w, p) },
  { pattern: new RegExp(`^(\\S+) toca la cruz de "([^"]+)" en ${COMIDA}$`), run: (w, p, r, c) => tocarLaCruz(w, p, r, c) },
  { pattern: new RegExp(`^(\\S+) busca "(.*)" en ${COMIDA}$`), run: (w, p, t, c) => buscarEnLaComida(w, p, t, c) },
  { pattern: /^(\S+) toca el resultado "([^"]+)"$/, run: (w, p, r) => tocarResultado(w, p, r) },
  {
    pattern: /^(\S+) toca el resultado "([^"]+)" cuando (\S+) ya la borró$/,
    run: (w, p, r, otra) => tocarResultadoYaBorrada(w, p, r, otra),
  },
  {
    pattern: new RegExp(`^(\\S+) y (\\S+) agregan a la vez "([^"]+)" en ${COMIDA} del (.+)$`),
    run: (w, a, b, r, c, f) => agregarALaVez(w, a, b, r, c, f),
  },
  { pattern: /^(\S+) toca "Crear «(.+)»"$/, run: (w, p, t) => tocarCrear(w, p, t) },
  { pattern: new RegExp(`^(\\S+) escribe "(.*)" en Personas ${DE_LA_COMIDA}$`), run: (w, p, t, c) => escribirPersonas(w, p, t, c) },
  { pattern: new RegExp(`^(\\S+) agrega "([^"]+)" en ${COMIDA} del (.+)$`), run: (w, p, r, c, f) => agregarEnElDia(w, p, r, f, c) },
  { pattern: new RegExp(`^(\\S+) quita "([^"]+)" ${DE_LA_COMIDA} del (.+)$`), run: (w, p, r, c, f) => quitarDelDia(w, p, r, c, f) },
  // Resultados
  { pattern: /^(\S+) ve la pestaña Calendario en el mes actual$/, run: (w, p) => veElMes(w, p, tituloDelMes(mesDe(w.hoy))) },
  { pattern: /^(\S+) ve en la barra de navegación las pestañas: (.+)$/, run: (w, p, l) => veLasPestanas(w, p, l) },
  { pattern: /^(\S+) ve el mes "(.+)"$/, run: (w, p, t) => veElMes(w, p, t) },
  { pattern: /^(\S+) no ve los días del mes$/, run: noVeLosDias },
  { pattern: /^(\S+) ve marcado como hoy: (.+)$/, run: (w, p, d) => veMarcado(w, p, d) },
  {
    pattern: /^(\S+) no ve ningún botón para volver al mes actual$/,
    run: (w, p) => {
      enElMes(w, p)
      assert.deepEqual(Object.keys(mesDelCore).filter((nombre) => /actual|volver|hoy/i.test(nombre)), [])
    },
  },
  { pattern: /^(\S+) ve en la grilla (\S+) semanas$/, run: (w, p, n) => assert.equal(semanasDelMes(veLaGrilla(w, p)).length, Number(n)) },
  {
    pattern: /^(\S+) ve en la grilla la primera semana: (.+)$/,
    run: (w, p, s) => assert.equal(semanaVista(semanasDelMes(veLaGrilla(w, p))[0]), s),
  },
  {
    pattern: /^(\S+) ve en la grilla la última semana: (.+)$/,
    run: (w, p, s) => assert.equal(semanaVista(semanasDelMes(veLaGrilla(w, p)).at(-1)), s),
  },
  {
    pattern: /^(\S+) ve en la lista (\S+) días, de "(.+)" a "(.+)"$/,
    run: (w, p, n, primero, ultimo) => {
      const dias = veLaLista(w, p)
      assert.equal(dias.length, Number(n))
      assert.equal(nombreDelDiaEnLaLista(dias[0]), primero)
      assert.equal(nombreDelDiaEnLaLista(dias[dias.length - 1]), ultimo)
    },
  },
  { pattern: /^(\S+) ve la lista arrancando en "(.+)"$/, run: (w, p, t) => veLaListaArrancandoEn(w, p, t) },
  { pattern: new RegExp(`^(\\S+) ve en el mes el (.+?): ${NOTACION}$`), run: (w, p, f, ...n) => veEnElMes(w, p, f, unir(n)) },
  {
    pattern: /^(\S+) no ve Personas en el mes$/,
    run: (w, p) => {
      enElMes(w, p)
      assert.deepEqual(COMIDAS, ['almuerzo', 'cena'])
    },
  },
  { pattern: /^(\S+) ve el detalle del día "(.+)"$/, run: (w, p, t) => veElDetalleDelDia(w, p, t) },
  {
    pattern: /^(\S+) ve en el detalle el almuerzo y después la cena$/,
    run: (w, p) => {
      enElDetalle(w, p)
      assert.deepEqual(COMIDAS.map((c) => TITULO_DE_COMIDA[c]), ['Almuerzo', 'Cena'])
    },
  },
  {
    pattern: /^(\S+) no puede pasar al día anterior ni al siguiente$/,
    run: (w, p) => {
      enElDetalle(w, p)
      assert.deepEqual(Object.keys(diaDelCore).filter((nombre) => /siguiente|anterior/i.test(nombre)), [])
    },
  },
  { pattern: new RegExp(`^(\\S+) ve en el detalle: ${NOTACION}$`), run: (w, p, ...n) => veEnElDetalle(w, p, unir(n)) },
  {
    pattern: /^(\S+) no ve en qué días está la receta$/,
    run: (w, p) => {
      const receta = recetasDeLaPersona(w, p).find((r) => r.id === vista(w, p).recetaId)
      assert.ok(receta, `${p} no ve una receta`)
      assert.deepEqual(Object.keys(receta).filter((campo) => /d[ií]a|calendario|fecha/i.test(campo)), [])
    },
  },
  {
    pattern: /^(\S+) ve el buscador cerrado$/,
    run: (w, p) => {
      const { v } = enElDetalle(w, p)
      assert.equal(v.buscadorDia, null)
    },
  },
  { pattern: /^(\S+) ve los resultados: (.+)$/, run: (w, p, l) => veLosResultados(w, p, l) },
  { pattern: /^(\S+) ve la opción para crear: (.+)$/, run: (w, p, t) => veLaOpcionDeCrear(w, p, t) },
  { pattern: new RegExp(`^(\\S+) ve Personas ${DE_LA_COMIDA}: (.+)$`), run: (w, p, c, n) => vePersonas(w, p, c, n) },
  { pattern: new RegExp(`^(\\S+) ve un error en Personas ${DE_LA_COMIDA}$`), run: (w, p, c) => veUnErrorEnPersonas(w, p, c) },
  { pattern: new RegExp(`^en "([^"]+)", el (.+?) tiene: ${NOTACION}$`), run: (w, g, f, ...n) => enElGrupoElDiaTiene(w, g, f, unir(n)) },
  {
    pattern: new RegExp(`^en "([^"]+)", Personas ${DE_LA_COMIDA} del (.+?) es: (.+)$`),
    run: (w, g, c, f, n) => enElGrupoPersonasEs(w, g, c, f, n),
  },
  { pattern: /^(\S+) no ve ningún día de "([^"]+)"$/, run: noVeDiasDe },
  { pattern: /^no queda ningún día de "([^"]+)"$/, run: noQuedaNingunDia },
]
