import { expect, type Browser, type Locator, type Page } from '@playwright/test'
import { abreElLink, abreYEntra, celular, copiaElLink, creaGrupo, verGrupo, type Celular } from './ayuda'
import { agregaReceta, buscador, tocaPestana, type Datos } from './recetas-ayuda'

import { vigila } from './sin-conexion-ayuda'
export { tocaPestana }

/** Hoy es el jueves 17 de diciembre de 2026 a las 12:00, hora local (Buenos Aires). */
export const JUEVES_17 = '2026-12-17T12:00:00-03:00'
export const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

export const ANGOSTA = { width: 390, height: 844 }
export const ANCHA = { width: 1280, height: 800 }

/** Realtime puede estar arrancando en frío (hasta ~40 s): solo para el primer cambio de otro miembro. */
export const FRIO = { timeout: 75_000 }

export const SIN_RECETAS = 'Todavía no hay recetas.'
export const BUSCADOR_SIN_RECETAS = 'Todavía no hay recetas. Escribí un nombre para crear la primera.'

export interface Dia { anio: number; mes: number; dia: number }
export const dia = (anio: number, mes: number, d: number): Dia => ({ anio, mes, dia: d })
export const D17: Dia = dia(2026, 12, 17)

export const tituloDeMes = (anio: number, mes: number) => `${MESES[mes - 1]} ${anio}`
export const tituloDelDia = (f: Dia) => {
  const semana = new Date(Date.UTC(f.anio, f.mes - 1, f.dia)).getUTCDay()
  return `${DIAS[semana]} ${f.dia} de ${MESES[f.mes - 1].toLowerCase()}`
}

// ---------- reloj y celulares ----------

/** Un celular con el reloj simulado fijo (por defecto, el jueves 17 de diciembre de 2026). */
export async function celularConReloj(browser: Browser, cuando: string = JUEVES_17): Promise<Celular> {
  const c = await celular(browser)
  vigila(c.page)
  await c.contexto.clock.setFixedTime(new Date(cuando))
  return c
}

export async function cambiaElReloj(c: Celular, cuando: string): Promise<void> {
  await c.contexto.clock.setFixedTime(new Date(cuando))
}

/** «Ana y Beto en «Casa»»: los dos recargan y quedan en la pestaña Calendario, en «Diciembre 2026». */
export async function anaYBetoEnCasa(browser: Browser): Promise<{ ana: Celular; beto: Celular; link: string }> {
  const ana = await celularConReloj(browser)
  const beto = await celularConReloj(browser)
  await abreYEntra(ana.page, 'Ana')
  await creaGrupo(ana.page, 'Casa')
  const link = await copiaElLink(ana.page)
  await abreYEntra(beto.page, 'Beto')
  await abreElLink(beto.page, link)
  await verGrupo(beto.page, 'Casa')
  for (const c of [ana, beto]) {
    await c.page.reload()
    await verMes(c.page, 'Diciembre 2026')
  }
  return { ana, beto, link }
}

export async function cierra(...celulares: Celular[]): Promise<void> {
  await Promise.all(celulares.map((c) => c.contexto.close()))
}

export const esAncha = (p: Page) => (p.viewportSize()?.width ?? 0) >= 768

// ---------- el mes ----------

export const tituloDelMes = (p: Page) => p.locator('.mes-encabezado h2')
export const flecha = (p: Page, cual: '◀' | '▶') => p.getByRole('button', { name: cual, exact: true })

export async function verMes(p: Page, titulo: string): Promise<void> {
  await expect(tituloDelMes(p)).toHaveText(titulo)
}

export async function tocaFlecha(p: Page, cual: '◀' | '▶', veces = 1): Promise<void> {
  const boton = flecha(p, cual)
  for (let i = 0; i < veces; i++) await boton.click()
}

/** El botón de un día en el mes (lista en pantalla angosta, grilla en la ancha). */
export function botonDelDia(p: Page, d: number): Locator {
  if (esAncha(p)) return p.locator('.grilla button.dia').filter({ has: p.locator('.numero', { hasText: new RegExp(`^${d}$`) }) })
  return p.locator('.lista-de-dias li').nth(d - 1).locator('button.dia')
}

/** El día se ve entero: debajo de lo fijo de arriba (título del mes y pista) y sobre el borde de la pantalla. */
export async function estaEntero(p: Page, d: number): Promise<boolean> {
  const caja = await botonDelDia(p, d).boundingBox()
  // La parte fija de arriba es el título del mes con la pista (si hay), no solo el título.
  const titulo = await p.locator('.mes-cabecera').boundingBox()
  const alto = p.viewportSize()!.height
  return !!caja && !!titulo && caja.y >= titulo.y + titulo.height - 1 && caja.y + caja.height <= alto
}

export async function verMarcado(p: Page, d: number | null): Promise<void> {
  const marcados = p.locator('button.dia[aria-current="date"]')
  if (d === null) {
    await expect(marcados).toHaveCount(0)
    return
  }
  await expect(marcados).toHaveCount(1)
  await expect(marcados).toBeVisible()
  await expect(botonDelDia(p, d)).toHaveAttribute('aria-current', 'date')
}

/** Lo que el mes muestra de un día: «Almuerzo: A, B», «Cena: C», en el orden en que se ve. */
export async function comidasEnElMes(p: Page, d: number): Promise<string[]> {
  return botonDelDia(p, d).locator('.comida-del-mes').evaluateAll((els) =>
    els.map((el) => {
      const etiqueta = el.querySelector('.etiqueta')?.textContent?.trim() ?? ''
      const recetas = Array.from(el.querySelectorAll('.receta-del-mes')).map((r) => r.textContent?.trim() ?? '')
      return `${etiqueta}: ${recetas.join(', ')}`
    }),
  )
}

export interface ComidasDelMes { almuerzo?: string[]; cena?: string[] }
export async function verDiaEnElMes(p: Page, d: number, esperado: ComidasDelMes, opciones?: { timeout: number }): Promise<void> {
  const lineas: string[] = []
  if (esperado.almuerzo?.length) lineas.push(`Almuerzo: ${esperado.almuerzo.join(', ')}`)
  if (esperado.cena?.length) lineas.push(`Cena: ${esperado.cena.join(', ')}`)
  await expect.poll(() => comidasEnElMes(p, d), opciones).toEqual(lineas)
  // Nunca un número de personas: lo único con dígitos del día es su número.
  expect((await botonDelDia(p, d).locator('.comida-del-mes').allInnerTexts()).join(' ')).not.toMatch(/\d/)
}

// ---------- abrir un día ----------

export const detalle = (p: Page) => p.locator('section.detalle')
export const volverAtras = (p: Page) => p.getByRole('button', { name: 'Volver', exact: true })

/** «Abre el día D»: pestaña Calendario, flechas hasta el mes de D y toque en el día. */
export async function abreElDia(p: Page, f: Dia): Promise<void> {
  const titulo = tituloDelDia(f)
  await tocaPestana(p, 'Calendario')
  const abierto = detalle(p).getByRole('heading', { name: titulo, level: 2, exact: true })
  if (await detalle(p).isVisible()) {
    if (await abierto.isVisible()) return
    await volverAtras(p).click()
  } else if (!(await tituloDelMes(p).isVisible())) {
    // una receta abierta desde un día
    await volverAtras(p).click()
    if (await detalle(p).isVisible()) await volverAtras(p).click()
  }
  await expect(tituloDelMes(p)).toBeVisible()
  const [mesTexto, anioTexto] = (await tituloDelMes(p).innerText()).split(' ')
  const actual = Number(anioTexto) * 12 + MESES.indexOf(mesTexto)
  const destino = f.anio * 12 + (f.mes - 1)
  if (destino > actual) await tocaFlecha(p, '▶', destino - actual)
  else if (destino < actual) await tocaFlecha(p, '◀', actual - destino)
  await verMes(p, tituloDeMes(f.anio, f.mes))
  await botonDelDia(p, f.dia).click()
  await expect(abierto).toBeVisible()
}

export async function vuelveAlMes(p: Page, titulo?: string): Promise<void> {
  await volverAtras(p).click()
  await expect(tituloDelMes(p)).toBeVisible()
  if (titulo) await verMes(p, titulo)
}

/** Toca un lugar vacío del detalle del día, fuera de cualquier campo. */
export async function tocaAfuera(p: Page): Promise<void> {
  await detalle(p).locator('h2').click()
}

// ---------- una comida del detalle ----------

export type Comida = 'almuerzo' | 'cena'
const TITULO: Record<Comida, string> = { almuerzo: 'Almuerzo', cena: 'Cena' }
const DE: Record<Comida, string> = { almuerzo: 'del almuerzo', cena: 'de la cena' }

export const comida = (p: Page, c: Comida) => detalle(p).locator('.comida').filter({ has: p.getByRole('heading', { name: TITULO[c], level: 3, exact: true }) })
export const buscadorDe = (p: Page, c: Comida) => p.getByLabel(`Buscador ${DE[c]}`, { exact: true })
export const personasDe = (p: Page, c: Comida) => p.getByLabel(`Personas ${DE[c]}`, { exact: true })
export const recetasDe = (p: Page, c: Comida) => comida(p, c).locator('.recetas-de-la-comida .receta')
export const resultadosDe = (p: Page, c: Comida) => comida(p, c).locator('.resultados ul.sugerencias button')
export const mensajeDe = (p: Page, c: Comida) => comida(p, c).locator('.resultados p.suave')
export const crearDe = (p: Page, c: Comida) => comida(p, c).locator('.resultados button.crear')
export const cruzDe = (p: Page, c: Comida, receta: string) => comida(p, c).getByRole('button', { name: `Quitar ${receta}`, exact: true })

export async function verComida(p: Page, c: Comida, recetas: string[], opciones?: { timeout: number }): Promise<void> {
  await expect(recetasDe(p, c)).toHaveText(recetas, opciones)
}

export async function verPersonas(p: Page, c: Comida, valor: string, opciones?: { timeout: number }): Promise<void> {
  await expect(personasDe(p, c)).toHaveValue(valor, opciones)
}

export async function verResultados(p: Page, c: Comida, esperados: string[], opciones?: { timeout: number }): Promise<void> {
  await expect(resultadosDe(p, c)).toHaveText(esperados, opciones)
}

/** «Agrega R en el almuerzo del D», ya con el día abierto. */
export async function agregaEnLaComida(p: Page, c: Comida, receta: string, opciones?: { timeout: number }): Promise<void> {
  await buscadorDe(p, c).fill(receta)
  await resultadosDe(p, c).filter({ hasText: receta }).first().click(opciones)
  await expect(recetasDe(p, c).filter({ hasText: receta }).first()).toBeVisible(opciones)
}

/** Abre el día y agrega la receta a la comida; deja el día abierto. */
export async function agregaEnElDia(p: Page, f: Dia, c: Comida, receta: string, opciones?: { timeout: number }): Promise<void> {
  await abreElDia(p, f)
  await agregaEnLaComida(p, c, receta, opciones)
}

export async function sinAvisos(p: Page): Promise<void> {
  await expect(p.getByRole('alertdialog')).toHaveCount(0)
  await expect(p.getByRole('alert')).toHaveCount(0)
}

// ---------- recetas desde el calendario ----------

/** Toca «Recetas» y, si la pestaña quedó en una receta o un formulario, vuelve a la lista. */
export async function abreLaListaDeRecetas(p: Page): Promise<void> {
  await tocaPestana(p, 'Recetas')
  if (!(await buscador(p).isVisible())) await p.getByRole('button', { name: 'Volver', exact: true }).click()
  await expect(buscador(p)).toBeVisible()
}

/** «Agrega la receta X»: Recetas, «+», nombre, «Guardar» y de vuelta a «Calendario». */
export async function agregaRecetaYVuelveAlCalendario(p: Page, nombre: string, datos: Datos = {}): Promise<void> {
  await abreLaListaDeRecetas(p)
  await agregaReceta(p, nombre, datos)
  await tocaPestana(p, 'Calendario')
  await expect(tituloDelMes(p).or(detalle(p))).toBeVisible()
}

export async function agregaRecetas(p: Page, nombres: string[]): Promise<void> {
  for (const n of nombres) await agregaRecetaYVuelveAlCalendario(p, n)
}
