import { expect, test, type Page } from '@playwright/test'
import { ACCION_FALLIDA, abreYEntra, aviso_borrado, confirma, confirmacion, creaGrupo, limpiarLaBase, verSinGrupo } from './ayuda'
import {
  ANCHA, FRIO, FECHAS_AL_REVES, abreCompras, agrega, anaCreaCasa, anaYBetoEnCasa, cambiaElReloj, cierra, d, dejaPasar, destilda, edita,
  eligeFechas, fechasDelRango, personas, quita, receta, seccion, sinAvisosEnCompras, tilda, tocaRango, verElegido, verFechas, verLista, verNada, verSinIngredientes,
} from './compras-ayuda'
import { abreLaListaDeRecetas, celularConReloj, tituloDelMes, verMes } from './calendario-ayuda'
import { barraDePestanas } from './ayuda'
import { borra, abre, guardaYVe, indiceDeFila, ingCantidad, ingNombre, ingUnidad, quitaFila, campoPorciones, tocaPestana } from './recetas-ayuda'

import { rechazoDeTildes, terminaElRechazo } from './sin-conexion-ayuda'

test.beforeEach(limpiarLaBase)
test.setTimeout(300_000)

const barra = (p: Page) => p.getByRole('navigation', { name: 'Pestañas' })
const delGrupo = (p: Page, nombre: string) => p.locator('header.encabezado').getByRole('button', { name: nombre, exact: true })
const DIA19 = '2026-12-19T12:00:00-03:00'
const DIA20 = '2026-12-20T12:00:00-03:00'
const DIA12 = '2026-12-12T12:00:00-03:00'

/** Cambia el reloj y recarga; deja la app lista para abrir Compras. */
async function cambiaYRecarga(c: { contexto: import('@playwright/test').BrowserContext; page: Page }, cuando: string): Promise<void> {
  await cambiaElReloj(c, cuando)
  await c.page.reload()
  await expect(tituloDelMes(c.page)).toBeVisible({ timeout: 20_000 })
  // Con el reloj lejos de la hora real, el navegador renueva la sesión varias veces seguidas y la app vuelve a leerla: se espera a que se asiente.
  await c.page.waitForTimeout(8000)
  await expect(tituloDelMes(c.page)).toBeVisible()
}

test('Flujo 1: la pestaña Compras y sus rangos', async ({ browser }) => {
  const ana = await anaCreaCasa(browser)
  const p = ana.page

  // 1
  await expect(barra(p).getByRole('button')).toHaveText(['Calendario', 'Recetas', 'Compras'])
  await expect(barra(p).getByRole('button', { name: 'Calendario' })).toHaveAttribute('aria-current', 'page')
  await expect(barra(p).getByRole('button', { name: 'Compras' })).not.toHaveAttribute('aria-current', 'page')
  const caja = (await barra(p).boundingBox())!
  expect(caja.y + caja.height).toBeGreaterThanOrEqual(844 - 2)

  // 2
  await abreCompras(p)
  await expect(barra(p).getByRole('button', { name: 'Compras' })).toHaveAttribute('aria-current', 'page')
  await verElegido(p, 'Esta semana')
  await verFechas(p, 'Del 13 al 19 de diciembre')
  await verNada(p)

  // 3
  await tocaRango(p, 'Semana que viene')
  await verFechas(p, 'Del 20 al 26 de diciembre')
  await tocaRango(p, 'Este mes')
  await verFechas(p, 'Del 1 al 31 de diciembre')
  await tocaRango(p, 'Esta semana')
  await verFechas(p, 'Del 13 al 19 de diciembre')

  // 4
  await eligeFechas(p, d(13), d(13))
  await verFechas(p, 'Del 13 al 13 de diciembre')
  await expect(p.getByRole('alert')).toHaveCount(0)

  // 5
  await eligeFechas(p, d(29, 11), d(5))
  await verFechas(p, 'Del 29 de noviembre al 5 de diciembre')

  // 6
  await eligeFechas(p, d(27), d(2, 1, 2027))
  await verFechas(p, 'Del 27 de diciembre de 2026 al 2 de enero de 2027')

  // 7
  await eligeFechas(p, d(1, 1, 2020), d(31, 12, 2030))
  await verFechas(p, 'Del 1 de enero de 2020 al 31 de diciembre de 2030')
  await expect(p.getByRole('alert')).toHaveCount(0)

  // 8
  await eligeFechas(p, d(18), d(17))
  await expect(p.getByRole('alert')).toHaveText(FECHAS_AL_REVES)
  await expect(seccion(p).locator('ul.lista-de-compras li')).toHaveCount(0)
  await expect(fechasDelRango(p)).toHaveCount(0)

  // 9
  await eligeFechas(p, d(1, 11), d(5, 11))
  await verFechas(p, 'Del 1 al 5 de noviembre')
  await tocaPestana(p, 'Calendario')
  await abreCompras(p)
  await verElegido(p, 'Elegir fechas')
  await verFechas(p, 'Del 1 al 5 de noviembre')

  // 10
  await tocaRango(p, 'Este mes')
  await tocaPestana(p, 'Recetas')
  await abreCompras(p)
  await verElegido(p, 'Este mes')
  await verFechas(p, 'Del 1 al 31 de diciembre')
  await delGrupo(p, 'Casa').click()
  await abreCompras(p)
  await verElegido(p, 'Este mes')

  // 11
  await p.reload()
  await abreCompras(p)
  await verElegido(p, 'Esta semana')
  await verFechas(p, 'Del 13 al 19 de diciembre')

  // 12
  await p.setViewportSize(ANCHA)
  const arriba = p.locator('header.encabezado').getByRole('navigation', { name: 'Pestañas' })
  await expect(arriba.getByRole('button')).toHaveText(['Calendario', 'Recetas', 'Compras'])
  expect((await arriba.boundingBox())!.y).toBeLessThan(120)
  await expect(p.locator('nav[aria-label="Pestañas"]')).toHaveCount(1)

  await cierra(ana)
})

test('Flujo 2: los días de cada rango y el reloj', async ({ browser }) => {
  const ana = await anaCreaCasa(browser)
  const p = ana.page

  // 1
  await receta(p, 'Ensalada', ['Lechuga (1)'])

  // 2
  await agrega(p, d(12), 'almuerzo', 'Ensalada')
  await agrega(p, d(13), 'almuerzo', 'Ensalada')
  await agrega(p, d(17), 'almuerzo', 'Ensalada')
  await agrega(p, d(17), 'cena', 'Ensalada')
  await agrega(p, d(19), 'cena', 'Ensalada')
  await agrega(p, d(20), 'almuerzo', 'Ensalada')
  await agrega(p, d(31), 'cena', 'Ensalada')
  await agrega(p, d(1, 1, 2027), 'almuerzo', 'Ensalada')

  // 3
  await abreCompras(p)
  await verFechas(p, 'Del 13 al 19 de diciembre')
  await verLista(p, ['Lechuga 4'])

  // 4
  await tocaRango(p, 'Semana que viene')
  await verLista(p, ['Lechuga 1'])
  await tocaRango(p, 'Este mes')
  await verLista(p, ['Lechuga 7'])

  // 5
  await cambiaYRecarga(ana, DIA19)
  await abreCompras(p)
  await verFechas(p, 'Del 13 al 19 de diciembre')
  await verLista(p, ['Lechuga 4'])

  // 6
  await cambiaYRecarga(ana, DIA20)
  await abreCompras(p)
  await verFechas(p, 'Del 20 al 26 de diciembre')
  await verLista(p, ['Lechuga 1'])
  await tocaRango(p, 'Semana que viene')
  await verFechas(p, 'Del 27 de diciembre de 2026 al 2 de enero de 2027')
  await verLista(p, ['Lechuga 2'])
  await tocaRango(p, 'Este mes')
  await verFechas(p, 'Del 1 al 31 de diciembre')
  await verLista(p, ['Lechuga 7'])

  // 7
  await cambiaYRecarga(ana, DIA12)
  await abreCompras(p)
  await verFechas(p, 'Del 6 al 12 de diciembre')
  await verLista(p, ['Lechuga 1'])

  // 8
  await eligeFechas(p, d(1, 1, 2020), d(31, 12, 2030))
  await verLista(p, ['Lechuga 8'])

  await cierra(ana)
})

test('Flujo 3: qué entra en la lista', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await receta(p, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Queso (200 g)'])
  await receta(p, 'Ensalada', ['Lechuga (1)', 'Tomate (2)'])
  await receta(p, 'Agua')
  await receta(p, 'Tarta de cebolla', ['Cebolla (2)', 'Queso (100 g)', 'Cebolla (1)'])

  // 2
  await abreCompras(p)
  await verNada(p)

  // 3
  await agrega(p, d(17), 'almuerzo', 'Agua')
  await abreCompras(p)
  await verSinIngredientes(p)

  // 4
  await agrega(p, d(14), 'almuerzo', 'Tarta de zapallo')
  await agrega(p, d(14), 'cena', 'Tarta de zapallo')
  await agrega(p, d(18), 'almuerzo', 'Tarta de zapallo')
  await agrega(p, d(18), 'cena', 'Ensalada')
  await agrega(p, d(12), 'almuerzo', 'Ensalada')
  await agrega(p, d(20), 'almuerzo', 'Ensalada')

  // 5
  await abreCompras(p)
  await verLista(p, ['Lechuga 1', 'Queso 600 g', 'Tomate 2', 'Zapallo 3 kg'])

  // 6
  await agrega(p, d(17), 'cena', 'Tarta de cebolla')
  await abreCompras(p)
  await verLista(p, ['Cebolla 3', 'Lechuga 1', 'Queso 700 g', 'Tomate 2', 'Zapallo 3 kg'])

  // 7
  await expect(seccion(p).getByRole('button')).toHaveText(['Esta semana', 'Semana que viene', 'Este mes', 'Elegir fechas'])
  await expect(seccion(p).getByRole('checkbox')).toHaveCount(5)
  await expect(seccion(p).getByRole('textbox')).toHaveCount(0)
  await expect(p.getByRole('button', { name: /agregar|quitar|borrar|destildar|compartir|copiar/i })).toHaveCount(0)

  // 8
  await tocaRango(p, 'Este mes')
  await verLista(p, ['Cebolla 3', 'Lechuga 3', 'Queso 700 g', 'Tomate 6', 'Zapallo 3 kg'])

  // 9
  await edita(p, 'Tarta de zapallo')
  await ingCantidad(p, await indiceDeFila(p, 'Zapallo')).fill('1,5')
  await guardaYVe(p, 'Tarta de zapallo')
  await abreCompras(p)
  await verElegido(p, 'Este mes')
  await verLista(p, ['Cebolla 3', 'Lechuga 3', 'Queso 700 g', 'Tomate 6', 'Zapallo 4,5 kg'])

  // 10
  await abreLaListaDeRecetas(p)
  await abre(p, 'Tarta de zapallo')
  await borra(p, 'Tarta de zapallo')
  await abreCompras(p)
  await tocaRango(p, 'Esta semana')
  await verLista(p, ['Cebolla 3', 'Lechuga 1', 'Queso 100 g', 'Tomate 2'])

  // 11
  await beto.page.reload()
  await abreCompras(beto.page)
  await verLista(beto.page, ['Cebolla 3', 'Lechuga 1', 'Queso 100 g', 'Tomate 2'])

  await cierra(ana, beto)
})

test('Flujo 4: cómo se juntan los ingredientes y en qué orden se ven', async ({ browser }) => {
  const ana = await anaCreaCasa(browser)
  const p = ana.page

  // 1
  await receta(p, 'Tarta', [
    'Limón (2)', 'Azúcar (1 Taza)', 'Lechuga (1)', 'Huevo (1)', 'Morrón (1)', 'Harina (500 g)', 'Leche (500 ml)', 'Cebolla (300 g)',
    'Zapallo (1 kg)', 'Eneldo (atado)', 'ajo', 'Échalote (2)',
  ])

  // 2
  await receta(p, 'Guiso', [
    'limon (1)', 'AZUCAR (2 taza)', 'Lechuga (1)', 'Huevos (2)', 'Pimiento (1)', 'Harina (1 kg)', 'Leche (1 l)', 'Cebolla (1)', 'cebolla (2 kg)',
  ])

  // 3
  await agrega(p, d(15), 'almuerzo', 'Tarta')
  await agrega(p, d(15), 'almuerzo', 'Guiso')

  // 4
  await abreCompras(p)
  await verLista(p, [
    'ajo', 'Azúcar 3 Taza', 'Cebolla 1', 'Cebolla 300 g', 'cebolla 2 kg', 'Échalote 2', 'Eneldo atado', 'Harina 500 g', 'Harina 1 kg', 'Huevo 1',
    'Huevos 2', 'Leche 1 l', 'Leche 500 ml', 'Lechuga 2', 'Limón 3', 'Morrón 1', 'Pimiento 1', 'Zapallo 1 kg',
  ])

  await cierra(ana)
})

test('Flujo 5: cantidades según las personas y cómo se ve cada ítem', async ({ browser }) => {
  const ana = await anaCreaCasa(browser)
  const p = ana.page

  // 1
  await receta(p, 'Pollo al horno', ['Pechuga de pollo (400 g)', 'Sal (a gusto)'], '4')
  await receta(p, 'Ensalada', ['Lechuga (1)', 'Tomate (2)'])

  // 2
  await agrega(p, d(17), 'almuerzo', 'Pollo al horno')
  await personas(p, d(17), 'almuerzo', '3')
  await agrega(p, d(18), 'cena', 'Pollo al horno')

  // 3
  await abreCompras(p)
  await verLista(p, ['Pechuga de pollo 700 g', 'Sal a gusto'])
  await expect(seccion(p)).not.toContainText(/ajust/i)

  // 4
  await agrega(p, d(17), 'almuerzo', 'Ensalada')
  await abreCompras(p)
  await verLista(p, ['Lechuga 1', 'Pechuga de pollo 700 g', 'Sal a gusto', 'Tomate 2'])

  // 5
  await personas(p, d(18), 'cena', '8')
  await abreCompras(p)
  await verLista(p, ['Lechuga 1', 'Pechuga de pollo 1100 g', 'Sal a gusto', 'Tomate 2'])

  // 6
  await receta(p, 'Brotes', ['Rúcula (1)'], '3')
  await agrega(p, d(16), 'cena', 'Brotes')
  await personas(p, d(16), 'cena', '1')
  await abreCompras(p)
  await verLista(p, ['Lechuga 1', 'Pechuga de pollo 1100 g', 'Rúcula 0,33', 'Sal a gusto', 'Tomate 2'])

  // 7
  await agrega(p, d(19), 'almuerzo', 'Brotes')
  await agrega(p, d(19), 'cena', 'Brotes')
  await personas(p, d(19), 'almuerzo', '1')
  await personas(p, d(19), 'cena', '1')
  await abreCompras(p)
  await verLista(p, ['Lechuga 1', 'Pechuga de pollo 1100 g', 'Rúcula 1', 'Sal a gusto', 'Tomate 2'])

  // 8
  await receta(p, 'Aderezo', ['Aceite (1 l)', 'Vinagre (2,01 ml)', 'Pimienta (0,01 g)'], '8')
  await agrega(p, d(16), 'almuerzo', 'Aderezo')
  await personas(p, d(16), 'almuerzo', '4')

  // 9
  await abreCompras(p)
  await verLista(p, [
    'Aceite 0,5 l', 'Lechuga 1', 'Pechuga de pollo 1100 g', 'Pimienta 0,01 g', 'Rúcula 1', 'Sal a gusto', 'Tomate 2', 'Vinagre 1,01 ml',
  ])

  // 10
  await receta(p, 'Tortilla', ['Huevos (3)', 'Perejil (1 atado)', 'Ajo'])
  await receta(p, 'Revuelto', ['Huevos', 'Perejil (atado)', 'Ajo'])
  await agrega(p, d(13), 'cena', 'Tortilla')
  await agrega(p, d(14), 'almuerzo', 'Revuelto')

  // 11
  await abreCompras(p)
  await verLista(p, [
    'Aceite 0,5 l', 'Ajo', 'Huevos 3 y más', 'Lechuga 1', 'Pechuga de pollo 1100 g', 'Perejil 1 atado y más', 'Pimienta 0,01 g', 'Rúcula 1',
    'Sal a gusto', 'Tomate 2', 'Vinagre 1,01 ml',
  ])

  // 12
  await receta(p, 'Flan', ['HUEVOS (4)'])
  await agrega(p, d(13), 'almuerzo', 'Flan')
  await abreCompras(p)
  await expect(seccion(p).locator('.texto-del-item', { hasText: /huevos/i })).toHaveText('HUEVOS 7 y más')

  await cierra(ana)
})

test('Flujo 6: tildar, destildar y para qué rango vale', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await receta(p, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Cebolla (300 g)', 'Huevos (2)', 'Ajo'])
  await receta(p, 'Ensalada', ['Lechuga (1)', 'Huevos', 'Ajo'])

  // 2
  await agrega(p, d(17), 'almuerzo', 'Tarta de zapallo')
  await agrega(p, d(17), 'cena', 'Ensalada')
  await agrega(p, d(22), 'almuerzo', 'Tarta de zapallo')

  // 3
  await abreCompras(p)
  await abreCompras(beto.page)
  for (const q of [p, beto.page]) {
    await verLista(q, ['Ajo', 'Cebolla 300 g', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg'], q === beto.page ? FRIO : undefined)
    await expect(seccion(q).getByRole('checkbox')).toHaveCount(5)
  }
  // La casilla va a la izquierda del texto, en la misma línea.
  const casilla = (await seccion(p).getByRole('checkbox').first().boundingBox())!
  const texto = (await seccion(p).locator('.texto-del-item').first().boundingBox())!
  expect(casilla.x + casilla.width).toBeLessThan(texto.x)
  expect(Math.abs(casilla.y + casilla.height / 2 - (texto.y + texto.height / 2))).toBeLessThan(4)

  // 4
  await tilda(p, 'Zapallo 1 kg')
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Huevos 2 y más', 'Lechuga 1', '✓ Zapallo 1 kg'])
  await sinAvisosEnCompras(p)
  await tilda(p, 'Cebolla 300 g')
  await verLista(p, ['Ajo', 'Huevos 2 y más', 'Lechuga 1', '✓ Cebolla 300 g', '✓ Zapallo 1 kg'])

  // 5
  await destilda(p, 'Zapallo 1 kg')
  await verLista(p, ['Ajo', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg', '✓ Cebolla 300 g'])

  // 6
  await verLista(beto.page, ['Ajo', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg', '✓ Cebolla 300 g'], FRIO)
  await expect(seccion(beto.page)).not.toContainText(/Ana|Beto/)

  // 7
  await p.reload()
  await abreCompras(p)
  await verLista(p, ['Ajo', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg', '✓ Cebolla 300 g'])

  // 8
  await tocaRango(p, 'Este mes')
  await verLista(p, ['Ajo', 'Cebolla 600 g', 'Huevos 4 y más', 'Lechuga 1', 'Zapallo 2 kg'])

  // 9
  await eligeFechas(p, d(17), d(17))
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg'])

  // 10
  await eligeFechas(p, d(13), d(19))
  await verLista(p, ['Ajo', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg', '✓ Cebolla 300 g'])

  // 11
  await tocaRango(p, 'Semana que viene')
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Huevos 2', 'Zapallo 1 kg'])
  // La clase «tildado» aparece antes de que el tilde se guarde: se espera la respuesta de `tildar_item` (armada antes del click) para no recargar en el medio.
  const guardado = p.waitForResponse((r) => r.url().includes('/rpc/tildar_item') && r.request().method() === 'POST')
  await tilda(p, 'Zapallo 1 kg')
  await guardado
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Huevos 2', '✓ Zapallo 1 kg'])

  // 12
  await cambiaYRecarga(ana, DIA19)
  await abreCompras(p)
  await verFechas(p, 'Del 13 al 19 de diciembre')
  await verLista(p, ['Ajo', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg', '✓ Cebolla 300 g'])

  // 13
  await cambiaYRecarga(ana, DIA20)
  await abreCompras(p)
  await verFechas(p, 'Del 20 al 26 de diciembre')
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Huevos 2', '✓ Zapallo 1 kg'])

  // 14
  await eligeFechas(p, d(13), d(19))
  await verLista(p, ['Ajo', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg', '✓ Cebolla 300 g'])

  await cierra(ana, beto)
})

test('Flujo 7: un ítem se destilda cuando cambia lo que se ve', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page
  const b = beto.page

  // 1
  await receta(p, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Cebolla (300 g)', 'Huevos (2)', 'Ajo'])
  await receta(p, 'Ensalada', ['Lechuga (1)', 'Huevos', 'Ajo'])
  await receta(p, 'Tortilla', ['Huevos (3)', 'Papa (1 kg)'])
  await receta(p, 'Pan de ajo', ['Pan (1)', 'Ajo (1)'])

  // 2
  await agrega(p, d(17), 'almuerzo', 'Tarta de zapallo')
  await agrega(p, d(17), 'cena', 'Ensalada')

  // 3
  await abreCompras(p)
  await tilda(p, 'Ajo')
  await tilda(p, 'Cebolla 300 g')
  await tilda(p, 'Huevos 2 y más')
  await verLista(p, ['Lechuga 1', 'Zapallo 1 kg', '✓ Ajo', '✓ Cebolla 300 g', '✓ Huevos 2 y más'])

  // 4
  await b.reload()
  await verMes(b, 'Diciembre 2026')
  await agrega(b, d(19), 'almuerzo', 'Tortilla')
  await verLista(p, ['Huevos 5 y más', 'Lechuga 1', 'Papa 1 kg', 'Zapallo 1 kg', '✓ Ajo', '✓ Cebolla 300 g'], FRIO)
  await sinAvisosEnCompras(p)

  // 5
  await quita(b, d(19), 'almuerzo', 'Tortilla')
  await verLista(p, ['Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg', '✓ Ajo', '✓ Cebolla 300 g'])

  // 6
  await tilda(p, 'Lechuga 1')
  await agrega(p, d(18), 'almuerzo', 'Ensalada')
  await abreCompras(p)
  await verElegido(p, 'Esta semana')
  await verLista(p, ['Huevos 2 y más', 'Lechuga 2', 'Zapallo 1 kg', '✓ Ajo', '✓ Cebolla 300 g'])

  // 7
  await quita(p, d(18), 'almuerzo', 'Ensalada')
  await abreCompras(p)
  await verLista(p, ['Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg', '✓ Ajo', '✓ Cebolla 300 g'])

  // 8
  await tilda(p, 'Zapallo 1 kg')
  await edita(b, 'Tarta de zapallo')
  await campoPorciones(b).fill('2')
  await guardaYVe(b, 'Tarta de zapallo')
  await dejaPasar(p)
  await verLista(p, ['Huevos 2 y más', 'Lechuga 1', '✓ Ajo', '✓ Cebolla 300 g', '✓ Zapallo 1 kg'])

  // 9
  await personas(b, d(17), 'almuerzo', '4')
  await verLista(p, ['Cebolla 600 g', 'Huevos 4 y más', 'Lechuga 1', 'Zapallo 2 kg', '✓ Ajo'])

  // 10
  await personas(b, d(17), 'almuerzo', '2')
  await verLista(p, ['Cebolla 300 g', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg', '✓ Ajo'])

  // 11
  await tilda(p, 'Cebolla 300 g')
  await tilda(p, 'Zapallo 1 kg')
  await edita(b, 'Tarta de zapallo')
  await ingCantidad(b, await indiceDeFila(b, 'Zapallo')).fill('1,001')
  await ingNombre(b, await indiceDeFila(b, 'Cebolla')).fill('cebolla')
  await guardaYVe(b, 'Tarta de zapallo')
  await verLista(p, ['Huevos 2 y más', 'Lechuga 1', '✓ Ajo', '✓ cebolla 300 g', '✓ Zapallo 1 kg'])

  // 12
  await tilda(p, 'Huevos 2 y más')
  await edita(b, 'Ensalada')
  await quitaFila(b, 'Huevos')
  await guardaYVe(b, 'Ensalada')
  await verLista(p, ['Huevos 2', 'Lechuga 1', '✓ Ajo', '✓ cebolla 300 g', '✓ Zapallo 1 kg'])

  // 13
  await agrega(b, d(18), 'cena', 'Pan de ajo')
  await verLista(p, ['Ajo 1 y más', 'Huevos 2', 'Lechuga 1', 'Pan 1', '✓ cebolla 300 g', '✓ Zapallo 1 kg'])

  // 14
  await sinAvisosEnCompras(p)

  await cierra(ana, beto)
})

test('Flujo 8: un ítem que desaparece y vuelve', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page
  const b = beto.page

  // 1
  await receta(p, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Cebolla (300 g)', 'Huevos (2)', 'Ajo'])
  await receta(p, 'Ensalada', ['Lechuga (1)', 'Huevos', 'Ajo'])
  await receta(p, 'Ensalada grande', ['Lechuga (2)'])

  // 2
  await agrega(p, d(17), 'almuerzo', 'Tarta de zapallo')
  await agrega(p, d(17), 'cena', 'Ensalada')

  // 3
  await abreCompras(p)
  await tilda(p, 'Lechuga 1')
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Huevos 2 y más', 'Zapallo 1 kg', '✓ Lechuga 1'])

  // 4
  await b.reload()
  await verMes(b, 'Diciembre 2026')
  await quita(b, d(17), 'cena', 'Ensalada')
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Huevos 2', 'Zapallo 1 kg'], FRIO)

  // 5
  await agrega(b, d(18), 'cena', 'Ensalada')
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Huevos 2 y más', 'Zapallo 1 kg', '✓ Lechuga 1'])

  // 6
  await quita(b, d(18), 'cena', 'Ensalada')
  await agrega(b, d(18), 'cena', 'Ensalada grande')
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Huevos 2', 'Lechuga 2', 'Zapallo 1 kg'])

  // 7
  await quita(b, d(18), 'cena', 'Ensalada grande')
  await agrega(b, d(18), 'cena', 'Ensalada')
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg'])

  await cierra(ana, beto)
})

test('Flujo 9: los cambios de otro miembro', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page
  const b = beto.page

  // 1
  await receta(p, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Cebolla (300 g)', 'Huevos (2)', 'Ajo'])
  await receta(p, 'Ensalada', ['Lechuga (1)', 'Huevos', 'Ajo'])
  await receta(p, 'Tortilla', ['Huevos (3)', 'Papa (1 kg)'], '2')

  // 2
  await agrega(p, d(17), 'almuerzo', 'Tarta de zapallo')
  await agrega(p, d(17), 'cena', 'Ensalada')
  await abreCompras(p)

  // 3
  await b.reload()
  await verMes(b, 'Diciembre 2026')
  await abreCompras(b)
  await tilda(b, 'Cebolla 300 g')
  await verLista(p, ['Ajo', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg', '✓ Cebolla 300 g'], FRIO)
  await destilda(b, 'Cebolla 300 g')
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg'])

  // 4
  await agrega(b, d(18), 'almuerzo', 'Tortilla')
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Huevos 5 y más', 'Lechuga 1', 'Papa 1 kg', 'Zapallo 1 kg'])

  // 5
  await personas(b, d(18), 'almuerzo', '4')
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Huevos 8 y más', 'Lechuga 1', 'Papa 2 kg', 'Zapallo 1 kg'])

  // 6
  await quita(b, d(17), 'almuerzo', 'Tarta de zapallo')
  await verLista(p, ['Ajo', 'Huevos 6 y más', 'Lechuga 1', 'Papa 2 kg'])

  // 7
  await edita(b, 'Ensalada')
  const i = await indiceDeFila(b, 'Lechuga')
  await ingNombre(b, i).fill('Rúcula')
  await ingUnidad(b, i).fill('atado')
  await guardaYVe(b, 'Ensalada')
  await verLista(p, ['Ajo', 'Huevos 6 y más', 'Papa 2 kg', 'Rúcula 1 atado'])

  // 8
  await abreLaListaDeRecetas(b)
  await abre(b, 'Tortilla')
  await borra(b, 'Tortilla')
  await verLista(p, ['Ajo', 'Huevos', 'Rúcula 1 atado'])

  // 9
  await expect(seccion(p)).not.toContainText(/Ana|Beto/)
  await sinAvisosEnCompras(p)

  await cierra(ana, beto)
})

test('Flujo 10: quien no es del grupo, salir y borrar el grupo', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page
  const caro = await celularConReloj(browser)
  const dani = await celularConReloj(browser)

  // 1
  await receta(p, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Cebolla (300 g)'])
  await agrega(p, d(17), 'almuerzo', 'Tarta de zapallo')
  await abreCompras(p)
  await tilda(p, 'Cebolla 300 g')

  // 2
  await abreYEntra(caro.page, 'Caro')
  await creaGrupo(caro.page, 'Oficina')
  await caro.page.reload()
  await verMes(caro.page, 'Diciembre 2026')
  await abreCompras(caro.page)
  await verNada(caro.page)

  // 3
  await abreYEntra(dani.page, 'Dani')
  await verSinGrupo(dani.page)
  await expect(barraDePestanas(dani.page)).toHaveCount(0)
  await expect(dani.page.getByRole('button', { name: 'Compras' })).toHaveCount(0)

  // 4
  await delGrupo(p, 'Casa').click()
  await p.getByRole('button', { name: 'Salir del grupo' }).click()
  await confirma(p)
  await verSinGrupo(p)
  await expect(p.getByRole('button', { name: 'Compras' })).toHaveCount(0)

  // 5
  await beto.page.reload()
  await abreCompras(beto.page)
  await verLista(beto.page, ['Zapallo 1 kg', '✓ Cebolla 300 g'])

  // 6
  await delGrupo(beto.page, 'Casa').click()
  await beto.page.getByRole('button', { name: 'Salir del grupo' }).click()
  await expect(confirmacion(beto.page)).toContainText(aviso_borrado('Casa', 'salís'))
  await confirma(beto.page)
  await verSinGrupo(beto.page)

  // 7
  await creaGrupo(beto.page, 'Casa')
  await beto.page.reload()
  await verMes(beto.page, 'Diciembre 2026')
  await abreCompras(beto.page)
  await verNada(beto.page)
  await receta(beto.page, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Cebolla (300 g)'])
  await agrega(beto.page, d(17), 'almuerzo', 'Tarta de zapallo')
  await abreCompras(beto.page)
  await verLista(beto.page, ['Cebolla 300 g', 'Zapallo 1 kg'])

  await cierra(ana, beto, caro, dani)
})

test('Flujo 11: si el tilde es rechazado, no cambia nada', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await receta(p, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Cebolla (300 g)', 'Ajo'])
  await agrega(p, d(17), 'almuerzo', 'Tarta de zapallo')
  await abreCompras(p)
  await tilda(p, 'Ajo')
  await verLista(p, ['Cebolla 300 g', 'Zapallo 1 kg', '✓ Ajo'])

  // 2
  await rechazoDeTildes(ana)
  await seccion(p).locator('li', { hasText: 'Cebolla 300 g' }).getByRole('checkbox').click()
  await expect(p.getByRole('alert')).toHaveText(ACCION_FALLIDA)
  await verLista(p, ['Cebolla 300 g', 'Zapallo 1 kg', '✓ Ajo'])

  // 3
  await seccion(p).locator('li', { hasText: 'Ajo' }).getByRole('checkbox').click()
  await expect(p.getByRole('alert')).toHaveText(ACCION_FALLIDA)
  await verLista(p, ['Cebolla 300 g', 'Zapallo 1 kg', '✓ Ajo'])

  // 4
  await terminaElRechazo(ana)
  await p.reload()
  await abreCompras(p)
  await verLista(p, ['Cebolla 300 g', 'Zapallo 1 kg', '✓ Ajo'])
  await beto.page.reload()
  await abreCompras(beto.page)
  await verLista(beto.page, ['Cebolla 300 g', 'Zapallo 1 kg', '✓ Ajo'])

  await cierra(ana, beto)
})
