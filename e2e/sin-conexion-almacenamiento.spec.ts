import { expect, test, type Page } from '@playwright/test'
import { abreYEntra, confirma, copiaElLink, creaGrupo, entra, limpiarLaBase, sacarJuntoA, verSinGrupo } from './ayuda'
import { D17, anaYBetoEnCasa, celularConReloj, cierra, verMes } from './calendario-ayuda'
import { agrega, anaCreaCasa, receta } from './compras-ayuda'
import { tocaPestana } from './recetas-ayuda'

/**
 * Lo que la app deja en el navegador (IndexedDB, localStorage y Cache Storage): `ui` comprueba que se guarda lo que tiene
 * que guardarse, que se borra (S18, S25, S26) y que el service worker guarda solo archivos de la app (S2).
 */

interface Volcado {
  indexedDb: string
  /** localStorage sin la sesión que Supabase guarda. */
  localStorage: string
  /** Direcciones que guarda Cache Storage, por caché. */
  caches: Record<string, string[]>
  /** Si quedó la sesión de Supabase. */
  conSesion: boolean
}

async function volcar(page: Page): Promise<Volcado> {
  return page.evaluate(async () => {
    const bases = (await indexedDB.databases?.()) ?? []
    const indexedDb: unknown[] = []
    for (const { name } of bases) {
      if (!name) continue
      const base = await new Promise<IDBDatabase>((resolver, rechazar) => {
        const pedido = indexedDB.open(name)
        pedido.onsuccess = () => resolver(pedido.result)
        pedido.onerror = () => rechazar(pedido.error)
      })
      for (const tabla of Array.from(base.objectStoreNames)) {
        const filas = await new Promise<unknown[]>((resolver, rechazar) => {
          const pedido = base.transaction(tabla, 'readonly').objectStore(tabla).getAll()
          pedido.onsuccess = () => resolver(pedido.result)
          pedido.onerror = () => rechazar(pedido.error)
        })
        indexedDb.push({ base: name, tabla, filas })
      }
      base.close()
    }
    const propias: Record<string, string> = {}
    let conSesion = false
    for (let i = 0; i < localStorage.length; i++) {
      const clave = localStorage.key(i)!
      if (/^sb-.+-auth-token$/.test(clave)) conSesion = true
      else propias[clave] = localStorage.getItem(clave) ?? ''
    }
    const caches: Record<string, string[]> = {}
    for (const nombre of await globalThis.caches.keys()) {
      const cache = await globalThis.caches.open(nombre)
      caches[nombre] = (await cache.keys()).map((pedido) => pedido.url)
    }
    return { indexedDb: JSON.stringify(indexedDb), localStorage: JSON.stringify(propias), caches, conSesion }
  })
}

const sinNada = (v: Volcado, textos: string[]) => {
  for (const texto of textos) {
    expect(v.indexedDb, `IndexedDB no tiene «${texto}»`).not.toContain(texto)
    expect(v.localStorage, `localStorage no tiene «${texto}»`).not.toContain(texto)
    expect(JSON.stringify(v.caches), `Cache Storage no tiene «${texto}»`).not.toContain(texto)
  }
}

const AVISO = 'Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras.'
const aviso = (p: Page) => p.getByText(AVISO, { exact: true })

/** Espera a que el service worker esté listo y a que lo guardado tenga lo del grupo (la app lo copia al dispositivo). */
async function esperaQueQuedeListo(page: Page, texto: string): Promise<void> {
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await expect.poll(async () => (await volcar(page)).indexedDb, { timeout: 15_000 }).toContain(texto)
}

test.beforeEach(limpiarLaBase)

test('lo guardado y el service worker: se abre sin conexión y no guarda nada privado en el caché', async ({ browser }) => {
  const ana = await anaCreaCasa(browser)
  await receta(ana.page, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Ajo'])
  await agrega(ana.page, D17, 'almuerzo', 'Tarta de zapallo')
  await ana.page.reload()
  await verMes(ana.page, 'Diciembre 2026')
  await esperaQueQuedeListo(ana.page, 'Tarta de zapallo')

  // S2: Cache Storage tiene solo archivos de la app, de un mismo origen; nada de Supabase ni de fotos.
  const lleno = await volcar(ana.page)
  const direcciones = Object.values(lleno.caches).flat()
  expect(Object.keys(lleno.caches)).toHaveLength(1)
  expect(direcciones.length).toBeGreaterThan(3)
  for (const direccion of direcciones) {
    const url = new URL(direccion)
    expect(url.origin).toBe('http://127.0.0.1:4173')
    expect(url.pathname).not.toMatch(/avatars|rest|auth|realtime/)
  }
  expect(JSON.stringify(lleno.caches)).not.toContain('Tarta de zapallo')
  expect(lleno.indexedDb).toContain('Casa')
  expect(lleno.conSesion).toBe(true)

  // Sin conexión se abre igual, sin «Cargando…» ni página de error, con lo último que se cargó.
  await ana.contexto.setOffline(true)
  await ana.page.reload()
  await expect(aviso(ana.page)).toBeVisible()
  await verMes(ana.page, 'Diciembre 2026')
  await expect(ana.page.getByText('Tarta de zapallo').first()).toBeVisible()
  await expect(ana.page.getByText('Cargando…')).toHaveCount(0)

  // La dirección con parámetros (la vuelta de Google, un link de invitación) también abre la app.
  await ana.page.goto('/?unirse=abc&code=xyz#access_token=1')
  await expect(aviso(ana.page)).toBeVisible()
  await verMes(ana.page, 'Diciembre 2026')

  // S18: «Cerrar sesión» sin conexión cierra la sesión del dispositivo y borra lo guardado, con los tildes pendientes.
  await tocaPestana(ana.page, 'Compras')
  await ana.page.getByText('Ajo').first().click()
  await expect.poll(async () => (await volcar(ana.page)).indexedDb).toContain('"accion":"tildar"')
  await ana.page.locator('header.encabezado').getByRole('button', { name: 'Casa', exact: true }).click()
  await ana.page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(ana.page.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  await expect(aviso(ana.page)).toHaveCount(0)
  await expect.poll(async () => (await volcar(ana.page)).conSesion).toBe(false)
  const vacio = await volcar(ana.page)
  sinNada(vacio, ['Casa', 'Tarta de zapallo', 'Zapallo', 'accion', 'Ana'])
  await ana.page.reload()
  await expect(ana.page.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  await cierra(ana)
})

test('lo guardado de una persona no lo ve otra cuenta en el mismo navegador', async ({ browser }) => {
  const ana = await anaCreaCasa(browser)
  await receta(ana.page, 'Tarta de zapallo', ['Zapallo (1 kg)'])
  await esperaQueQuedeListo(ana.page, 'Tarta de zapallo')
  await ana.page.locator('header.encabezado').getByRole('button', { name: 'Casa', exact: true }).click()
  await ana.page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(ana.page.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  sinNada(await volcar(ana.page), ['Casa', 'Tarta de zapallo'])

  // Entra Caro en el mismo navegador, crea «Oficina» y se queda sin conexión: ve solo lo suyo.
  await entra(ana.page, 'Caro')
  await creaGrupo(ana.page, 'Oficina')
  await ana.page.reload()
  await expect.poll(async () => (await volcar(ana.page)).indexedDb).toContain('Oficina')
  await ana.page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined))
  await ana.contexto.setOffline(true)
  await ana.page.reload()
  await expect(aviso(ana.page)).toBeVisible()
  sinNada(await volcar(ana.page), ['Casa', 'Tarta de zapallo'])
  await tocaPestana(ana.page, 'Recetas')
  await expect(ana.page.getByText('Tarta de zapallo')).toHaveCount(0)
  await cierra(ana)
})

test('lo guardado se borra al pasar a otro grupo y cuando sacan a la persona, también los tildes pendientes', async ({ browser }) => {
  const { ana, beto, link } = await anaYBetoEnCasa(browser)
  await receta(ana.page, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Ajo'])
  await agrega(ana.page, D17, 'almuerzo', 'Tarta de zapallo')
  const caro = await celularConReloj(browser)
  await abreYEntra(caro.page, 'Caro')
  await creaGrupo(caro.page, 'Oficina')
  const linkDeOficina = await copiaElLink(caro.page)
  await beto.page.reload()
  await esperaQueQuedeListo(beto.page, 'Tarta de zapallo')

  // Beto tilda sin conexión: queda pendiente en su dispositivo.
  await beto.page.goto(link.replace(/\?.*/, ''))
  await tocaPestana(beto.page, 'Compras')
  await beto.contexto.setOffline(true)
  await beto.page.getByText('Ajo').first().click()
  await expect.poll(async () => (await volcar(beto.page)).indexedDb).toContain('"accion":"tildar"')

  // Ana lo saca de «Casa»; vuelve la conexión de Beto con la app abierta: sin grupo, sin lo de «Casa», sin sus pendientes.
  await ana.page.locator('header.encabezado').getByRole('button', { name: 'Casa', exact: true }).click()
  await sacarJuntoA(ana.page, 'Beto').click()
  await confirma(ana.page)
  await beto.contexto.setOffline(false)
  await verSinGrupo(beto.page)
  await expect(beto.page.getByText('Ya no estás en el grupo «Casa».')).toBeVisible({ timeout: 30_000 })
  await expect.poll(async () => (await volcar(beto.page)).indexedDb).not.toContain('Tarta de zapallo')
  sinNada(await volcar(beto.page), ['Tarta de zapallo', 'Zapallo', 'accion'])
  // Y lo que Beto tildó sin conexión no llegó a «Casa».
  await tocaPestana(ana.page, 'Compras')
  await expect(ana.page.locator('li.tildado')).toHaveCount(0)

  // Beto pasa a «Oficina»: se guarda lo de «Oficina», nada de «Casa».
  await beto.page.goto(linkDeOficina)
  await expect.poll(async () => (await volcar(beto.page)).indexedDb).toContain('Oficina')
  sinNada(await volcar(beto.page), ['Casa', 'Tarta de zapallo'])
  await cierra(ana, beto, caro)
})
