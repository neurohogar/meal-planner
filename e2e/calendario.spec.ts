import { expect, test, type Page } from '@playwright/test'
import { barraDePestanas, abreElLink, abreYEntra, ACCION_FALLIDA, aviso_borrado, celular, confirma, confirmacion, copiaElLink, creaGrupo, entra, limpiarLaBase, verGrupo, verMiembros, verSinGrupo } from './ayuda'
import {
  ANCHA, ANGOSTA, BUSCADOR_SIN_RECETAS, D17, FRIO, SIN_RECETAS, abreElDia, abreLaListaDeRecetas, agregaEnElDia, agregaEnLaComida, agregaRecetaYVuelveAlCalendario,
  agregaRecetas, anaYBetoEnCasa, botonDelDia, buscadorDe, cambiaElReloj, celularConReloj, cierra, comida, crearDe, cruzDe, detalle, dia,
  esAncha, estaEntero, flecha, mensajeDe, personasDe, recetasDe, resultadosDe, sinAvisos, tituloDelDia, tituloDelMes, volverAtras, tocaAfuera, tocaFlecha, tocaPestana,
  verComida, verDiaEnElMes, verMarcado, verMes, verPersonas, verResultados, vuelveAlMes,
} from './calendario-ayuda'
import {
  RECETAS_SIN_NINGUNA, DESCARTAR, ERROR_PORCIONES, RECETA_BORRADA, buscador, campoNombre, campoNota, campoPorciones, cancelarForm, encabezado, guardar, listaDeRecetas,
  noHayCon, preguntaBorrar, verLaLista, yaHay, abre, tocaEditar, guardaYVe,
} from './recetas-ayuda'

import { conConexion, corteSinAviso, sinConexion, verApagado, verPrendido, vuelveLaSenal } from './sin-conexion-ayuda'

test.beforeEach(limpiarLaBase)
test.setTimeout(300_000)

const ALFABETICO = ['Ensalada de frutas', 'Limonada', 'Pollo al limón', 'Tarta de zapallo']
const barra = (p: Page) => p.getByRole('navigation', { name: 'Pestañas' })
const delGrupo = (p: Page, nombre: string) => p.locator('header.encabezado').getByRole('button', { name: nombre, exact: true })

test('Flujo 1: al abrir la app se ve la pestaña Calendario', async ({ browser }) => {
  const ana = await celularConReloj(browser)
  const beto = await celularConReloj(browser)

  // 1
  await abreYEntra(ana.page, 'Ana')
  await creaGrupo(ana.page, 'Casa')
  await expect(flecha(ana.page, '◀')).toHaveCount(0)

  // 2
  await ana.page.reload()
  await verMes(ana.page, 'Diciembre 2026')
  await verMarcado(ana.page, 17)

  // 3
  await expect(barra(ana.page).getByRole('button')).toHaveText(['Calendario', 'Recetas', 'Compras'])
  await expect(barra(ana.page).getByRole('button', { name: 'Calendario' })).toHaveAttribute('aria-current', 'page')
  await expect(barra(ana.page).getByRole('button', { name: 'Recetas' })).not.toHaveAttribute('aria-current', 'page')
  const caja = (await barra(ana.page).boundingBox())!
  expect(caja.y + caja.height).toBeGreaterThanOrEqual(ANGOSTA.height - 2)
  expect(caja.y).toBeGreaterThan(ANGOSTA.height / 2)

  // 4
  await tocaPestana(ana.page, 'Recetas')
  await expect(buscador(ana.page)).toBeVisible()
  await expect(ana.page.getByText(RECETAS_SIN_NINGUNA, { exact: true })).toBeVisible()
  await tocaPestana(ana.page, 'Calendario')
  await verMes(ana.page, 'Diciembre 2026')

  // 5
  await delGrupo(ana.page, 'Casa').click()
  await verGrupo(ana.page, 'Casa')
  await verMiembros(ana.page, ['Ana'])
  await expect(ana.page.getByTestId('link')).toBeVisible()

  // 6
  const link = await copiaElLink(ana.page)
  await abreYEntra(beto.page, 'Beto')
  await abreElLink(beto.page, link)
  await verGrupo(beto.page, 'Casa')
  await expect(flecha(beto.page, '◀')).toHaveCount(0)
  await beto.page.reload()
  await verMes(beto.page, 'Diciembre 2026')

  // 7
  await abreElLink(beto.page, link)
  await verMes(beto.page, 'Diciembre 2026')
  await sinAvisos(beto.page)

  // 8
  const otra = await ana.contexto.newPage()
  await ana.page.close()
  await otra.goto('/')
  await verMes(otra, 'Diciembre 2026')

  // 9
  await delGrupo(otra, 'Casa').click()
  await otra.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(otra.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  await entra(otra, 'Ana')
  await expect(tituloDelMes(otra)).toHaveText('Diciembre 2026', { timeout: 45_000 }) // el primer inicio de sesión tras el arranque en frío tarda

  // 10
  await otra.setViewportSize(ANCHA)
  const arriba = otra.locator('header.encabezado').getByRole('navigation', { name: 'Pestañas' })
  await expect(arriba.getByRole('button')).toHaveText(['Calendario', 'Recetas', 'Compras'])
  const cajaArriba = (await arriba.boundingBox())!
  expect(cajaArriba.y).toBeLessThan(120)
  await expect(otra.locator('nav[aria-label="Pestañas"]')).toHaveCount(1)

  await cierra(ana, beto)
})

test('Flujo 2: el mes y sus flechas', async ({ browser }) => {
  const ana = await celularConReloj(browser)
  const p = ana.page

  // 1
  await abreYEntra(p, 'Ana')
  await creaGrupo(p, 'Casa')
  await p.reload()
  await verMes(p, 'Diciembre 2026')
  await verMarcado(p, 17)

  // 2
  await expect(flecha(p, '◀')).toBeVisible()
  await expect(flecha(p, '▶')).toBeVisible()
  await expect(p.getByRole('button', { name: /hoy/i })).toHaveCount(0)
  await expect(p.getByRole('link', { name: /hoy/i })).toHaveCount(0)

  // 3
  await tocaFlecha(p, '▶')
  await verMes(p, 'Enero 2027')
  await verMarcado(p, null)
  await tocaFlecha(p, '▶')
  await verMes(p, 'Febrero 2027')

  // 4
  await tocaPestana(p, 'Recetas')
  await tocaPestana(p, 'Calendario')
  await verMes(p, 'Febrero 2027')
  await delGrupo(p, 'Casa').click()
  await verGrupo(p, 'Casa')
  await tocaPestana(p, 'Calendario')
  await verMes(p, 'Febrero 2027')

  // 5
  await tocaFlecha(p, '◀', 3)
  await verMes(p, 'Noviembre 2026')
  await tocaFlecha(p, '▶')
  await verMes(p, 'Diciembre 2026')
  await verMarcado(p, 17)

  // 6
  await tocaFlecha(p, '◀', 12)
  await verMes(p, 'Diciembre 2025')
  for (const titulo of ['Enero 2026', 'Febrero 2026', 'Marzo 2026', 'Abril 2026', 'Mayo 2026', 'Junio 2026', 'Julio 2026', 'Agosto 2026', 'Septiembre 2026', 'Octubre 2026', 'Noviembre 2026', 'Diciembre 2026']) {
    await tocaFlecha(p, '▶')
    await verMes(p, titulo)
  }

  // 7
  await tocaFlecha(p, '▶', 120)
  await verMes(p, 'Diciembre 2036')
  await tocaFlecha(p, '◀', 240)
  await verMes(p, 'Diciembre 2016')

  // 8
  await p.reload()
  await verMes(p, 'Diciembre 2026')
  await verMarcado(p, 17)

  // 9
  await cambiaElReloj(ana, '2027-01-01T12:00:00-03:00')
  await p.reload()
  await verMes(p, 'Enero 2027')
  await verMarcado(p, 1)

  // 10
  await cambiaElReloj(ana, '2026-11-30T12:00:00-03:00')
  await p.reload()
  await verMes(p, 'Noviembre 2026')
  await verMarcado(p, 30)

  await cierra(ana)
})

test('Flujo 3: la lista de días en pantalla angosta', async ({ browser }) => {
  const ana = await celularConReloj(browser)
  const p = ana.page
  const nombres = p.locator('.lista-de-dias .nombre-del-dia')
  const nombreDe = (texto: string) => p.locator('.lista-de-dias .nombre-del-dia', { hasText: new RegExp(`^${texto}$`) })

  // 1
  await abreYEntra(p, 'Ana')
  await creaGrupo(p, 'Casa')
  await p.reload()
  await verMes(p, 'Diciembre 2026')
  await expect(p.locator('.lista-de-dias')).toBeVisible()
  await expect(p.locator('.grilla')).toHaveCount(0)
  await expect(p.locator('.lista-de-dias li')).toHaveCount(31)

  // 2
  await verMarcado(p, 17)
  expect(await estaEntero(p, 17)).toBe(true)
  expect(await estaEntero(p, 16)).toBe(false)

  // 3
  await p.mouse.wheel(0, -150)
  await expect.poll(() => estaEntero(p, 16)).toBe(true)
  await expect.poll(() => estaEntero(p, 15)).toBe(true)
  for (let i = 0; i < 12; i++) await p.mouse.wheel(0, -1500)
  await expect(nombreDe('Martes 1')).toBeInViewport()
  await expect(nombres.first()).toHaveText('Martes 1')

  // 4
  for (let i = 0; i < 20; i++) await p.mouse.wheel(0, 1500)
  await expect(nombreDe('Jueves 31')).toBeInViewport()
  await expect(nombres.last()).toHaveText('Jueves 31')
  await expect(nombres).toHaveCount(31)
  await expect(nombres).toHaveText(Array.from({ length: 31 }, (_, i) => `${['Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo', 'Lunes'][i % 7]} ${i + 1}`))

  // 5
  await tocaFlecha(p, '◀', 10)
  await verMes(p, 'Febrero 2026')
  await expect(nombres).toHaveCount(28)
  await expect(nombres.first()).toHaveText('Domingo 1')
  await expect(nombres.last()).toHaveText('Sábado 28')
  await verMarcado(p, null)

  // 6
  await cambiaElReloj(ana, '2026-08-30T12:00:00-03:00')
  await p.reload()
  await verMes(p, 'Agosto 2026')
  await verMarcado(p, 30)
  expect(await estaEntero(p, 30)).toBe(true)
  await expect(nombres.first()).toHaveText('Sábado 1')
  await expect(nombres.last()).toHaveText('Lunes 31')
  await expect(nombres).toHaveCount(31)

  await cierra(ana)
})

test('Flujo 4: la grilla en pantalla ancha', async ({ browser }) => {
  const ana = await celularConReloj(browser)
  const p = ana.page
  /** Cada semana, con '' en los lugares vacíos. */
  const semanas = () =>
    p.locator('.grilla .semana').evaluateAll((filas) =>
      filas.slice(1).map((fila) => Array.from(fila.querySelectorAll('.celda')).map((c) => c.querySelector('.numero')?.textContent?.trim() ?? '')),
    )

  // 1
  await abreYEntra(p, 'Ana')
  await creaGrupo(p, 'Casa')
  await p.setViewportSize(ANCHA)
  await p.reload()
  await verMes(p, 'Diciembre 2026')
  await expect(p.locator('.grilla')).toBeVisible()
  await expect(p.locator('.lista-de-dias')).toHaveCount(0)
  await expect(p.getByRole('columnheader')).toHaveCount(7)

  // 2
  await expect(p.getByRole('columnheader')).toHaveText(['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'])
  const diciembre = await semanas()
  expect(diciembre[0]).toEqual(['', '', '1', '2', '3', '4', '5'])

  // 3
  expect(diciembre).toHaveLength(5)
  expect(diciembre[4]).toEqual(['27', '28', '29', '30', '31', '', ''])
  expect(diciembre.flat().filter((n) => n !== '')).toHaveLength(31)
  await verMarcado(p, 17)

  // 4
  await tocaFlecha(p, '◀', 10)
  await verMes(p, 'Febrero 2026')
  const febrero = await semanas()
  expect(febrero).toHaveLength(4)
  expect(febrero[0][0]).toBe('1')
  expect(febrero[3][6]).toBe('28')
  expect(febrero.flat()).not.toContain('')

  // 5
  await tocaFlecha(p, '▶', 6)
  await verMes(p, 'Agosto 2026')
  const agosto = await semanas()
  expect(agosto).toHaveLength(6)
  expect(agosto[0]).toEqual(['', '', '', '', '', '', '1'])
  expect(agosto[5]).toEqual(['30', '31', '', '', '', '', ''])

  await cierra(ana)
})

test('Flujo 5: el detalle del día y agregar recetas', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await agregaRecetas(p, ['Tarta de zapallo', 'Ensalada de frutas', 'Limonada', 'Pollo al limón'])

  // 2
  await abreElDia(p, D17)
  await expect(detalle(p).getByRole('heading', { level: 3 })).toHaveText(['Almuerzo', 'Cena'])
  for (const c of ['almuerzo', 'cena'] as const) {
    await verComida(p, c, [])
    await expect(buscadorDe(p, c)).toBeVisible()
    await verPersonas(p, c, '')
  }
  await expect(detalle(p).getByRole('button', { name: /anterior|siguiente|◀|▶/i })).toHaveCount(0)

  // 3
  const buscaAlmuerzo = buscadorDe(p, 'almuerzo')
  await buscaAlmuerzo.click()
  await buscaAlmuerzo.pressSequentially('t')
  await verResultados(p, 'almuerzo', ['Ensalada de frutas', 'Tarta de zapallo'])
  await buscaAlmuerzo.pressSequentially('a')
  await verResultados(p, 'almuerzo', ['Ensalada de frutas', 'Tarta de zapallo'])
  await buscaAlmuerzo.pressSequentially('r')
  await verResultados(p, 'almuerzo', ['Tarta de zapallo'])
  await buscaAlmuerzo.pressSequentially('t')
  await verResultados(p, 'almuerzo', ['Tarta de zapallo'])
  await buscaAlmuerzo.pressSequentially('a')
  await verResultados(p, 'almuerzo', ['Tarta de zapallo'])

  // 4
  await resultadosDe(p, 'almuerzo').getByText('Tarta de zapallo').click()
  await verComida(p, 'almuerzo', ['Tarta de zapallo'])
  await expect(resultadosDe(p, 'almuerzo')).toHaveCount(0)

  // 5
  await buscaAlmuerzo.click()
  await verResultados(p, 'almuerzo', ['Ensalada de frutas', 'Limonada', 'Pollo al limón'])

  // 6
  await resultadosDe(p, 'almuerzo').getByText('Ensalada de frutas').click()
  await verComida(p, 'almuerzo', ['Tarta de zapallo', 'Ensalada de frutas'])

  // 7
  await buscadorDe(p, 'cena').click()
  await verResultados(p, 'cena', ALFABETICO)
  await resultadosDe(p, 'cena').getByText('Tarta de zapallo').click()
  await verComida(p, 'cena', ['Tarta de zapallo'])

  // 8
  await vuelveAlMes(p, 'Diciembre 2026')
  await verDiaEnElMes(p, 17, { almuerzo: ['Tarta de zapallo', 'Ensalada de frutas'], cena: ['Tarta de zapallo'] })
  for (const d of [1, 5, 16, 18, 31]) await verDiaEnElMes(p, d, {})

  // 9
  await abreElDia(p, dia(2027, 1, 5))
  await expect(detalle(p).getByRole('heading', { name: 'Martes 5 de enero', level: 2 })).toBeVisible()
  await agregaEnLaComida(p, 'cena', 'Limonada')
  await vuelveAlMes(p, 'Enero 2027')
  await verDiaEnElMes(p, 5, { cena: ['Limonada'] })

  // 10
  await abreElDia(p, dia(2026, 11, 3))
  await expect(detalle(p).getByRole('heading', { name: 'Martes 3 de noviembre', level: 2 })).toBeVisible()
  await agregaEnLaComida(p, 'almuerzo', 'Pollo al limón')
  await verComida(p, 'almuerzo', ['Pollo al limón'])

  // 11
  await vuelveAlMes(p, 'Noviembre 2026')
  await tocaFlecha(p, '▶')
  await verMes(p, 'Diciembre 2026')
  await p.setViewportSize(ANCHA)
  await expect(p.locator('.grilla')).toBeVisible()
  await verDiaEnElMes(p, 17, { almuerzo: ['Tarta de zapallo', 'Ensalada de frutas'], cena: ['Tarta de zapallo'] })

  // 12
  await verDiaEnElMes(beto.page, 17, { almuerzo: ['Tarta de zapallo', 'Ensalada de frutas'], cena: ['Tarta de zapallo'] }, FRIO)
  for (const c of [ana, beto]) await expect(c.page.locator('main').getByText(/Ana|Beto/)).toHaveCount(0)

  await cierra(ana, beto)
})

test('Flujo 6: el buscador de una comida', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await agregaRecetaYVuelveAlCalendario(p, 'Limonada', {
    filas: [{ nombre: 'Limón', cantidad: '4' }, { nombre: 'Azúcar', cantidad: '1', unidad: 'taza' }],
  })
  await agregaRecetaYVuelveAlCalendario(p, 'Tarta de zapallo', { filas: [{ nombre: 'Queso', cantidad: '200', unidad: 'gramos' }], nota: 'Con masa casera' })
  await agregaRecetaYVuelveAlCalendario(p, 'Ensalada de frutas', { filas: [{ nombre: 'Banana', cantidad: '2' }] })
  await agregaRecetaYVuelveAlCalendario(p, 'Pollo al limón')

  // 2
  await abreElDia(p, D17)
  const tabla: Array<[string, string[]]> = [
    ['limon', ['Limonada', 'Pollo al limón']],
    ['LIMÓN', ['Limonada', 'Pollo al limón']],
    ['queso', ['Tarta de zapallo']],
    ['casera', ['Tarta de zapallo']],
    ['nana', ['Ensalada de frutas']],
    ['ada', ['Ensalada de frutas', 'Limonada']],
  ]
  for (const [texto, resultados] of tabla) {
    await buscadorDe(p, 'cena').fill(texto)
    await verResultados(p, 'cena', resultados)
  }

  // 3
  await buscadorDe(p, 'cena').fill('taza')
  await expect(resultadosDe(p, 'cena')).toHaveCount(0)
  await expect(mensajeDe(p, 'cena')).toHaveText(noHayCon('taza'))
  await buscadorDe(p, 'cena').fill('pescado')
  await expect(mensajeDe(p, 'cena')).toHaveText(noHayCon('pescado'))

  // 4
  await buscadorDe(p, 'cena').fill('')
  await verResultados(p, 'cena', ALFABETICO)

  // 5
  const caro = await celularConReloj(browser)
  await abreYEntra(caro.page, 'Caro')
  await creaGrupo(caro.page, 'Oficina')
  await caro.page.reload()
  await verMes(caro.page, 'Diciembre 2026')
  await abreElDia(caro.page, D17)
  await buscadorDe(caro.page, 'almuerzo').click()
  await expect(mensajeDe(caro.page, 'almuerzo')).toHaveText(BUSCADOR_SIN_RECETAS)
  await expect(resultadosDe(caro.page, 'almuerzo')).toHaveCount(0)

  await cierra(ana, beto, caro)
})

test('Flujo 7: crear una receta desde el buscador', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page
  const dia17 = tituloDelDia(D17)

  // 1
  await agregaRecetas(p, ['Tarta de zapallo', 'Ensalada'])
  await agregaEnElDia(p, D17, 'almuerzo', 'Tarta de zapallo')

  // 2
  const busca = buscadorDe(p, 'almuerzo')
  await busca.fill('Milanesas')
  await expect(mensajeDe(p, 'almuerzo')).toHaveText(noHayCon('Milanesas'))
  await expect(crearDe(p, 'almuerzo')).toHaveText('Crear «Milanesas»')

  // 3
  await busca.fill('Tarta')
  await expect(mensajeDe(p, 'almuerzo')).toHaveText(noHayCon('Tarta'))
  await expect(crearDe(p, 'almuerzo')).toHaveText('Crear «Tarta»')

  // 4
  await busca.fill('tarta de zapállo')
  await expect(mensajeDe(p, 'almuerzo')).toHaveText(noHayCon('tarta de zapállo'))
  await expect(crearDe(p, 'almuerzo')).toHaveCount(0)

  // 5
  await busca.fill('ensa')
  await verResultados(p, 'almuerzo', ['Ensalada'])
  await expect(crearDe(p, 'almuerzo')).toHaveCount(0)

  // 6
  await busca.fill('Milanesas')
  await crearDe(p, 'almuerzo').click()
  await expect(encabezado(p, 'Agregar receta')).toBeVisible()
  await expect(campoNombre(p)).toHaveValue('Milanesas')
  await cancelarForm(p).click()
  await expect(p.getByRole('alertdialog')).toHaveCount(0)
  await expect(detalle(p).getByRole('heading', { name: dia17, level: 2 })).toBeVisible()
  await verComida(p, 'almuerzo', ['Tarta de zapallo'])

  // 7
  await busca.fill('Milanesas')
  await crearDe(p, 'almuerzo').click()
  await campoNota(p).fill('Con puré')
  await cancelarForm(p).click()
  await expect(p.getByRole('alertdialog')).toContainText(DESCARTAR)
  await confirma(p)
  await expect(detalle(p).getByRole('heading', { name: dia17, level: 2 })).toBeVisible()
  await verComida(p, 'almuerzo', ['Tarta de zapallo'])

  // 8
  await busca.fill('Milanesas')
  await crearDe(p, 'almuerzo').click()
  await campoPorciones(p).fill('60')
  await guardar(p).click()
  await expect(p.getByText(ERROR_PORCIONES)).toBeVisible()
  await expect(encabezado(p, 'Agregar receta')).toBeVisible()
  await campoPorciones(p).fill('')
  await campoNombre(p).fill('ensalada')
  await guardar(p).click()
  await expect(p.getByText(yaHay('Ensalada'))).toBeVisible()
  await expect(encabezado(p, 'Agregar receta')).toBeVisible()

  // 9
  await campoNombre(p).fill('Milanesas de carne')
  await guardar(p).click()
  await expect(detalle(p).getByRole('heading', { name: dia17, level: 2 })).toBeVisible()
  await verComida(p, 'almuerzo', ['Tarta de zapallo', 'Milanesas de carne'])

  // 10
  await buscadorDe(p, 'cena').fill('  Ñoquis  ')
  await expect(crearDe(p, 'cena')).toHaveText('Crear «  Ñoquis  »')
  await crearDe(p, 'cena').click()
  await expect(campoNombre(p)).toHaveValue('  Ñoquis  ')
  await guardar(p).click()
  await verComida(p, 'cena', ['Ñoquis'])

  // 11
  await abreLaListaDeRecetas(p)
  await verLaLista(p, ['Ensalada', 'Milanesas de carne', 'Ñoquis', 'Tarta de zapallo'])
  await expect(listaDeRecetas(p).getByRole('button', { name: 'Milanesas', exact: true })).toHaveCount(0)

  // 12
  const caro = await celularConReloj(browser)
  await abreYEntra(caro.page, 'Caro')
  await creaGrupo(caro.page, 'Oficina')
  await caro.page.reload()
  await verMes(caro.page, 'Diciembre 2026')
  await abreElDia(caro.page, D17)
  await buscadorDe(caro.page, 'almuerzo').fill('Milanesas')
  await expect(mensajeDe(caro.page, 'almuerzo')).toHaveText(SIN_RECETAS)
  await expect(crearDe(caro.page, 'almuerzo')).toHaveText('Crear «Milanesas»')
  await crearDe(caro.page, 'almuerzo').click()
  await guardar(caro.page).click()
  await verComida(caro.page, 'almuerzo', ['Milanesas'])

  await cierra(ana, beto, caro)
})

test('Flujo 8: quitar con la cruz', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await agregaRecetas(p, ['Tarta de zapallo', 'Ensalada'])
  await agregaEnElDia(p, D17, 'almuerzo', 'Tarta de zapallo')
  await agregaEnLaComida(p, 'almuerzo', 'Ensalada')
  await agregaEnLaComida(p, 'cena', 'Tarta de zapallo')
  await agregaEnElDia(p, dia(2026, 12, 20), 'almuerzo', 'Tarta de zapallo')

  // 2
  await abreElDia(p, D17)
  await cruzDe(p, 'almuerzo', 'Tarta de zapallo').click()
  await verComida(p, 'almuerzo', ['Ensalada'])
  await verComida(p, 'cena', ['Tarta de zapallo'])
  await expect(p.getByRole('alertdialog')).toHaveCount(0)

  // 3
  await vuelveAlMes(p, 'Diciembre 2026')
  await verDiaEnElMes(p, 20, { almuerzo: ['Tarta de zapallo'] })
  await abreLaListaDeRecetas(p)
  await verLaLista(p, ['Ensalada', 'Tarta de zapallo'])

  // 4
  await abreElDia(p, dia(2026, 11, 3))
  await agregaEnLaComida(p, 'cena', 'Ensalada')
  await cruzDe(p, 'cena', 'Ensalada').click()
  await verComida(p, 'cena', [])
  await expect(p.getByRole('alertdialog')).toHaveCount(0)

  await cierra(ana, beto)
})

test('Flujo 9: abrir una receta desde el día', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page
  const dia17 = tituloDelDia(D17)

  // 1
  await agregaRecetas(p, ['Tarta de zapallo', 'Ensalada'])
  await agregaEnElDia(p, D17, 'almuerzo', 'Tarta de zapallo')
  await agregaEnLaComida(p, 'almuerzo', 'Ensalada')
  await agregaEnElDia(p, dia(2026, 12, 20), 'almuerzo', 'Tarta de zapallo')

  // 2
  await abreElDia(p, D17)
  await recetasDe(p, 'almuerzo').filter({ hasText: 'Tarta de zapallo' }).click()
  await expect(encabezado(p, 'Tarta de zapallo')).toBeVisible()
  await expect(p.getByRole('button', { name: 'Editar', exact: true })).toBeVisible()
  await expect(p.getByRole('button', { name: 'Borrar', exact: true })).toBeVisible()
  await expect(p.locator('main').getByText(/\b17\b|\b20\b|diciembre/i)).toHaveCount(0)

  // 3
  await volverAtras(p).click()
  await expect(detalle(p).getByRole('heading', { name: dia17, level: 2 })).toBeVisible()

  // 4
  await recetasDe(p, 'almuerzo').filter({ hasText: 'Tarta de zapallo' }).click()
  await tocaEditar(p)
  await campoNombre(p).fill('Tarta de calabaza')
  await guardaYVe(p, 'Tarta de calabaza')
  await volverAtras(p).click()
  await expect(detalle(p).getByRole('heading', { name: dia17, level: 2 })).toBeVisible()
  await verComida(p, 'almuerzo', ['Tarta de calabaza', 'Ensalada'])
  await vuelveAlMes(p, 'Diciembre 2026')
  await verDiaEnElMes(p, 20, { almuerzo: ['Tarta de calabaza'] })

  // 5
  await abreElDia(p, D17)
  await recetasDe(p, 'almuerzo').filter({ hasText: 'Ensalada' }).click()
  await p.getByRole('button', { name: 'Borrar', exact: true }).click()
  await expect(p.getByRole('alertdialog')).toContainText(preguntaBorrar('Ensalada'))
  await confirma(p)
  await expect(detalle(p).getByRole('heading', { name: dia17, level: 2 })).toBeVisible()
  await verComida(p, 'almuerzo', ['Tarta de calabaza'])
  await abreLaListaDeRecetas(p)
  await verLaLista(p, ['Tarta de calabaza'])

  await cierra(ana, beto)
})

test('Flujo 10: Personas', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page
  const reabre = async () => {
    await p.reload()
    await verMes(p, 'Diciembre 2026')
    await abreElDia(p, D17)
  }

  // 1
  await agregaRecetaYVuelveAlCalendario(p, 'Tarta de zapallo', { porciones: '4' })

  // 2
  await abreElDia(p, D17)
  await verPersonas(p, 'almuerzo', '')
  await verPersonas(p, 'cena', '')

  // 3
  await personasDe(p, 'almuerzo').fill('4')
  await tocaAfuera(p)
  await expect(detalle(p).getByRole('button', { name: 'Guardar' })).toHaveCount(0)
  await reabre()
  await verPersonas(p, 'almuerzo', '4')
  await verPersonas(p, 'cena', '')

  // 4
  for (const malo of ['0', '51', '60', '1,5', '-4', 'muchas']) {
    await personasDe(p, 'almuerzo').fill(malo)
    await tocaAfuera(p)
    await expect(comida(p, 'almuerzo').locator('p.error')).toBeVisible()
  }
  await reabre()
  await verPersonas(p, 'almuerzo', '4')

  // 5
  await personasDe(p, 'cena').fill('50')
  await tocaAfuera(p)
  await reabre()
  await verPersonas(p, 'cena', '50')

  // 6
  await agregaEnLaComida(p, 'almuerzo', 'Tarta de zapallo')
  await personasDe(p, 'almuerzo').fill('8')
  await tocaAfuera(p)
  await sinAvisos(p)
  await recetasDe(p, 'almuerzo').filter({ hasText: 'Tarta de zapallo' }).click()
  await expect(p.getByText('Rinde 4 porciones', { exact: true })).toBeVisible()
  await volverAtras(p).click()

  // 7
  await cruzDe(p, 'almuerzo', 'Tarta de zapallo').click()
  await verComida(p, 'almuerzo', [])
  await verPersonas(p, 'almuerzo', '8')

  // 8
  await vuelveAlMes(p, 'Diciembre 2026')
  await verDiaEnElMes(p, 17, {})
  await expect(botonDelDia(p, 17)).not.toContainText(/\b(8|50)\b/)

  // 9
  await abreElDia(p, D17)
  await personasDe(p, 'almuerzo').fill('')
  await tocaAfuera(p)
  await reabre()
  await verPersonas(p, 'almuerzo', '')
  await verPersonas(p, 'cena', '50')

  // 10
  await abreElDia(beto.page, D17)
  await personasDe(p, 'cena').fill('4')
  await tocaAfuera(p)
  await verPersonas(beto.page, 'cena', '4', FRIO)
  await personasDe(beto.page, 'cena').fill('6')
  await tocaAfuera(beto.page)
  await verPersonas(p, 'cena', '6')
  await reabre()
  await verPersonas(p, 'cena', '6')

  await cierra(ana, beto)
})

test('Flujo 11: los cambios de otro miembro', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const a = ana.page
  const b = beto.page
  const dia17 = tituloDelDia(D17)
  const deAna = async () => expect(a.locator('main').getByText(/Ana|Beto/)).toHaveCount(0)

  // 1
  await agregaRecetas(a, ['Tarta de zapallo', 'Ensalada', 'Milanesas'])
  await agregaEnElDia(a, D17, 'almuerzo', 'Tarta de zapallo')
  await vuelveAlMes(a, 'Diciembre 2026')

  // 2
  await agregaEnElDia(b, D17, 'almuerzo', 'Ensalada', FRIO)
  await verDiaEnElMes(a, 17, { almuerzo: ['Tarta de zapallo', 'Ensalada'] })
  await deAna()

  // 3
  await cruzDe(b, 'almuerzo', 'Tarta de zapallo').click()
  await verDiaEnElMes(a, 17, { almuerzo: ['Ensalada'] })

  // 4
  await abreLaListaDeRecetas(b)
  await abre(b, 'Ensalada')
  await tocaEditar(b)
  await campoNombre(b).fill('Ensalada verde')
  await guardaYVe(b, 'Ensalada verde')
  await verDiaEnElMes(a, 17, { almuerzo: ['Ensalada verde'] })

  // 5
  await abreElDia(a, D17)
  await agregaEnElDia(b, D17, 'cena', 'Milanesas')
  await verComida(a, 'cena', ['Milanesas'])
  await deAna()

  // 6
  await personasDe(b, 'cena').fill('3')
  await tocaAfuera(b)
  await verPersonas(a, 'cena', '3')

  // 7
  await abreLaListaDeRecetas(b)
  await abre(b, 'Ensalada verde')
  await b.getByRole('button', { name: 'Borrar', exact: true }).click()
  await confirma(b)
  await expect(buscador(b)).toBeVisible()
  await verComida(a, 'almuerzo', [])
  await verComida(a, 'cena', ['Milanesas'])
  await verPersonas(a, 'cena', '3')

  // 8
  await recetasDe(a, 'cena').filter({ hasText: 'Milanesas' }).click()
  await expect(encabezado(a, 'Milanesas')).toBeVisible()
  await abre(b, 'Milanesas')
  await b.getByRole('button', { name: 'Borrar', exact: true }).click()
  await confirma(b)
  await expect(detalle(a).getByRole('heading', { name: dia17, level: 2 })).toBeVisible()
  await expect(a.getByText(RECETA_BORRADA)).toBeVisible()
  await verComida(a, 'cena', [])

  // 9
  await agregaEnElDia(b, D17, 'almuerzo', 'Tarta de zapallo')
  await verComida(a, 'almuerzo', ['Tarta de zapallo'])
  await recetasDe(a, 'almuerzo').filter({ hasText: 'Tarta de zapallo' }).click()
  await tocaEditar(a)
  await campoNota(a).fill('Con más queso')
  await abreLaListaDeRecetas(b)
  await abre(b, 'Tarta de zapallo')
  await b.getByRole('button', { name: 'Borrar', exact: true }).click()
  await confirma(b)
  await expect(detalle(a).getByRole('heading', { name: dia17, level: 2 })).toBeVisible()
  await expect(a.getByText(RECETA_BORRADA)).toBeVisible()
  await abreLaListaDeRecetas(a)
  await verLaLista(a, [])

  // 10
  await deAna()
  await tocaPestana(a, 'Calendario')
  await deAna()

  await cierra(ana, beto)
})

test('Flujo 12: borrar una receta la quita de todos sus días', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await agregaRecetas(p, ['Tarta de zapallo', 'Ensalada'])
  await agregaEnElDia(p, dia(2026, 11, 3), 'almuerzo', 'Tarta de zapallo')
  await agregaEnLaComida(p, 'almuerzo', 'Ensalada')
  await agregaEnElDia(p, D17, 'almuerzo', 'Ensalada')
  await agregaEnLaComida(p, 'cena', 'Tarta de zapallo')
  await agregaEnElDia(p, dia(2027, 1, 5), 'cena', 'Tarta de zapallo')

  // 2
  await abreLaListaDeRecetas(p)
  await abre(p, 'Tarta de zapallo')
  await p.getByRole('button', { name: 'Borrar', exact: true }).click()
  await expect(p.getByRole('alertdialog')).toContainText(preguntaBorrar('Tarta de zapallo'))
  await confirma(p)

  // 3 (Ana había dejado abierto el detalle del 5 de enero: la pestaña Calendario lo conserva, así que vuelve atrás al mes)
  await tocaPestana(p, 'Calendario')
  await expect(detalle(p).getByRole('heading', { name: 'Martes 5 de enero', level: 2 })).toBeVisible()
  await vuelveAlMes(p, 'Enero 2027')
  await tocaFlecha(p, '◀')
  const recorre = async (q: Page) => {
    await tocaPestana(q, 'Calendario')
    await verMes(q, 'Diciembre 2026')
    await verDiaEnElMes(q, 17, { almuerzo: ['Ensalada'] })
    // 4
    await tocaFlecha(q, '◀')
    await verMes(q, 'Noviembre 2026')
    await verDiaEnElMes(q, 3, { almuerzo: ['Ensalada'] })
    await tocaFlecha(q, '▶', 2)
    await verMes(q, 'Enero 2027')
    await verDiaEnElMes(q, 5, {})
  }
  await recorre(p)

  // 5
  await beto.page.reload()
  await verMes(beto.page, 'Diciembre 2026')
  await recorre(beto.page)

  await cierra(ana, beto)
})

test('Flujo 13: quien no es del grupo, salir y borrar el grupo', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const caro = await celularConReloj(browser)
  const dani = await celularConReloj(browser)

  // 1
  await agregaRecetaYVuelveAlCalendario(ana.page, 'Tarta de zapallo')
  await agregaEnElDia(ana.page, D17, 'almuerzo', 'Tarta de zapallo')
  await personasDe(ana.page, 'almuerzo').fill('4')
  await tocaAfuera(ana.page)
  await vuelveAlMes(ana.page, 'Diciembre 2026')

  // 2
  await abreYEntra(caro.page, 'Caro')
  await creaGrupo(caro.page, 'Oficina')
  await caro.page.reload()
  await verMes(caro.page, 'Diciembre 2026')
  await verDiaEnElMes(caro.page, 17, {})
  await abreElDia(caro.page, D17)
  await verComida(caro.page, 'almuerzo', [])
  await verPersonas(caro.page, 'almuerzo', '')

  // 3
  await abreYEntra(dani.page, 'Dani')
  await verSinGrupo(dani.page)
  await expect(barraDePestanas(dani.page)).toHaveCount(0)
  await expect(flecha(dani.page, '◀')).toHaveCount(0)
  await expect(dani.page.getByRole('button', { name: 'Calendario' })).toHaveCount(0)

  // 4
  await delGrupo(ana.page, 'Casa').click()
  await ana.page.getByRole('button', { name: 'Salir del grupo' }).click()
  await confirma(ana.page)
  await verSinGrupo(ana.page)
  await expect(flecha(ana.page, '◀')).toHaveCount(0)
  await expect(barraDePestanas(ana.page)).toHaveCount(0)

  // 5
  await beto.page.reload()
  await verMes(beto.page, 'Diciembre 2026')
  await abreElDia(beto.page, D17)
  await verComida(beto.page, 'almuerzo', ['Tarta de zapallo'])
  await verPersonas(beto.page, 'almuerzo', '4')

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
  await verDiaEnElMes(beto.page, 17, {})
  await abreElDia(beto.page, D17)
  await verComida(beto.page, 'almuerzo', [])
  await verComida(beto.page, 'cena', [])
  await verPersonas(beto.page, 'almuerzo', '')
  await verPersonas(beto.page, 'cena', '')

  await cierra(ana, beto, caro, dani)
})

test('Flujo 14: si falla, no cambia nada', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page
  const fallo = p.getByText(ACCION_FALLIDA)

  // 1
  await agregaRecetas(p, ['Tarta de zapallo', 'Ensalada'])
  await agregaEnElDia(p, D17, 'almuerzo', 'Tarta de zapallo')
  await personasDe(p, 'almuerzo').fill('4')
  await tocaAfuera(p)
  await verPersonas(p, 'almuerzo', '4')
  await sinAvisos(p)

  // 2
  await corteSinAviso(ana)
  await buscadorDe(p, 'cena').click()
  await resultadosDe(p, 'cena').getByText('Ensalada', { exact: true }).click()
  await expect(fallo).toBeVisible()
  await verComida(p, 'cena', [])

  // 3
  await cruzDe(p, 'almuerzo', 'Tarta de zapallo').click()
  await expect(fallo).toBeVisible()
  await verComida(p, 'almuerzo', ['Tarta de zapallo'])

  // 4
  await personasDe(p, 'almuerzo').fill('6')
  await tocaAfuera(p)
  await expect(fallo).toBeVisible()

  // 5
  await buscadorDe(p, 'almuerzo').fill('Ñoquis')
  await crearDe(p, 'almuerzo').click()
  await guardar(p).click()
  await expect(fallo).toBeVisible()

  // 6
  await vuelveLaSenal(ana)
  await p.reload()
  await verMes(p, 'Diciembre 2026')
  await beto.page.reload()
  await verMes(beto.page, 'Diciembre 2026')
  for (const q of [p, beto.page]) {
    await abreElDia(q, D17)
    await verComida(q, 'almuerzo', ['Tarta de zapallo'])
    await verComida(q, 'cena', [])
    await verPersonas(q, 'almuerzo', '4')
    await abreLaListaDeRecetas(q)
    await verLaLista(q, ['Ensalada', 'Tarta de zapallo'])
  }

  // 7
  await abreElDia(p, D17)
  await sinConexion(ana)
  await verApagado(buscadorDe(p, 'almuerzo'))
  await verApagado(buscadorDe(p, 'cena'))
  await verApagado(cruzDe(p, 'almuerzo', 'Tarta de zapallo'))
  await verApagado(personasDe(p, 'almuerzo'))
  await verApagado(personasDe(p, 'cena'))
  await conConexion(ana)
  await verPrendido(buscadorDe(p, 'almuerzo'))
  await verPrendido(buscadorDe(p, 'cena'))
  await verPrendido(cruzDe(p, 'almuerzo', 'Tarta de zapallo'))
  await verPrendido(personasDe(p, 'almuerzo'))
  await verPrendido(personasDe(p, 'cena'))

  await cierra(ana, beto)
})

test('Flujo 3, paso 7: al volver de un día, la lista queda donde estaba', async ({ browser }) => {
  const ana = await celularConReloj(browser)
  const p = ana.page
  await abreYEntra(p, 'Ana')
  await creaGrupo(p, 'Casa')
  await agregaRecetaYVuelveAlCalendario(p, 'Tortilla')
  await p.reload()
  await verMes(p, 'Diciembre 2026')
  await verMarcado(p, 17)
  await p.evaluate(() => window.scrollBy(0, 13))
  // La posición en el instante de tocar el día.
  await p.evaluate(() => {
    document.addEventListener('click', (e) => { if ((e.target as Element).closest('button.dia')) (window as unknown as { __alTocar: number }).__alTocar = window.scrollY }, true)
  })
  await botonDelDia(p, 20).click()
  await expect(detalle(p).getByRole('heading', { name: 'Domingo 20 de diciembre', level: 2 })).toBeVisible()
  const alTocar = await p.evaluate(() => (window as unknown as { __alTocar: number }).__alTocar)
  expect(alTocar).toBeGreaterThan(0)
  await volverAtras(p).click()
  await verMes(p, 'Diciembre 2026')
  await p.waitForTimeout(500)
  expect(await p.evaluate(() => window.scrollY), 'la misma posición que al tocar el día').toBe(alTocar)
  await cierra(ana)
})
