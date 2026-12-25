import { expect, type Browser, type Page } from '@playwright/test'
import { abreYEntra, celular, creaGrupo, type Celular } from './ayuda'
import {
  abreElDia, abreLaListaDeRecetas, agregaRecetaYVuelveAlCalendario, cambiaElReloj, celularConReloj, cruzDe, dia, personasDe, recetasDe, resultadosDe, buscadorDe,
  tituloDelMes, tocaAfuera, verMes, type Comida, type Dia,
} from './calendario-ayuda'
import { abre, completa, guardaYVe, tocaEditar, tocaPestana, type Datos, type Fila } from './recetas-ayuda'

export { anaYBetoEnCasa, cierra, ANCHA, ANGOSTA, FRIO, dia } from './calendario-ayuda'
export { dejaPasar } from './recetas-ayuda'

export const NADA = 'No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.'
export const SIN_INGREDIENTES = 'Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.'
export const FECHAS_AL_REVES = 'La fecha de fin no puede ser anterior a la de inicio.'

/** Un día de diciembre de 2026 (salvo que se diga otro mes o año). */
export const d = (n: number, mes = 12, anio = 2026): Dia => dia(anio, mes, n)
const iso = (f: Dia) => `${f.anio}-${String(f.mes).padStart(2, '0')}-${String(f.dia).padStart(2, '0')}`

/** «Ana crea «Casa»»: entra, crea el grupo y recarga; queda en el Calendario de «Diciembre 2026». */
export async function anaCreaCasa(browser: Browser): Promise<Celular> {
  const ana = await celularConReloj(browser)
  await abreYEntra(ana.page, 'Ana')
  await creaGrupo(ana.page, 'Casa')
  await ana.page.reload()
  await verMes(ana.page, 'Diciembre 2026')
  return ana
}

export { celular, cambiaElReloj }

/** Un ingrediente «nombre (cantidad unidad)». Lo no numérico entre paréntesis es la unidad. */
export function ing(texto: string): Fila {
  const m = texto.match(/^(.*?)(?: \((.*)\))?$/)!
  const fila: Fila = { nombre: m[1] }
  const dentro = m[2]
  if (dentro !== undefined) {
    const n = dentro.match(/^(\d+(?:[.,]\d+)?)(?: (.+))?$/)
    if (n) {
      fila.cantidad = n[1]
      if (n[2]) fila.unidad = n[2]
    } else fila.unidad = dentro
  }
  return fila
}

/** «Agrega la receta X: I». */
export async function receta(p: Page, nombre: string, ingredientes: string[] = [], porciones?: string): Promise<void> {
  const datos: Datos = { filas: ingredientes.map(ing) }
  if (porciones) datos.porciones = porciones
  await agregaRecetaYVuelveAlCalendario(p, nombre, datos)
}

/** «Edita X»: abre la receta y toca «Editar». */
export async function edita(p: Page, nombre: string): Promise<void> {
  await abreLaListaDeRecetas(p)
  await abre(p, nombre)
  await tocaEditar(p)
}

export async function editaYGuarda(p: Page, nombre: string, cambios: (p: Page) => Promise<void>): Promise<void> {
  await edita(p, nombre)
  await cambios(p)
  await guardaYVe(p, nombre)
}

export { completa }

// ---------- el calendario ----------

/** «Agrega R en el almuerzo del D». */
export async function agrega(p: Page, f: Dia, c: Comida, nombre: string): Promise<void> {
  await abreElDia(p, f)
  await buscadorDe(p, c).fill(nombre)
  await resultadosDe(p, c).filter({ hasText: new RegExp(`^${nombre}$`) }).first().click()
  await expect(recetasDe(p, c).filter({ hasText: new RegExp(`^${nombre}`) }).first()).toBeVisible()
}

/** «Quita R del almuerzo del D». */
export async function quita(p: Page, f: Dia, c: Comida, nombre: string): Promise<void> {
  await abreElDia(p, f)
  await cruzDe(p, c, nombre).click()
  await expect(cruzDe(p, c, nombre)).toHaveCount(0)
}

/** «Escribe N en Personas del almuerzo del D». */
export async function personas(p: Page, f: Dia, c: Comida, n: string): Promise<void> {
  await abreElDia(p, f)
  await personasDe(p, c).fill(n)
  await tocaAfuera(p)
  await expect(personasDe(p, c)).toHaveValue(n)
}

// ---------- la pestaña Compras ----------

export const seccion = (p: Page) => p.locator('section.compras')
export const fechasDelRango = (p: Page) => p.getByTestId('fechas-del-rango')
const opcionDeRango = (p: Page, nombre: string) => seccion(p).getByRole('group', { name: 'Rango' }).getByRole('button', { name: nombre, exact: true })

export async function abreCompras(p: Page): Promise<void> {
  await tocaPestana(p, 'Compras')
  await expect(seccion(p)).toBeVisible()
}

export async function tocaRango(p: Page, nombre: 'Esta semana' | 'Semana que viene' | 'Este mes' | 'Elegir fechas'): Promise<void> {
  await opcionDeRango(p, nombre).click()
  await expect(opcionDeRango(p, nombre)).toHaveAttribute('aria-pressed', 'true')
}

export async function verElegido(p: Page, nombre: string): Promise<void> {
  const todos = ['Esta semana', 'Semana que viene', 'Este mes', 'Elegir fechas']
  await expect(seccion(p).getByRole('group', { name: 'Rango' }).getByRole('button')).toHaveText(todos)
  for (const o of todos) await expect(opcionDeRango(p, o)).toHaveAttribute('aria-pressed', String(o === nombre))
}

/** «Elige las fechas del D1 al D2». */
export async function eligeFechas(p: Page, d1: Dia, d2: Dia): Promise<void> {
  await tocaRango(p, 'Elegir fechas')
  await seccion(p).getByLabel('Fecha de inicio').fill(iso(d1))
  await seccion(p).getByLabel('Fecha de fin').fill(iso(d2))
  await expect(seccion(p).getByLabel('Fecha de inicio')).toHaveValue(iso(d1))
  await expect(seccion(p).getByLabel('Fecha de fin')).toHaveValue(iso(d2))
}

export async function verFechas(p: Page, texto: string, opciones?: { timeout: number }): Promise<void> {
  await expect(fechasDelRango(p)).toHaveText(texto, opciones)
}

const items = (p: Page) => seccion(p).locator('ul.lista-de-compras li')

/** Cada ítem como se lee, con «✓ » si está tildado: la casilla marcada, la fila tildada y el texto tachado, las tres juntas. */
async function leerLaLista(p: Page): Promise<string[]> {
  return items(p).evaluateAll((lis) =>
    lis.map((li) => {
      const texto = li.querySelector('.texto-del-item')!
      const casilla = (li.querySelector('input[type=checkbox]') as HTMLInputElement).checked
      const tachado = getComputedStyle(texto).textDecorationLine.includes('line-through')
      const tildado = li.classList.contains('tildado')
      const marca = casilla && tachado && tildado ? '✓ ' : !casilla && !tachado && !tildado ? '' : '? '
      return marca + (texto.textContent ?? '').trim()
    }),
  )
}

/** «Ve la lista: A; B; ✓ C». */
export async function verLista(p: Page, esperados: string[], opciones?: { timeout: number }): Promise<void> {
  await expect.poll(() => leerLaLista(p), opciones).toEqual(esperados)
  await expect(seccion(p).getByTestId('mensaje-de-compras')).toHaveCount(0)
}

export async function verNada(p: Page): Promise<void> {
  await expect(seccion(p).getByTestId('mensaje-de-compras')).toHaveText(NADA)
  await expect(items(p)).toHaveCount(0)
}

export async function verSinIngredientes(p: Page): Promise<void> {
  await expect(seccion(p).getByTestId('mensaje-de-compras')).toHaveText(SIN_INGREDIENTES)
  await expect(items(p)).toHaveCount(0)
}

const item = (p: Page, texto: string) =>
  items(p).filter({ has: p.locator('.texto-del-item', { hasText: new RegExp(`^${texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }) })

/** «Tilda X». */
export async function tilda(p: Page, texto: string): Promise<void> {
  await expect(item(p, texto)).not.toHaveClass(/tildado/)
  await item(p, texto).getByRole('checkbox').click()
  await expect(item(p, texto)).toHaveClass(/tildado/)
}

/** «Destilda X». */
export async function destilda(p: Page, texto: string): Promise<void> {
  await expect(item(p, texto)).toHaveClass(/tildado/)
  await item(p, texto).getByRole('checkbox').click()
  await expect(item(p, texto)).not.toHaveClass(/tildado/)
}

/** Ningún aviso, ninguna pregunta y ningún botón «Guardar» en la pestaña. */
export async function sinAvisosEnCompras(p: Page): Promise<void> {
  await expect(p.getByRole('alertdialog')).toHaveCount(0)
  await expect(p.getByRole('alert')).toHaveCount(0)
  await expect(p.getByRole('button', { name: 'Guardar' })).toHaveCount(0)
}

export { tituloDelMes }
