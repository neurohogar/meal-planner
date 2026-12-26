import { expect, type Browser, type Locator, type Page } from '@playwright/test'
import { abreYEntra, celular, type Celular } from './ayuda'
import { agrega, ANCHA, ANGOSTA, d } from './compras-ayuda'
import {
  abreElDia, abreLaListaDeRecetas, anaYBetoEnCasa, botonDelDia, celularConReloj, detalle, esAncha, tituloDelDia, tituloDelMes, tocaFlecha, verMes, type Dia,
} from './calendario-ayuda'
import { agregaReceta, buscador, completa, encabezado, tocaPestana, type Datos } from './recetas-ayuda'

export { fechasDelRango, tocaRango, verElegido } from './compras-ayuda'
export { ANCHA, ANGOSTA, d, tituloDelDia, tocaPestana, tituloDelMes, verMes, botonDelDia, abreElDia, detalle }
export { anaYBetoEnCasa, cierra, FRIO } from './calendario-ayuda'

export const pad = (n: number) => String(n).padStart(2, '0')
export const nombreDeReceta = (n: number) => `Receta ${pad(n)}`
export const nombreDeIngrediente = (n: number) => `Ingrediente ${pad(n)}`

// ---------- el lugar en la pantalla ----------

export const y = (p: Page): Promise<number> => p.evaluate(() => Math.round(window.scrollY))

/** Hasta dónde llega lo fijo de arriba (el encabezado o el título del mes, si quedan fijos) y desde dónde empieza lo fijo de abajo (la barra). */
async function bordes(p: Page): Promise<{ arriba: number; abajo: number }> {
  return p.evaluate(() => {
    let arriba = 0
    for (const el of Array.from(document.querySelectorAll('.encabezado, .mes-cabecera'))) {
      const pos = getComputedStyle(el).position
      const r = el.getBoundingClientRect()
      if ((pos === 'sticky' || pos === 'fixed') && r.top <= 1 && r.bottom > 0) arriba = Math.max(arriba, r.bottom)
    }
    let abajo = window.innerHeight
    const barra = document.querySelector('nav.barra')
    if (barra && getComputedStyle(barra).position === 'fixed') {
      const r = barra.getBoundingClientRect()
      if (r.top > window.innerHeight / 2) abajo = r.top
    }
    return { arriba, abajo }
  })
}

/** El rectángulo del elemento queda entre lo fijo de arriba y lo fijo de abajo, sin desplazarse. */
export async function esEntero(p: Page, loc: Locator): Promise<boolean> {
  const caja = await loc.boundingBox()
  const { arriba, abajo } = await bordes(p)
  return !!caja && caja.y >= arriba - 0.5 && caja.y + caja.height <= abajo + 0.5
}
export async function verEntero(p: Page, loc: Locator): Promise<void> {
  await expect(loc).toBeVisible()
  await expect.poll(() => esEntero(p, loc), { message: 'se ve entero, sin quedar tapado' }).toBe(true)
}

/** El primer elemento de la lista que se ve entero debajo de lo fijo de arriba. */
export async function primeroEntero(p: Page, elementos: Locator): Promise<string> {
  const { arriba, abajo } = await bordes(p)
  return elementos.evaluateAll(
    (els, [a, b]) => {
      for (const el of els) {
        const r = el.getBoundingClientRect()
        if (r.top >= a - 0.5 && r.bottom <= b + 0.5) return (el.textContent ?? '').replace(/\s+/g, ' ').trim()
      }
      return ''
    },
    [arriba, abajo],
  )
}

export interface Lugar { y: number; primero: string }
/** «Anota el lugar». */
export async function anotaElLugar(p: Page, elementos: Locator): Promise<Lugar> {
  await p.waitForTimeout(150)
  return { y: await y(p), primero: await primeroEntero(p, elementos) }
}

/** «Ve donde estaba»: el mismo desplazamiento (2 px de diferencia como mucho) y el mismo primer elemento entero. */
export async function veDondeEstaba(p: Page, lugar: Lugar, elementos: Locator): Promise<void> {
  await expect
    .poll(async () => {
      const ahora = await anotaElLugar(p, elementos)
      return { y: Math.abs(ahora.y - lugar.y) <= 2 ? lugar.y : ahora.y, primero: ahora.primero }
    })
    .toEqual(lugar)
}

/** Cuando la lista quedó más corta que el lugar anotado, el lugar es lo más abajo que se puede; si no, el mismo. */
export async function veDondeEstabaOLoMasAbajo(p: Page, lugar: Lugar, elementos: Locator): Promise<void> {
  await expect.poll(async () => Math.abs((await y(p)) - Math.min(lugar.y, await maximo(p))) <= 2, { message: 'el lugar, o lo más abajo que se puede' }).toBe(true)
  if (lugar.y <= (await maximo(p)) + 2) await veDondeEstaba(p, lugar, elementos)
}

/** «La pantalla no se movió». */
export async function noSeMovio(p: Page, antes: number): Promise<void> {
  await p.waitForTimeout(250)
  await expect.poll(async () => { const ahora = await y(p); return Math.abs(ahora - antes) <= 2 ? antes : ahora }, { message: 'la pantalla no se movió' }).toBe(antes)
}

export async function maximo(p: Page): Promise<number> {
  return p.evaluate(() => Math.round(document.documentElement.scrollHeight - window.innerHeight))
}

/** «Se ve desde arriba»: sin desplazar, y lo primero de la pantalla entero. */
export async function seVeDesdeArriba(p: Page, primero: Locator): Promise<void> {
  await expect.poll(() => y(p)).toBe(0)
  await verEntero(p, primero)
}

export async function irA(p: Page, top: number): Promise<void> {
  await p.evaluate((t) => window.scrollTo({ top: t, behavior: 'instant' }), top)
  await p.waitForTimeout(200)
}

/** Baja (o sube) hasta que el elemento se ve entero en la mitad de la pantalla. */
export async function bajaAlMedio(p: Page, loc: Locator): Promise<void> {
  await loc.evaluate((el) => {
    const r = el.getBoundingClientRect()
    window.scrollTo({ top: window.scrollY + r.top + r.height / 2 - window.innerHeight / 2, behavior: 'instant' })
  })
  await p.waitForTimeout(200)
  await verEntero(p, loc)
}

/** Baja hasta que el elemento es el primero entero debajo de lo fijo de arriba. */
export async function bajaHastaQueSeaElPrimero(p: Page, loc: Locator, lista: Locator): Promise<void> {
  const { arriba } = await bordes(p)
  const antes = await p.evaluate(() => window.scrollY)
  const caja = await loc.boundingBox()
  expect(caja).not.toBeNull()
  await irA(p, antes + caja!.y - arriba + 1)
  await verEntero(p, loc)
  expect(await primeroEntero(p, lista)).toBe(((await loc.textContent()) ?? '').replace(/\s+/g, ' ').trim())
}

/** Baja hasta la mitad de lo que se puede desplazar. */
export async function bajaALaMitad(p: Page): Promise<void> {
  await irA(p, Math.round((await maximo(p)) / 2))
}

export async function bajaAlFinal(p: Page): Promise<void> {
  await p.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
  await p.waitForTimeout(200)
  await expect.poll(async () => (await maximo(p)) - (await y(p))).toBeLessThanOrEqual(2)
}

/** Una captura para mirar a mano (tmp/capturas, sin commitear). */
export async function captura(p: Page, nombre: string): Promise<void> {
  const ancho = p.viewportSize()?.width ?? 0
  await p.screenshot({ path: `tmp/capturas/${nombre}-${ancho}.png` })
}

/** El mensaje queda pegado a su campo: justo debajo, a menos de 60 px y a la misma altura de pantalla (los dos se ven a la vez). */
export async function juntoA(p: Page, mensaje: Locator, campo: Locator, { aLaVista = true } = {}): Promise<void> {
  await expect(mensaje).toBeVisible()
  if (aLaVista) {
    await verEntero(p, mensaje)
    await verEntero(p, campo)
  }
  const m = (await mensaje.boundingBox())!
  const c = (await campo.boundingBox())!
  expect(m.y - (c.y + c.height), 'el error está debajo de su campo, pegado').toBeGreaterThanOrEqual(-1)
  expect(m.y - (c.y + c.height), 'el error está debajo de su campo, pegado').toBeLessThan(60)
}

// ---------- el foco ----------

export async function verFoco(loc: Locator): Promise<void> {
  await expect(loc).toBeFocused()
}

/** Apretar Tab lleva el foco a lo que sigue después del elemento que lo tiene. */
export async function tabPasaALoQueSigue(p: Page, actual: Locator): Promise<void> {
  const siguiente = await actual.evaluate((el) => {
    const tabulables = Array.from(
      document.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'),
    ).filter((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden')
    const despues = tabulables.find((e) => e !== el && !!(el.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING))
    return despues ? despues.outerHTML : null
  })
  expect(siguiente, 'hay algo tabulable después').not.toBeNull()
  await p.keyboard.press('Tab')
  expect(await p.evaluate(() => document.activeElement?.outerHTML ?? null)).toBe(siguiente)
}

// ---------- el atrás ----------

export const atras = async (p: Page): Promise<void> => {
  await p.goBack()
  await p.waitForTimeout(350)
}

export const saleDeLaApp = (p: Page) => expect(p).toHaveURL('about:blank')

/** Lo que se ve en la pantalla, en una frase corta. */
export async function queSeVe(p: Page): Promise<string> {
  if (p.url() === 'about:blank') return 'sale de la app'
  return p.evaluate(() => {
    const texto = (el: Element | null) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim()
    const botones = Array.from(document.querySelectorAll('button')).map((b) => texto(b))
    const pregunta = document.querySelector('[role=alertdialog]')
    if (pregunta) return `pregunta: ${texto(pregunta.querySelector('p'))}`
    if (botones.includes('Entrar con Google')) return 'entrada'
    if (document.querySelector('section.detalle')) return `detalle: ${texto(document.querySelector('section.detalle h2'))}`
    if (document.querySelector('.mes')) return `calendario: ${texto(document.querySelector('.mes-encabezado h2'))}`
    if (document.querySelector('section.compras')) return 'compras'
    if (document.querySelector('input[name=nombre]') && !document.querySelector('form [name=porciones]')) return 'crear un grupo'
    if (botones.includes('Crear un grupo')) return 'sin grupo'
    if (document.querySelector('form [name=porciones]')) return `formulario: ${texto(document.querySelector('form h2'))}`
    if (document.querySelector('input[type=search][aria-label=Buscar]')) return 'recetas'
    const h3s = Array.from(document.querySelectorAll('main h3')).map((h) => texto(h))
    if (h3s.includes('Miembros')) return `grupo: ${texto(document.querySelector('main h2'))}`
    return `receta: ${texto(document.querySelector('main h2'))}`
  })
}

/** «Atrás hasta salir»: una vez por vez, como mucho 6; devuelve cada pantalla vista, sin la salida. */
export async function atrasHastaSalir(p: Page): Promise<string[]> {
  const vistas: string[] = []
  for (let i = 0; i < 6; i++) {
    await atras(p)
    if (p.url() === 'about:blank') return vistas
    vistas.push(await queSeVe(p))
  }
  throw new Error(`Después de 6 atrás sigue en la app. Vio: ${vistas.join(' > ')}`)
}

export interface VistaConCarga { vista: string; cargo: boolean; grupo: string }

/** Como «atrás hasta salir», y anota de cada pantalla si vino de una carga nueva de documento (recargar es abrir la app) y el grupo del encabezado. */
export async function atrasHastaSalirConCargas(p: Page): Promise<VistaConCarga[]> {
  let cargas = 0
  const contar = () => void cargas++
  p.on('domcontentloaded', contar)
  const vistas: VistaConCarga[] = []
  try {
    for (let i = 0; i < 6; i++) {
      const antes = cargas
      await atras(p)
      if (p.url() === 'about:blank') return vistas
      if (cargas !== antes) await p.waitForTimeout(800)
      const grupo = await p.locator('header.encabezado .del-grupo').innerText({ timeout: 3000 }).catch(() => '')
      vistas.push({ vista: await queSeVe(p), cargo: cargas !== antes, grupo })
    }
  } finally {
    p.off('domcontentloaded', contar)
  }
  throw new Error(`Después de 6 atrás sigue en la app. Vio: ${vistas.map((v) => v.vista).join(' > ')}`)
}

// ---------- la ventana ----------

export async function ponePantallaAncha(p: Page): Promise<void> {
  await p.setViewportSize(ANCHA)
  await expect.poll(() => p.evaluate(() => getComputedStyle(document.querySelector('nav.barra')!).position)).not.toBe('fixed')
  await p.waitForTimeout(300)
}
export async function ponePantallaAngosta(p: Page): Promise<void> {
  await p.setViewportSize(ANGOSTA)
  await expect.poll(() => p.evaluate(() => getComputedStyle(document.querySelector('nav.barra')!).position)).toBe('fixed')
  await p.waitForTimeout(300)
}

// ---------- elementos de cada pantalla ----------

export const recetasDeLaLista = (p: Page) => p.locator('ul.recetas li')
export const botonDeReceta = (p: Page, nombre: string) => p.locator('ul.recetas').getByRole('button', { name: nombre, exact: true })
export const tituloDeLaLista = (p: Page) => p.getByRole('heading', { name: 'Recetas', level: 2, exact: true })
export const botonEditar = (p: Page) => p.getByRole('button', { name: 'Editar', exact: true })
export const botonVolver = (p: Page) => p.getByRole('button', { name: 'Volver', exact: true })
export const pregunta = (p: Page) => p.getByRole('alertdialog')
export const diasDelMes = (p: Page) => (esAncha(p) ? p.locator('.grilla button.dia') : p.locator('.lista-de-dias li'))
export const itemsDeCompras = (p: Page) => p.locator('section.compras ul.lista-de-compras li')
export const casillaDe = (p: Page, texto: string) =>
  p.locator('section.compras ul.lista-de-compras li').filter({ has: p.locator('.texto-del-item', { hasText: new RegExp(`^${texto}( |$)`) }) }).getByRole('checkbox')

export const diaEnElMes = (p: Page, n: number) => botonDelDia(p, n)

/** El botón de «Hoy» es el día 17. */
export const hoyEnElMes = (p: Page) => botonDelDia(p, 17)

// ---------- «Casa con muchas recetas» ----------

export interface Equipo { ana: Celular; beto: Celular; link: string }

/** «Casa con muchas recetas». Termina con Ana recargada en el Calendario de «Diciembre 2026». */
export async function casaConMuchasRecetas(browser: Browser): Promise<Equipo> {
  const equipo = await anaYBetoEnCasa(browser)
  const p = equipo.ana.page
  await tocaPestana(p, 'Recetas')
  await expect(buscador(p)).toBeVisible()
  for (let n = 1; n <= 44; n++) {
    await abreLaListaDeRecetas(p)
    const datos: Datos = {}
    if (n === 1) datos.filas = Array.from({ length: 30 }, (_, i) => ({ nombre: nombreDeIngrediente(i + 1), cantidad: '1' }))
    await agregaReceta(p, nombreDeReceta(n), datos)
  }
  await agrega(p, d(17), 'almuerzo', 'Receta 01')
  await agrega(p, d(17), 'cena', 'Receta 02')
  for (let n = 1; n <= 31; n++) {
    if (n === 17) continue
    await agrega(p, d(n), 'almuerzo', 'Receta 03')
  }
  await p.reload()
  await verMes(p, 'Diciembre 2026')
  return equipo
}

export { agregaReceta, celular, celularConReloj, abreYEntra, completa, encabezado, esAncha, tocaFlecha, buscador, type Dia }
