import { expect, type Browser, type Locator, type Page } from '@playwright/test'
import { abreElLink, abreYEntra, celular, confirma, copiaElLink, creaGrupo, verGrupo, type Celular } from './ayuda'

export const ERROR_NOMBRE_VACIO = 'Poné un nombre para la receta.'
export const ERROR_NOMBRE_LARGO = 'El nombre puede tener hasta 80 caracteres.'
export const ERROR_INGREDIENTE_SIN_NOMBRE = 'Poné el nombre del ingrediente.'
export const ERROR_INGREDIENTE_LARGO = 'El ingrediente puede tener hasta 60 caracteres.'
export const ERROR_CANTIDAD = 'La cantidad tiene que ser un número mayor que cero.'
export const ERROR_UNIDAD_LARGA = 'La unidad puede tener hasta 20 caracteres.'
export const ERROR_PORCIONES = 'Las porciones tienen que ser un número entero de 1 a 50.'
export const ERROR_CARBOHIDRATOS = 'Los carbohidratos por porción tienen que ser un número entero de 0 o más.'
export const ERROR_NOTA_LARGA = 'La nota puede tener hasta 1000 caracteres.'
export const RECETA_BORRADA = 'Esta receta se borró.'
export const OTRO_MIEMBRO = 'Otro miembro cambió esta receta.'
export const DESCARTAR = '¿Descartar los cambios?'
export const yaHay = (nombre: string) => `Ya hay una receta «${nombre}».`
export const noHayCon = (texto: string) => `No hay recetas con «${texto}».`
export const preguntaBorrar = (nombre: string) => `¿Borrar «${nombre}»? También se quita de los días del calendario donde está. No se puede deshacer.`

/** Realtime puede estar arrancando en frío (hasta ~40 s): solo para el primer cambio de otro miembro. */
export const FRIO = { timeout: 75_000 }

/** Para comprobar que algo NO pasó, damos un tiempo a que el cambio de otro miembro llegue. */
export async function dejaPasar(page: Page): Promise<void> {
  await page.waitForTimeout(3000)
}

export const letras = (n: number) => 'a'.repeat(n)

// ---------- lista ----------
export const buscador = (p: Page) => p.getByRole('searchbox', { name: 'Buscar' })
export const listaDeRecetas = (p: Page) => p.locator('ul.recetas li')
export async function verLaLista(p: Page, nombres: string[], opciones?: { timeout: number }): Promise<void> {
  await expect(listaDeRecetas(p)).toHaveText(nombres, opciones)
}
export const mas = (p: Page) => p.getByRole('button', { name: 'Agregar receta', exact: true })
export const RECETAS_SIN_NINGUNA = 'Todavía no hay recetas. Tocá + para agregar la primera.'

// ---------- formulario ----------
export interface Fila { nombre?: string; cantidad?: string; unidad?: string }
export interface Datos { nombre?: string; filas?: Fila[]; porciones?: string; carbos?: string; nota?: string }

export const campoNombre = (p: Page) => p.getByLabel('Nombre de la receta', { exact: true })
export const campoPorciones = (p: Page) => p.getByLabel('Porciones', { exact: true })
export const campoCarbos = (p: Page) => p.getByLabel('Carbohidratos por porción (g)', { exact: true })
export const campoNota = (p: Page) => p.getByLabel('Nota', { exact: true })
export const filas = (p: Page) => p.locator('.fila-de-ingrediente')
export const ingNombre = (p: Page, i: number) => filas(p).nth(i).getByLabel('Nombre del ingrediente', { exact: true })
export const ingCantidad = (p: Page, i: number) => filas(p).nth(i).getByLabel('Cantidad', { exact: true })
export const ingUnidad = (p: Page, i: number) => filas(p).nth(i).getByLabel('Unidad', { exact: true })
export const guardar = (p: Page) => p.getByRole('button', { name: 'Guardar', exact: true })
export const cancelarForm = (p: Page) => p.locator('form').getByRole('button', { name: 'Cancelar', exact: true })

export async function aseguraFilas(p: Page, n: number): Promise<void> {
  let hay = await filas(p).count()
  while (hay < n) {
    await p.getByRole('button', { name: 'Agregar ingrediente' }).click()
    hay += 1
    await expect(filas(p)).toHaveCount(hay)
  }
}

export async function llenaFila(p: Page, i: number, f: Fila): Promise<void> {
  await aseguraFilas(p, i + 1)
  if (f.nombre !== undefined) await ingNombre(p, i).fill(f.nombre)
  if (f.cantidad !== undefined) await ingCantidad(p, i).fill(f.cantidad)
  if (f.unidad !== undefined) {
    await ingUnidad(p, i).fill(f.unidad)
    // Se toca fuera del campo: las sugerencias de unidades no tapan el botón «Agregar ingrediente».
    await p.getByRole('heading', { name: 'Ingredientes', level: 3 }).click()
  }
}

export async function completa(p: Page, d: Datos): Promise<void> {
  if (d.nombre !== undefined) await campoNombre(p).fill(d.nombre)
  for (const [i, f] of (d.filas ?? []).entries()) await llenaFila(p, i, f)
  if (d.porciones !== undefined) await campoPorciones(p).fill(d.porciones)
  if (d.carbos !== undefined) await campoCarbos(p).fill(d.carbos)
  if (d.nota !== undefined) await campoNota(p).fill(d.nota)
}

/** Lo escrito en las filas con algo, como se lee: «Zapallo 1,5 kg». */
export async function filasEscritas(p: Page): Promise<string[]> {
  const filasDelForm = await filas(p).evaluateAll((els) =>
    els.map((el) => Array.from(el.querySelectorAll('input')).map((i) => (i as HTMLInputElement).value)),
  )
  return filasDelForm.filter((f) => f.some((v) => v !== '')).map((f) => f.filter((v) => v !== '').join(' '))
}
export async function verFilasEscritas(p: Page, esperadas: string[]): Promise<void> {
  await expect.poll(() => filasEscritas(p)).toEqual(esperadas)
}
export async function indiceDeFila(p: Page, nombre: string): Promise<number> {
  const nombres = await filas(p).getByLabel('Nombre del ingrediente', { exact: true }).evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value))
  const i = nombres.indexOf(nombre)
  expect(i, `fila «${nombre}»`).toBeGreaterThanOrEqual(0)
  return i
}
export async function quitaFila(p: Page, nombre: string): Promise<void> {
  const i = await indiceDeFila(p, nombre)
  await filas(p).nth(i).getByRole('button', { name: 'Quitar' }).click()
}
/** Pone el ingrediente en la última fila (la vacía que deja el formulario al editar). */
export async function cargaAlFinal(p: Page, f: Fila): Promise<void> {
  await llenaFila(p, (await filas(p).count()) - 1, f)
}

// ---------- recetas ----------
export const encabezado = (p: Page, nombre: string) => p.getByRole('heading', { name: nombre, level: 2, exact: true })

export async function guardaYVe(p: Page, nombre: string): Promise<void> {
  await guardar(p).click()
  await expect(encabezado(p, nombre)).toBeVisible()
}

export async function agregaReceta(p: Page, nombre: string, d: Datos = {}): Promise<void> {
  await mas(p).click()
  await expect(encabezado(p, 'Agregar receta')).toBeVisible()
  await completa(p, { nombre, ...d })
  await guardaYVe(p, nombre.trim())
}

export async function volver(p: Page): Promise<void> {
  await p.getByRole('button', { name: 'Volver', exact: true }).click()
  await expect(buscador(p)).toBeVisible()
}

export async function agregaYVuelve(p: Page, nombre: string, d: Datos = {}): Promise<void> {
  await agregaReceta(p, nombre, d)
  await volver(p)
}

export async function abre(p: Page, nombre: string): Promise<void> {
  await listaDeRecetas(p).getByRole('button', { name: nombre, exact: true }).click()
  await expect(encabezado(p, nombre)).toBeVisible()
}

export async function tocaEditar(p: Page): Promise<void> {
  await p.getByRole('button', { name: 'Editar', exact: true }).click()
  await expect(encabezado(p, 'Editar receta')).toBeVisible()
}

export async function editaDesdeLaLista(p: Page, nombre: string): Promise<void> {
  await abre(p, nombre)
  await tocaEditar(p)
}

export async function borra(p: Page, nombre: string): Promise<void> {
  await p.getByRole('button', { name: 'Borrar', exact: true }).click()
  await expect(p.getByRole('alertdialog')).toContainText(preguntaBorrar(nombre))
  await confirma(p)
  await expect(buscador(p)).toBeVisible()
}

/** «Cancelar» con cambios y descartar. */
export async function descarta(p: Page): Promise<void> {
  await cancelarForm(p).click()
  await expect(p.getByRole('alertdialog')).toContainText(DESCARTAR)
  await confirma(p)
}

export const ingredientes = (p: Page) => p.locator('ul.ingredientes li')
export const notaVista = (p: Page) => p.locator('p.nota')
export const avisoOtroMiembro = (p: Page) => p.getByText(OTRO_MIEMBRO)

export interface Receta { nombre: string; ingredientes?: string[]; rinde?: string | null; carbos?: number | null; nota?: string | null }
export async function verReceta(p: Page, r: Receta, opciones?: { timeout: number }): Promise<void> {
  await expect(encabezado(p, r.nombre)).toBeVisible(opciones)
  if (r.ingredientes) await expect(ingredientes(p)).toHaveText(r.ingredientes, opciones)
  if (r.rinde === null) await expect(p.getByText(/^Rinde/)).toHaveCount(0)
  else if (r.rinde) await expect(p.getByText(r.rinde, { exact: true })).toBeVisible(opciones)
  if (r.carbos === null) await expect(p.getByText(/Carbohidratos por porción/)).toHaveCount(0)
  else if (r.carbos !== undefined) await expect(p.getByText(`Carbohidratos por porción: ${r.carbos} g`, { exact: true })).toBeVisible(opciones)
  if (r.nota === null) await expect(notaVista(p)).toHaveCount(0)
  else if (r.nota !== undefined) await expect(notaVista(p)).toHaveText(r.nota, opciones)
}

// ---------- sugerencias ----------
export const sugerenciasDe = (p: Page) => p.locator('ul.sugerencias button')
export async function verSugerencias(p: Page, esperadas: string[]): Promise<void> {
  await expect.poll(async () => (await sugerenciasDe(p).allTextContents()).sort()).toEqual([...esperadas].sort())
}

// ---------- personas ----------
export interface Equipo { ana: Celular; beto: Celular; link: string }

/** Toca una pestaña en la barra de navegación. */
export async function tocaPestana(p: Page, nombre: 'Calendario' | 'Recetas' | 'Compras'): Promise<void> {
  await p.getByRole('navigation', { name: 'Pestañas' }).getByRole('button', { name: nombre, exact: true }).click()
}

/** «Ana y Beto en «Casa»»: los dos recargan, ven el Calendario y tocan «Recetas». */
export async function anaYBetoEnCasa(browser: Browser): Promise<Equipo> {
  const ana = await celular(browser)
  const beto = await celular(browser)
  await abreYEntra(ana.page, 'Ana')
  await creaGrupo(ana.page, 'Casa')
  const link = await copiaElLink(ana.page)
  await abreYEntra(beto.page, 'Beto')
  await abreElLink(beto.page, link)
  await verGrupo(beto.page, 'Casa')
  for (const c of [ana, beto]) {
    await c.page.reload()
    await expect(c.page.getByRole('heading', { name: /^[A-Z][a-z]+ \d{4}$/, level: 2 })).toBeVisible()
    await tocaPestana(c.page, 'Recetas')
    await expect(buscador(c.page)).toBeVisible()
  }
  return { ana, beto, link }
}

export async function cierra(...celulares: Celular[]): Promise<void> {
  await Promise.all(celulares.map((c) => c.contexto.close()))
}

export type { Locator }
