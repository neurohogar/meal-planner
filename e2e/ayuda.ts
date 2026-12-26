import { execFileSync } from 'node:child_process'
import { expect, type Browser, type BrowserContext, type Page } from '@playwright/test'

const CLAVE = 'qa-clave-de-prueba'
const MAILS = { Ana: 'ana@qa.test', Beto: 'beto@qa.test', Caro: 'caro@qa.test', Dani: 'dani@qa.test', Eli: 'eli@qa.test' } as const
export type Persona = keyof typeof MAILS

export const LINK_NO_SIRVE = 'Este link de invitación ya no sirve. Pedí uno nuevo.'
export const ACCION_FALLIDA = 'Algo falló y no se cambió nada. Probá de nuevo.'
export const aviso_borrado = (grupo: string, accion: string) =>
  `Sos la última persona de «${grupo}». Si ${accion}, «${grupo}» y todo lo cargado se borran y no se pueden recuperar.`

/** Base limpia: nadie tiene grupo (las personas de prueba vienen del seed y se conservan). */
export function limpiarLaBase(): void {
  // Una página del test anterior puede seguir leyendo mientras se vacían las tablas: Postgres lo corta con un «deadlock detected»; se reintenta.
  for (let intento = 1; ; intento++) {
    try {
      execFileSync('docker', [
        'exec', 'supabase_db_meal-planner', 'psql', '-U', 'postgres', '-v', 'ON_ERROR_STOP=1', '-c',
        'truncate public.avisos_de_sacado, public.miembros, public.grupos cascade',
      ], { stdio: 'pipe' })
      return
    } catch (error) {
      const salida = String((error as { stderr?: Buffer | string }).stderr ?? '')
      if (intento >= 5 || !salida.includes('deadlock detected')) throw error
    }
  }
}

export interface Celular { contexto: BrowserContext; page: Page }

/** Un celular: su propio contexto del navegador, con su propia sesión. */
export async function celular(browser: Browser): Promise<Celular> {
  const contexto = await browser.newContext({
    baseURL: 'http://127.0.0.1:4173',
    viewport: { width: 390, height: 844 },
    locale: 'es-AR',
    timezoneId: 'America/Argentina/Buenos_Aires',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  return { contexto, page: await contexto.newPage() }
}

export async function entra(page: Page, quien: Persona, clave = CLAVE): Promise<void> {
  await expect(page.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  await page.getByLabel('Mail').fill(MAILS[quien])
  await page.getByLabel('Contraseña').fill(clave)
  await page.getByRole('button', { name: 'Entrar con mail' }).click()
}

/** Abre la app, entra y espera la pantalla sin grupo o la del grupo. */
export async function abreYEntra(page: Page, quien: Persona): Promise<void> {
  await page.goto('/')
  await entra(page, quien)
  // Sin grupo se ve «Cerrar sesión»; con grupo, la barra de pestañas.
  await expect(page.getByRole('button', { name: 'Cerrar sesión' }).or(barraDePestanas(page))).toBeVisible()
}

export async function creaGrupo(page: Page, nombre: string): Promise<void> {
  await page.getByRole('button', { name: 'Crear un grupo' }).click()
  await page.getByLabel('Nombre del grupo').fill(nombre)
  await page.getByRole('button', { name: 'Crear', exact: true }).click()
  await expect(page.getByRole('heading', { name: nombre, level: 2 })).toBeVisible()
}

/** Toca «Copiar link» y devuelve lo que quedó en el portapapeles (lo que se pega en la barra). */
export async function copiaElLink(page: Page): Promise<string> {
  await page.getByRole('button', { name: 'Copiar link' }).click()
  await expect(page.getByRole('button', { name: '¡Copiado!' })).toBeVisible()
  const pegado = await page.evaluate(() => navigator.clipboard.readText())
  await expect(page.getByTestId('link')).toHaveText(pegado)
  return pegado
}

export async function abreElLink(page: Page, link: string): Promise<void> {
  await page.goto(link)
}

export function miembros(page: Page) {
  return page.locator('.miembros .nombre')
}

export async function verMiembros(page: Page, esperados: string[]): Promise<void> {
  await expect(miembros(page)).toHaveText(esperados)
}

export function sacarJuntoA(page: Page, nombre: string) {
  return page.locator('.miembros li').filter({ has: page.locator('.nombre', { hasText: new RegExp(`^${nombre}$`) }) }).getByRole('button', { name: 'Sacar' })
}

export function confirmacion(page: Page) {
  return page.getByRole('alertdialog')
}

export async function confirma(page: Page): Promise<void> {
  await confirmacion(page).getByRole('button', { name: 'Confirmar' }).click()
}

export async function cancela(page: Page): Promise<void> {
  await confirmacion(page).getByRole('button', { name: 'Cancelar' }).click()
}

export async function verSinGrupo(page: Page): Promise<void> {
  await expect(page.getByRole('button', { name: 'Crear un grupo' })).toBeVisible()
}

export async function verGrupo(page: Page, nombre: string): Promise<void> {
  await expect(page.getByRole('heading', { name: nombre, level: 2 })).toBeVisible()
}

export const barraDePestanas = (page: Page) => page.getByRole('navigation', { name: 'Pestañas' })

/** Con grupo, al abrir o recargar se ve la pestaña Calendario; el grupo se abre desde el botón con su nombre en el encabezado. */
export async function abreElGrupo(page: Page, nombre: string): Promise<void> {
  await expect(page.getByRole('button', { name: '◀' })).toBeVisible()
  await page.locator('header.encabezado').getByRole('button', { name: nombre, exact: true }).click()
  await verGrupo(page, nombre)
}

/** Cambia los últimos caracteres del código del link. */
export function linkAlterado(link: string): string {
  const cambiar = (c: string) => (c === 'a' ? 'b' : 'a')
  const fin = link.slice(-3).split('').map(cambiar).join('')
  return link.slice(0, -3) + fin
}
