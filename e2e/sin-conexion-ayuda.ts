import { expect, type Locator, type Page, type Request, type Route } from '@playwright/test'
import type { Celular } from './ayuda'
import { tituloDelMes } from './calendario-ayuda'

export const AVISO = 'Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras.'
export const MES_SIN_GUARDAR = 'Sin conexión no se puede ver este mes.'
export const RANGO_SIN_GUARDAR = 'Sin conexión no se puede ver la lista de estas fechas.'
export const ENTRADA_FALLIDA = 'No se pudo entrar. Probá de nuevo.'

const SUPABASE = 'http://127.0.0.1:54321/**'
const TILDES = ['**/rpc/tildar_item', '**/rpc/destildar_item']

// ---------- el aviso de arriba ----------

/** «El aviso de arriba»: el texto del aviso, dentro del encabezado. */
export const aviso = (p: Page) => p.locator('header.encabezado').getByText(AVISO, { exact: true })

export async function verAviso(p: Page): Promise<void> {
  await expect(aviso(p)).toBeVisible()
  await expect(aviso(p)).toHaveCount(1)
}

export async function sinAviso(p: Page): Promise<void> {
  await expect(aviso(p)).toHaveCount(0)
  await expect(p.getByText(AVISO)).toHaveCount(0)
}

// ---------- la conexión ----------

export const sinConexion = (c: Celular) => c.contexto.setOffline(true)
export const conConexion = (c: Celular) => c.contexto.setOffline(false)

/** «Corte sin aviso»: se bloquean los pedidos HTTP a Supabase sin pasar a modo sin conexión (Realtime queda como está). */
export async function corteSinAviso(c: Celular): Promise<void> {
  await c.contexto.route(SUPABASE, (r) => r.abort('connectionfailed'))
}
/** «Vuelve la señal». */
export async function vuelveLaSenal(c: Celular): Promise<void> {
  await c.contexto.unroute(SUPABASE)
}

/** «Rechazo de tildes»: el navegador contesta 500 a los pedidos que guardan tildes. */
export async function rechazoDeTildes(c: Celular): Promise<void> {
  for (const url of TILDES) {
    await c.contexto.route(url, (r: Route) => {
      if (r.request().method() === 'OPTIONS') return r.fallback()
      return r.fulfill({ status: 500, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: '{"message":"rechazado"}' })
    })
  }
}
/** «Termina el rechazo». */
export async function terminaElRechazo(c: Celular): Promise<void> {
  for (const url of TILDES) await c.contexto.unroute(url)
}

/** «Conexión lenta»: cada pedido a Supabase tarda 5 segundos en salir. */
export async function conexionLenta(c: Celular): Promise<void> {
  await c.contexto.route(SUPABASE, async (r) => {
    await new Promise((resolver) => setTimeout(resolver, 5000))
    await r.fallback().catch(() => undefined)
  })
}
export async function conexionNormal(c: Celular): Promise<void> {
  await c.contexto.unroute(SUPABASE)
}

// ---------- abrir, cerrar, recargar ----------

// Los pedidos a Supabase que la página hizo y todavía no terminaron (ni respondieron ni fallaron).
const enCurso = new WeakMap<Page, Set<Request>>()

/** Empieza a contar los pedidos a Supabase de la página; hay que llamarla antes de que cargue. */
export function vigila(p: Page): void {
  if (enCurso.has(p)) return
  const set = new Set<Request>()
  enCurso.set(p, set)
  const esDeSupabase = (r: Request) => r.url().startsWith('http://127.0.0.1:54321/')
  p.on('request', (r) => { if (esDeSupabase(r)) set.add(r) })
  const termino = (r: Request) => void set.delete(r)
  p.on('requestfinished', termino)
  p.on('requestfailed', termino)
}

/** Espera a que lleguen los datos del grupo: ningún pedido a Supabase en curso, varias veces seguidas (entre una lectura y la siguiente hay un instante sin pedidos). */
export async function esperaLosDatos(p: Page): Promise<void> {
  vigila(p)
  const set = enCurso.get(p)!
  await p.waitForLoadState('networkidle')
  let seguidas = 0
  await expect.poll(() => { seguidas = set.size === 0 ? seguidas + 1 : 0; return seguidas }, { intervals: [100], timeout: 30_000 }).toBeGreaterThanOrEqual(5)
}

/** Espera a que el navegador termine de dejar la app lista para abrir sin conexión. */
export async function appLista(p: Page): Promise<void> {
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
}

/** «Recarga con conexión»: ve la pestaña Calendario y espera a que la app quede lista para abrir sin conexión. */
export async function recargaConConexion(p: Page): Promise<void> {
  await p.reload()
  await expect(tituloDelMes(p)).toBeVisible()
  await appLista(p)
  await esperaLosDatos(p)
}

/** «Abre la app con conexión»: pestaña nueva, pestaña Calendario y la app lista. */
export async function abreLaApp(c: Celular): Promise<Page> {
  c.page = await c.contexto.newPage()
  vigila(c.page)
  await c.page.goto('/')
  return c.page
}
export async function abreLaAppConConexion(c: Celular): Promise<Page> {
  const p = await abreLaApp(c)
  await expect(tituloDelMes(p)).toBeVisible()
  await appLista(p)
  await esperaLosDatos(p)
  return p
}

/** «Cierra la app»: cierra la pestaña. */
export async function cierraLaApp(c: Celular): Promise<void> {
  await c.page.close()
}

/** Un celular en otra pantalla (para «pantalla ancha» o «360 px»). */
export async function conPantalla(p: Page, ancho: number, alto: number): Promise<void> {
  await p.setViewportSize({ width: ancho, height: alto })
}

// ---------- apagado y prendido ----------

/** «Apagado»: se ve, se nota que no se puede usar y tocarlo no hace nada. */
export async function verApagado(l: Locator): Promise<void> {
  await expect(l).toBeVisible()
  await expect(l).toBeDisabled()
  // Se nota: más tenue, con el cursor de «no se puede» o con otro filtro; si se ve igual que prendido, no se nota.
  const seNota = await l.evaluate((el) => {
    const c = getComputedStyle(el)
    return Number(c.opacity) < 1 || c.cursor === 'not-allowed' || c.filter !== 'none'
  })
  expect.soft(seNota, 'se nota que está apagado (se ve distinto de prendido)').toBe(true)
}
export async function verPrendido(l: Locator): Promise<void> {
  await expect(l).toBeVisible()
  await expect(l).toBeEnabled()
}

/** El aviso se ve entero, debajo del encabezado, sin que lo tape nada ni tape nada, y no hay desborde horizontal. */
export async function verAvisoEntero(p: Page, contenido: Locator): Promise<void> {
  const v = p.viewportSize()!
  const marca = await p.locator('header.encabezado .encabezado-interior').boundingBox()
  const caja = await aviso(p).boundingBox()
  expect(marca && caja, 'el encabezado y el aviso se ven').toBeTruthy()
  expect(caja!.y, 'el aviso va debajo de la marca y las pestañas').toBeGreaterThanOrEqual(marca!.y + marca!.height - 1)
  expect(caja!.x).toBeGreaterThanOrEqual(0)
  expect(caja!.x + caja!.width, 'el aviso no se sale por la derecha').toBeLessThanOrEqual(v.width + 0.5)
  expect(caja!.y + caja!.height, 'el aviso no se sale por abajo').toBeLessThanOrEqual(v.height)
  // Lo que está en cada punto del aviso es el aviso mismo: nada lo tapa.
  for (const [fx, fy] of [[0.02, 0.5], [0.5, 0.5], [0.98, 0.5]]) {
    const dentro = await aviso(p).evaluate((el, [x, y]) => {
      const r = el.getBoundingClientRect()
      const arriba = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y)
      return !!arriba && (el === arriba || el.contains(arriba))
    }, [fx, fy])
    expect(dentro, 'nada tapa el aviso').toBe(true)
  }
  // El texto no queda cortado: cabe en su caja.
  expect(await aviso(p).evaluate((el) => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1)).toBe(true)
  // Lo de abajo empieza debajo del aviso, no debajo del encabezado fijo.
  const primero = await contenido.first().boundingBox()
  expect(primero, 'el contenido se ve').toBeTruthy()
  expect(primero!.y, 'el contenido no queda tapado por el aviso').toBeGreaterThanOrEqual(caja!.y + caja!.height - 1)
  await sinDesborde(p)
}

export async function sinDesborde(p: Page): Promise<void> {
  const d = await p.evaluate(() => ({ ancho: document.documentElement.clientWidth, total: document.documentElement.scrollWidth, cuerpo: document.body.scrollWidth }))
  expect(d.total, 'sin desborde horizontal').toBeLessThanOrEqual(d.ancho)
  expect(d.cuerpo, 'sin desborde horizontal en el cuerpo').toBeLessThanOrEqual(d.ancho)
}

/** El aviso se lee: el contraste entre su texto y su fondo es de al menos 4,5 a 1. */
export async function avisoSeLee(p: Page): Promise<void> {
  const ratio = await aviso(p).evaluate((el) => {
    const canal = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
    const luz = (css: string) => { const m = css.match(/[\d.]+/g)!.map(Number); return 0.2126 * canal(m[0]) + 0.7152 * canal(m[1]) + 0.0722 * canal(m[2]) }
    const c = getComputedStyle(el)
    const a = luz(c.color), b = luz(c.backgroundColor)
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
  })
  expect(ratio, 'el aviso se lee').toBeGreaterThanOrEqual(4.5)
}
