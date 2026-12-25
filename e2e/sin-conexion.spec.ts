import { expect, test, type Page } from '@playwright/test'
import {
  ACCION_FALLIDA, LINK_NO_SIRVE, abreElLink, abreYEntra, aviso_borrado, cancela, confirma, confirmacion, copiaElLink, creaGrupo, entra, limpiarLaBase,
  sacarJuntoA, verGrupo, verMiembros, verSinGrupo,
} from './ayuda'
import {
  ANCHA, ANGOSTA, D17, FRIO, abreElDia, abreLaListaDeRecetas, anaYBetoEnCasa, buscadorDe, celularConReloj, cierra, comidasEnElMes, cambiaElReloj, cruzDe, dia, personasDe,
  recetasDe, tocaFlecha, verComida, verDiaEnElMes, verMarcado, verMes, verPersonas, volverAtras, vuelveAlMes, detalle, flecha,
} from './calendario-ayuda'
import {
  abreCompras, agrega, destilda, eligeFechas, d, personas, quita, receta, seccion, sinAvisosEnCompras, tilda, tocaRango, verFechas, verLista,
  FECHAS_AL_REVES, dejaPasar,
} from './compras-ayuda'
import {
RECETA_BORRADA, abre, avisoOtroMiembro, borra, buscador, campoNombre, campoPorciones, cancelarForm, editaDesdeLaLista, encabezado, guardaYVe, guardar,
  ingNombre, mas, sugerenciasDe, tocaPestana, verLaLista, verReceta, volver,
} from './recetas-ayuda'
import {
  ENTRADA_FALLIDA, MES_SIN_GUARDAR, RANGO_SIN_GUARDAR, abreLaApp, abreLaAppConConexion, appLista, aviso, cierraLaApp, conConexion, conexionLenta, corteSinAviso,
  avisoSeLee, esperaLosDatos, recargaConConexion, sinAviso, sinConexion, vuelveLaSenal, verAviso, verAvisoEntero, verApagado, verPrendido,
} from './sin-conexion-ayuda'

test.beforeEach(limpiarLaBase)
test.setTimeout(300_000)

const delGrupo = (p: Page, nombre: string) => p.locator('header.encabezado').getByRole('button', { name: nombre, exact: true })
/** Toca el botón del grupo en el encabezado, desde cualquier pantalla. */
const abreGrupo = async (p: Page, nombre: string) => {
  await delGrupo(p, nombre).click()
  await verGrupo(p, nombre)
}
const TARTA = ['Zapallo (1 kg)', 'Cebolla (300 g)', 'Huevos (2)']
const sinCargando = (p: Page) => expect(p.getByText('Cargando…')).toHaveCount(0)
const diasDelMes = (p: Page) => p.locator('button.dia')

/** Ni botón, ni aviso, ni pregunta para instalar la app. */
async function sinInstalar(p: Page): Promise<void> {
  await expect(p.getByRole('button', { name: /instal|agregar a (la )?pantalla/i })).toHaveCount(0)
  await expect(p.getByText(/instal|pantalla de inicio/i)).toHaveCount(0)
  await expect(p.getByRole('dialog')).toHaveCount(0)
  await expect(p.getByRole('alertdialog')).toHaveCount(0)
}

/** Todos los días del mes, vacíos salvo los que se dicen. */
async function verDiasDelMes(p: Page, cantidad: number, con: Record<number, string[]> = {}): Promise<void> {
  await expect(diasDelMes(p)).toHaveCount(cantidad)
  for (let n = 1; n <= cantidad; n++) expect(await comidasEnElMes(p, n), `día ${n}`).toEqual(con[n] ?? [])
}

async function verMesSinGuardar(p: Page, titulo: string): Promise<void> {
  await verMes(p, titulo)
  await expect(p.getByText(MES_SIN_GUARDAR, { exact: true })).toBeVisible()
  await expect(diasDelMes(p)).toHaveCount(0)
  await expect(flecha(p, '◀')).toBeVisible()
  await expect(flecha(p, '▶')).toBeVisible()
}

test('Flujo 1: se abre sin conexión, en una pestaña, sin botón para instalar', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await receta(p, 'Tarta de zapallo', TARTA)
  await agrega(p, d(17), 'almuerzo', 'Tarta de zapallo')

  // 2
  await recargaConConexion(p)
  await sinInstalar(p)
  await tocaPestana(p, 'Recetas')
  await sinInstalar(p)
  await tocaPestana(p, 'Compras')
  await sinInstalar(p)
  await delGrupo(p, 'Casa').click()
  await verGrupo(p, 'Casa')
  await sinInstalar(p)
  await tocaPestana(p, 'Calendario')

  // 3
  await sinConexion(ana)
  await p.reload()
  await expect(p.getByRole('heading', { name: 'Menú', level: 1 })).toBeVisible()
  await verAviso(p)
  await verMes(p, 'Diciembre 2026')
  await verMarcado(p, 17)
  await verDiaEnElMes(p, 17, { almuerzo: ['Tarta de zapallo'] })
  await sinCargando(p)
  await expect(p.locator('body')).not.toContainText(/no se puede acceder|ERR_|sin Internet/i)

  // 4
  await cierraLaApp(ana)
  await abreLaApp(ana)
  const q = ana.page
  await expect(q.getByRole('heading', { name: 'Menú', level: 1 })).toBeVisible()
  await verAviso(q)
  await verMes(q, 'Diciembre 2026')
  await verMarcado(q, 17)
  await verDiaEnElMes(q, 17, { almuerzo: ['Tarta de zapallo'] })
  await sinCargando(q)

  // 5
  await conConexion(ana)
  await sinAviso(q)

  await cierra(ana, beto)
})

test('Flujo 2: qué meses y qué rangos se ven sin conexión', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await receta(p, 'Tarta de zapallo', TARTA)
  await receta(p, 'Ensalada', ['Lechuga (1)', 'Huevos'])
  await receta(p, 'Tortilla', ['Huevos (3)', 'Papa (1 kg)'])

  // 2
  await agrega(p, d(17), 'almuerzo', 'Tarta de zapallo')
  await agrega(p, d(17), 'cena', 'Ensalada')
  await agrega(p, d(22), 'almuerzo', 'Tortilla')
  await agrega(p, d(2, 1, 2027), 'cena', 'Ensalada')

  // 3
  await cierraLaApp(ana)
  await agrega(beto.page, d(30, 11), 'almuerzo', 'Tortilla')

  // 4
  const q = await abreLaAppConConexion(ana)
  await verMes(q, 'Diciembre 2026')
  await verDiaEnElMes(q, 17, { almuerzo: ['Tarta de zapallo'], cena: ['Ensalada'] })
  await sinConexion(ana)

  // 5
  await tocaFlecha(q, '▶')
  await verMes(q, 'Enero 2027')
  await verDiasDelMes(q, 31, { 2: ['Cena: Ensalada'] })
  await tocaFlecha(q, '▶')
  await verMesSinGuardar(q, 'Febrero 2027')
  await tocaFlecha(q, '◀', 2)
  await verMes(q, 'Diciembre 2026')
  await expect(diasDelMes(q)).toHaveCount(31)
  await tocaFlecha(q, '◀')
  await verMesSinGuardar(q, 'Noviembre 2026')

  // 6
  await abreCompras(q)
  await verFechas(q, 'Del 13 al 19 de diciembre')
  await verLista(q, ['Cebolla 300 g', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg'])
  await tocaRango(q, 'Semana que viene')
  await verLista(q, ['Huevos 3', 'Papa 1 kg'])
  await tocaRango(q, 'Este mes')
  await verLista(q, ['Cebolla 300 g', 'Huevos 5 y más', 'Lechuga 1', 'Papa 1 kg', 'Zapallo 1 kg'])

  // 7
  await eligeFechas(q, d(28), d(3, 1, 2027))
  await verFechas(q, 'Del 28 de diciembre de 2026 al 3 de enero de 2027')
  await verLista(q, ['Huevos', 'Lechuga 1'])

  // 8
  await eligeFechas(q, d(30, 11), d(6))
  await expect(seccion(q).getByText(RANGO_SIN_GUARDAR, { exact: true })).toBeVisible()
  await expect(seccion(q).locator('ul.lista-de-compras li')).toHaveCount(0)

  // 9
  await eligeFechas(q, d(3, 2, 2027), d(1, 2, 2027))
  await expect(seccion(q).getByText(FECHAS_AL_REVES, { exact: true })).toBeVisible()
  await expect(seccion(q).locator('ul.lista-de-compras li')).toHaveCount(0)

  // 10
  await conConexion(ana)
  await abreElDia(q, d(30, 11))
  await verComida(q, 'almuerzo', ['Tortilla'], FRIO)
  await vuelveAlMes(q, 'Noviembre 2026')
  await tocaFlecha(q, '▶')
  await verMes(q, 'Diciembre 2026')

  // 11
  await sinConexion(ana)
  await q.reload()
  await verMes(q, 'Diciembre 2026')
  await tocaFlecha(q, '◀')
  await verMes(q, 'Noviembre 2026')
  await expect(diasDelMes(q)).toHaveCount(30)
  await verDiaEnElMes(q, 30, { almuerzo: ['Tortilla'] })
  await abreCompras(q)
  await eligeFechas(q, d(30, 11), d(6))
  await verLista(q, ['Huevos 3', 'Papa 1 kg'])

  // 12
  await cambiaElReloj(ana, '2026-12-27T12:00:00-03:00')
  await q.reload()
  await verMes(q, 'Diciembre 2026')
  await verMarcado(q, 27)
  await abreCompras(q)
  await verFechas(q, 'Del 27 de diciembre de 2026 al 2 de enero de 2027')
  await verLista(q, ['Huevos', 'Lechuga 1'])

  await cierra(ana, beto)
})

test('Flujo 3: la semana que empieza en el mes anterior', async ({ browser }) => {
  // 1
  const ana = await celularConReloj(browser)
  await abreYEntra(ana.page, 'Ana')
  await creaGrupo(ana.page, 'Casa')
  await ana.page.reload()
  await verMes(ana.page, 'Diciembre 2026')
  await receta(ana.page, 'Tortilla', ['Huevos (3)', 'Papa (1 kg)'])
  await agrega(ana.page, d(27), 'almuerzo', 'Tortilla')
  await abreGrupo(ana.page, 'Casa')
  const link = await copiaElLink(ana.page)

  // 2
  const dani = await celularConReloj(browser, '2027-01-01T12:00:00-03:00')
  await abreYEntra(dani.page, 'Dani')
  await abreElLink(dani.page, link)
  await verGrupo(dani.page, 'Casa')
  await recargaConConexion(dani.page)
  await verMes(dani.page, 'Enero 2027')

  // 3
  await sinConexion(dani)
  await abreCompras(dani.page)
  await verFechas(dani.page, 'Del 27 de diciembre de 2026 al 2 de enero de 2027')
  await verLista(dani.page, ['Huevos 3', 'Papa 1 kg'])

  // 4
  await eligeFechas(dani.page, d(26), d(1, 1, 2027))
  await expect(seccion(dani.page).getByText(RANGO_SIN_GUARDAR, { exact: true })).toBeVisible()

  // 5
  await tocaPestana(dani.page, 'Calendario')
  await tocaFlecha(dani.page, '◀')
  await verMesSinGuardar(dani.page, 'Diciembre 2026')
  await tocaFlecha(dani.page, '▶', 2)
  await verMes(dani.page, 'Febrero 2027')
  await verDiasDelMes(dani.page, 28)

  await cierra(ana, dani)
})

test('Flujo 4: mirar sin conexión: recetas, días, el grupo y el link', async ({ browser }) => {
  const { ana, beto, link } = await anaYBetoEnCasa(browser)
  const b = beto.page

  // 1
  await receta(ana.page, 'Tarta de zapallo', TARTA)
  await receta(ana.page, 'Tortilla', ['Huevos (3)', 'Papa (1 kg)'])
  await agrega(ana.page, d(17), 'almuerzo', 'Tarta de zapallo')

  // 2
  await recargaConConexion(b)
  await sinConexion(beto)

  // 3
  await tocaPestana(b, 'Recetas')
  await verLaLista(b, ['Tarta de zapallo', 'Tortilla'])
  await buscador(b).fill('papa')
  await verLaLista(b, ['Tortilla'])
  await abre(b, 'Tortilla')
  await verReceta(b, { nombre: 'Tortilla', ingredientes: ['Huevos 3', 'Papa 1 kg'] })
  await volver(b)

  // 4
  await abreElDia(b, D17)
  await expect(detalle(b).getByRole('heading', { name: 'Jueves 17 de diciembre', level: 2, exact: true })).toBeVisible()
  await verComida(b, 'almuerzo', ['Tarta de zapallo'])
  await recetasDe(b, 'almuerzo').filter({ hasText: 'Tarta de zapallo' }).first().click()
  await verReceta(b, { nombre: 'Tarta de zapallo' })
  await volverAtras(b).click()
  await expect(detalle(b).getByRole('heading', { name: 'Jueves 17 de diciembre', level: 2 })).toBeVisible()

  // 5
  await delGrupo(b, 'Casa').click()
  await verGrupo(b, 'Casa')
  await verMiembros(b, ['Ana', 'Beto'])
  await expect(b.getByTestId('link')).toHaveText(link)
  expect(await copiaElLink(b)).toBe(link)

  // 6
  await abreGrupo(ana.page, 'Casa')
  await ana.page.getByRole('button', { name: 'Nuevo link' }).click()
  await expect(ana.page.getByTestId('link')).not.toHaveText(link)
  await expect(b.getByTestId('link')).toHaveText(link)
  const copiado = await copiaElLink(b)
  expect(copiado).toBe(link)

  // 7
  const dani = await celularConReloj(browser)
  await abreYEntra(dani.page, 'Dani')
  await abreElLink(dani.page, copiado)
  await expect(dani.page.getByText(LINK_NO_SIRVE)).toBeVisible()
  await verSinGrupo(dani.page)

  // 8
  await beto.contexto.route('**/avatars/ana.svg', (r) => r.abort())
  await b.reload()
  await verAviso(b)
  await delGrupo(b, 'Casa').click()
  await verGrupo(b, 'Casa')
  const miembro = (nombre: string) => b.locator('.miembros li').filter({ has: b.locator('.nombre', { hasText: new RegExp(`^${nombre}$`) }) })
  await expect(miembro('Ana').locator('.avatar.inicial')).toHaveText('A')
  await expect(miembro('Beto').locator('.avatar.inicial')).toHaveText('B')
  await expect(b.locator('img.avatar')).toHaveCount(0)

  await cierra(ana, beto, dani)
})

/** Ve el aviso de arriba debajo del encabezado. */
const avisoDebajo = async (p: Page) => {
  await verAviso(p)
  const interior = await p.locator('header.encabezado .encabezado-interior').boundingBox()
  const caja = await aviso(p).boundingBox()
  expect(caja!.y).toBeGreaterThanOrEqual(interior!.y + interior!.height - 1)
}

test('Flujo 5: el aviso de arriba y lo que se apaga', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await receta(p, 'Tarta de zapallo', ['Zapallo (1 kg)'])
  await receta(p, 'Tortilla', ['Huevos (3)'])
  await agrega(p, d(17), 'almuerzo', 'Tarta de zapallo')
  await tocaPestana(p, 'Calendario')
  await vuelveAlMes(p)

  // 2
  await sinConexion(ana)
  await avisoDebajo(p)
  await verMes(p, 'Diciembre 2026')

  // 3
  await abreLaListaDeRecetas(p)
  await avisoDebajo(p)
  await verApagado(mas(p))
  await expect(buscador(p)).toBeEnabled()
  await buscador(p).fill('tort')
  await verLaLista(p, ['Tortilla'])
  await buscador(p).fill('')
  await abre(p, 'Tortilla')
  await avisoDebajo(p)
  await verApagado(p.getByRole('button', { name: 'Editar', exact: true }))
  await verApagado(p.getByRole('button', { name: 'Borrar', exact: true }))
  await verPrendido(p.getByRole('button', { name: 'Volver', exact: true }))

  // 4
  await abreElDia(p, D17)
  await avisoDebajo(p)
  await verApagado(buscadorDe(p, 'almuerzo'))
  await verApagado(buscadorDe(p, 'cena'))
  await verApagado(cruzDe(p, 'almuerzo', 'Tarta de zapallo'))
  await verApagado(personasDe(p, 'almuerzo'))
  await verApagado(personasDe(p, 'cena'))
  await recetasDe(p, 'almuerzo').filter({ hasText: 'Tarta de zapallo' }).first().click()
  await verReceta(p, { nombre: 'Tarta de zapallo' })

  // 5
  await abreCompras(p)
  await avisoDebajo(p)
  for (const nombre of ['Esta semana', 'Semana que viene', 'Este mes', 'Elegir fechas']) {
    await verPrendido(seccion(p).getByRole('group', { name: 'Rango' }).getByRole('button', { name: nombre, exact: true }))
  }
  await verLista(p, ['Zapallo 1 kg'])
  await verPrendido(seccion(p).locator('ul.lista-de-compras li').getByRole('checkbox'))

  // 6
  await delGrupo(p, 'Casa').click()
  await verGrupo(p, 'Casa')
  await avisoDebajo(p)
  await verApagado(p.getByRole('button', { name: 'Nuevo link', exact: true }))
  await verApagado(sacarJuntoA(p, 'Beto'))
  await verApagado(p.getByRole('button', { name: 'Salir del grupo', exact: true }))
  await verPrendido(p.getByRole('button', { name: 'Copiar link', exact: true }))
  await verPrendido(p.getByRole('button', { name: 'Cerrar sesión', exact: true }))

  // 7
  await p.setViewportSize(ANCHA)
  await verAvisoEntero(p, p.getByRole('heading', { name: 'Casa', level: 2 }))
  await expect(p.locator('header.encabezado')).toBeVisible()
  await p.setViewportSize(ANGOSTA)
  await avisoDebajo(p)

  // 8
  await conConexion(ana)
  await sinAviso(p)
  await verPrendido(p.getByRole('button', { name: 'Nuevo link', exact: true }))
  await verPrendido(sacarJuntoA(p, 'Beto'))
  await verPrendido(p.getByRole('button', { name: 'Salir del grupo', exact: true }))
  await personas(p, D17, 'almuerzo', '4')
  await abreElDia(beto.page, D17)
  await verPersonas(beto.page, 'almuerzo', '4', FRIO)

  // 9
  const dani = await celularConReloj(browser)
  await abreYEntra(dani.page, 'Dani')
  await verSinGrupo(dani.page)
  await appLista(dani.page)
  await sinConexion(dani)
  await sinAviso(dani.page)
  await dani.page.getByRole('button', { name: 'Crear un grupo' }).click()
  await dani.page.getByLabel('Nombre del grupo').fill('Familia')
  await dani.page.getByRole('button', { name: 'Crear', exact: true }).click()
  await expect(dani.page.getByText(ACCION_FALLIDA)).toBeVisible()
  await expect(dani.page.getByRole('heading', { name: 'Familia', level: 2 })).toHaveCount(0)
  await expect(dani.page.getByLabel('Nombre del grupo')).toBeVisible()
  await conConexion(dani)
  await dani.page.getByRole('button', { name: 'Crear', exact: true }).click()
  await verGrupo(dani.page, 'Familia')

  // 10
  const caro = await celularConReloj(browser)
  await abreLaApp(caro)
  await expect(caro.page.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  await appLista(caro.page)
  await sinConexion(caro)
  await caro.page.reload()
  await expect(caro.page.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  await sinAviso(caro.page)
  await entra(caro.page, 'Caro')
  await expect(caro.page.getByText(ENTRADA_FALLIDA)).toBeVisible()

  await cierra(ana, beto, dani, caro)
})

test('Flujo 6: el formulario que estaba abierto', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page
  const b = beto.page

  // 1
  await receta(p, 'Tortilla', ['Huevos (3)', 'Papa (1 kg)'], '4')
  await tocaPestana(b, 'Recetas')
  await verLaLista(b, ['Tortilla'], FRIO)

  // 2
  await abreLaListaDeRecetas(p)
  await mas(p).click()
  await sinConexion(ana)
  await campoNombre(p).fill('Omelette')
  await ingNombre(p, 0).fill('hue')
  await expect(sugerenciasDe(p).filter({ hasText: /^Huevos$/ })).toBeVisible()
  await sugerenciasDe(p).filter({ hasText: /^Huevos$/ }).click()
  await verApagado(guardar(p))
  await verPrendido(campoNombre(p))
  await verPrendido(ingNombre(p, 0))
  await verPrendido(cancelarForm(p))

  // 3
  await conConexion(ana)
  await expect(guardar(p)).toBeEnabled()
  await guardar(p).click()
  await verReceta(p, { nombre: 'Omelette', ingredientes: ['Huevos'] })
  await verLaLista(b, ['Omelette', 'Tortilla'], FRIO)

  // 4
  await abreLaListaDeRecetas(p)
  await editaDesdeLaLista(p, 'Tortilla')
  await sinConexion(ana)
  await campoNombre(p).fill('Tortilla de papas')

  // 5
  await editaDesdeLaLista(b, 'Tortilla').catch(async () => {
    await volver(b)
    await editaDesdeLaLista(b, 'Tortilla')
  })
  await campoPorciones(b).fill('6')
  await guardaYVe(b, 'Tortilla')
  await dejaPasar(p)
  await expect(campoNombre(p)).toHaveValue('Tortilla de papas')
  await expect(campoPorciones(p)).toHaveValue('4')
  await expect(avisoOtroMiembro(p)).toHaveCount(0)

  // 6
  await conConexion(ana)
  await expect(campoPorciones(p)).toHaveValue('6', FRIO)
  await expect(campoNombre(p)).toHaveValue('Tortilla de papas')
  await expect(avisoOtroMiembro(p)).toBeVisible()
  await guardaYVe(p, 'Tortilla de papas')
  await verReceta(p, { nombre: 'Tortilla de papas', rinde: 'Rinde 6 porciones' })
  await verReceta(b, { nombre: 'Tortilla de papas', rinde: 'Rinde 6 porciones' }, FRIO)

  // 7
  await abreLaListaDeRecetas(p)
  await editaDesdeLaLista(p, 'Omelette')
  await sinConexion(ana)
  await campoNombre(p).fill('Omelette de queso')
  await abreLaListaDeRecetas(b)
  await abre(b, 'Omelette')
  await borra(b, 'Omelette')
  await dejaPasar(p)
  await expect(campoNombre(p)).toHaveValue('Omelette de queso')

  // 8
  await conConexion(ana)
  await expect(p.getByText(RECETA_BORRADA)).toBeVisible(FRIO)
  await expect(buscador(p)).toBeVisible()
  await verLaLista(p, ['Tortilla de papas'])

  await cierra(ana, beto)
})

test('Flujo 7: tildar en el súper', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page
  const b = beto.page

  // 1
  await receta(p, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Cebolla (300 g)', 'Huevos (2)', 'Ajo'])
  await receta(p, 'Ensalada', ['Lechuga (1)', 'Huevos', 'Ajo'])
  await receta(p, 'Tortilla', ['Huevos (3)', 'Papa (1 kg)'])

  // 2
  await agrega(p, d(17), 'almuerzo', 'Tarta de zapallo')
  await agrega(p, d(17), 'cena', 'Ensalada')
  await abreCompras(p)
  await abreCompras(b)
  const base = ['Ajo', 'Cebolla 300 g', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg']
  await verLista(p, base)
  await verLista(b, base, FRIO)

  // 3
  await sinConexion(ana)
  await tilda(p, 'Huevos 2 y más')
  await tilda(p, 'Zapallo 1 kg')
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Lechuga 1', '✓ Huevos 2 y más', '✓ Zapallo 1 kg'])
  await sinAvisosEnCompras(p)
  await destilda(p, 'Zapallo 1 kg')
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Lechuga 1', 'Zapallo 1 kg', '✓ Huevos 2 y más'])
  await sinAvisosEnCompras(p)

  // 4
  await dejaPasar(b)
  await verLista(b, base)

  // 5
  await cierraLaApp(ana)
  const q = await abreLaApp(ana)
  await abreCompras(q)
  await verLista(q, ['Ajo', 'Cebolla 300 g', 'Lechuga 1', 'Zapallo 1 kg', '✓ Huevos 2 y más'])
  await cierraLaApp(ana)

  // 6
  await agrega(b, d(19), 'almuerzo', 'Tortilla')
  await abreCompras(b)
  const nueva = ['Ajo', 'Cebolla 300 g', 'Huevos 5 y más', 'Lechuga 1', 'Papa 1 kg', 'Zapallo 1 kg']
  await verLista(b, nueva)

  // 7
  await conConexion(ana)
  await dejaPasar(b)
  await verLista(b, nueva)

  // 8
  const r = await abreLaApp(ana)
  await abreCompras(r)
  await verLista(r, nueva)
  await dejaPasar(r)
  await verLista(r, nueva)
  await sinAvisosEnCompras(r)
  await sinAviso(r)
  await verLista(b, nueva)

  // 9
  await quita(b, d(19), 'almuerzo', 'Tortilla')
  await abreCompras(b)
  const sinTortilla = ['Ajo', 'Cebolla 300 g', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg']
  await verLista(b, sinTortilla)
  await verLista(r, sinTortilla, FRIO)
  await dejaPasar(r)
  await verLista(r, sinTortilla)

  // 10
  await sinConexion(ana)
  await tilda(r, 'Cebolla 300 g')
  await dejaPasar(b)
  await verLista(b, sinTortilla)
  await conConexion(ana)
  await verLista(b, ['Ajo', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg', '✓ Cebolla 300 g'], FRIO)

  // 11
  await sinConexion(ana)
  await tilda(r, 'Ajo')
  await destilda(r, 'Ajo')
  const llego = b.waitForResponse((x) => x.url().includes('rpc/tildar_item'))
  await tilda(b, 'Ajo')
  await llego
  await conConexion(ana)
  const final = ['Ajo', 'Huevos 2 y más', 'Lechuga 1', 'Zapallo 1 kg', '✓ Cebolla 300 g']
  await verLista(r, final, FRIO)
  await verLista(b, final, FRIO)

  // 12
  await sinConexion(ana)
  await tocaRango(r, 'Este mes')
  await tilda(r, 'Lechuga 1')
  await tocaRango(r, 'Esta semana')
  await expect(seccion(r).locator('li').filter({ has: r.locator('.texto-del-item', { hasText: /^Lechuga 1$/ }) })).not.toHaveClass(/tildado/)
  await conConexion(ana)
  await tocaRango(b, 'Este mes')
  await expect(seccion(b).locator('li.tildado').filter({ has: b.locator('.texto-del-item', { hasText: /^Lechuga 1$/ }) })).toHaveCount(1, FRIO)

  await cierra(ana, beto)
})

test('Flujo 8: un corte sin aviso y un tilde rechazado', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page
  const b = beto.page
  const { rechazoDeTildes, terminaElRechazo } = await import('./sin-conexion-ayuda')

  // 1
  await receta(p, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Cebolla (300 g)', 'Ajo'])
  await agrega(p, d(17), 'almuerzo', 'Tarta de zapallo')
  await abreCompras(p)
  await abreCompras(b)
  await tilda(p, 'Ajo')
  await verLista(p, ['Cebolla 300 g', 'Zapallo 1 kg', '✓ Ajo'])
  await verLista(b, ['Cebolla 300 g', 'Zapallo 1 kg', '✓ Ajo'], FRIO)

  // 2
  await corteSinAviso(ana)
  await tilda(p, 'Cebolla 300 g')
  await destilda(p, 'Ajo')
  await verLista(p, ['Ajo', 'Zapallo 1 kg', '✓ Cebolla 300 g'])
  await sinAvisosEnCompras(p)

  // 3
  await dejaPasar(b)
  await verLista(b, ['Cebolla 300 g', 'Zapallo 1 kg', '✓ Ajo'])

  // 4
  await vuelveLaSenal(ana)
  await recargaConConexion(p)
  await abreCompras(p)
  await verLista(p, ['Ajo', 'Zapallo 1 kg', '✓ Cebolla 300 g'])
  await verLista(b, ['Ajo', 'Zapallo 1 kg', '✓ Cebolla 300 g'], FRIO)

  // 5
  await rechazoDeTildes(ana)
  await seccion(p).locator('li', { hasText: 'Zapallo 1 kg' }).getByRole('checkbox').click()
  await expect(p.getByRole('alert')).toHaveText(ACCION_FALLIDA)
  await verLista(p, ['Ajo', 'Zapallo 1 kg', '✓ Cebolla 300 g'])

  // 6
  await sinConexion(ana)
  await tilda(p, 'Ajo')
  await expect(p.getByRole('alert')).toHaveCount(0)
  await conConexion(ana)
  await expect(p.getByRole('alert')).toHaveText(ACCION_FALLIDA)
  await verLista(p, ['Ajo', 'Zapallo 1 kg', '✓ Cebolla 300 g'])
  await terminaElRechazo(ana)
  await verLista(b, ['Ajo', 'Zapallo 1 kg', '✓ Cebolla 300 g'])

  await cierra(ana, beto)
})

test('Flujo 9: links de invitación sin conexión', async ({ browser }) => {
  // 1
  const { ana, beto, link } = await anaYBetoEnCasa(browser)
  const caro = await celularConReloj(browser)
  await abreYEntra(caro.page, 'Caro')
  await creaGrupo(caro.page, 'Oficina')
  const linkOficina = await copiaElLink(caro.page)
  await abreGrupo(ana.page, 'Casa')
  expect(await copiaElLink(ana.page)).toBe(link)
  const dani = await celularConReloj(browser)
  await abreLaApp(dani)
  await expect(dani.page.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  await appLista(dani.page)

  // 2
  await sinConexion(ana)
  await abreElLink(ana.page, linkOficina)
  await verMes(ana.page, 'Diciembre 2026')
  await verAviso(ana.page)
  await expect(confirmacion(ana.page)).toHaveCount(0)

  // 3
  await conConexion(ana)
  await sinAviso(ana.page)
  await dejaPasar(ana.page)
  await expect(confirmacion(ana.page)).toHaveCount(0)
  await expect(delGrupo(ana.page, 'Casa')).toBeVisible()

  // 4
  await abreElLink(ana.page, linkOficina)
  await expect(confirmacion(ana.page)).toContainText('Vas a dejar «Casa» y pasar a «Oficina». ¿Seguro?')
  await cancela(ana.page)
  await abreGrupo(ana.page, 'Casa')

  // 5
  await sinConexion(dani)
  await abreElLink(dani.page, link)
  await expect(dani.page.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  await sinAviso(dani.page)
  await entra(dani.page, 'Dani')
  await expect(dani.page.getByText(ENTRADA_FALLIDA)).toBeVisible()

  // 6
  await conConexion(dani)
  await entra(dani.page, 'Dani')
  await verGrupo(dani.page, 'Casa')
  await verMiembros(dani.page, ['Ana', 'Beto', 'Dani'])

  await cierra(ana, beto, caro, dani)
})

test('Flujo 10: cerrar sesión sin conexión y otra cuenta en el mismo navegador', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await receta(p, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Cebolla (300 g)', 'Ajo'])
  await agrega(p, d(17), 'almuerzo', 'Tarta de zapallo')

  // 2
  const caro = await celularConReloj(browser)
  await abreYEntra(caro.page, 'Caro')
  await creaGrupo(caro.page, 'Oficina')
  await caro.page.reload()
  await verMes(caro.page, 'Diciembre 2026')
  await receta(caro.page, 'Pan de ajo', ['Pan (1)', 'Ajo'])
  await agrega(caro.page, d(17), 'almuerzo', 'Pan de ajo')

  // 3
  await abreCompras(p)
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Zapallo 1 kg'])
  await sinConexion(ana)
  await tilda(p, 'Ajo')
  await delGrupo(p, 'Casa').click()
  await p.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(p.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()

  // 4
  await p.reload()
  await expect(p.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  await sinAviso(p)

  // 5
  await conConexion(ana)
  await entra(p, 'Caro')
  await verMes(p, 'Diciembre 2026')
  await expect(delGrupo(p, 'Oficina')).toBeVisible()
  await verDiaEnElMes(p, 17, { almuerzo: ['Pan de ajo'] })
  await appLista(p)
  await sinConexion(ana)

  // 6
  await abreCompras(p)
  await verLista(p, ['Ajo', 'Pan 1'])
  await tocaPestana(p, 'Recetas')
  await verLaLista(p, ['Pan de ajo'])
  await delGrupo(p, 'Oficina').click()
  await verGrupo(p, 'Oficina')
  await verMiembros(p, ['Caro'])
  await expect(p.getByText('Casa')).toHaveCount(0)

  // 7
  await conConexion(ana)
  await p.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(p.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  await entra(p, 'Ana')
  await verMes(p, 'Diciembre 2026')
  await abreCompras(p)
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Zapallo 1 kg'])
  await dejaPasar(p)
  await verLista(p, ['Ajo', 'Cebolla 300 g', 'Zapallo 1 kg'])
  await abreCompras(beto.page)
  await verLista(beto.page, ['Ajo', 'Cebolla 300 g', 'Zapallo 1 kg'], FRIO)

  await cierra(ana, beto, caro)
})

test('Flujo 11: a quien sacan sin conexión', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const b = beto.page

  // 1
  await receta(ana.page, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Cebolla (300 g)', 'Ajo'])
  await agrega(ana.page, d(17), 'almuerzo', 'Tarta de zapallo')

  // 2
  await abreCompras(b)
  await verLista(b, ['Ajo', 'Cebolla 300 g', 'Zapallo 1 kg'], FRIO)
  await sinConexion(beto)
  await tilda(b, 'Ajo')

  // 3
  await delGrupo(ana.page, 'Casa').click()
  await sacarJuntoA(ana.page, 'Beto').click()
  await confirma(ana.page)
  await verMiembros(ana.page, ['Ana'])

  // 4
  await dejaPasar(b)
  await expect(seccion(b)).toBeVisible()
  await verLista(b, ['Cebolla 300 g', 'Zapallo 1 kg', '✓ Ajo'])
  await verAviso(b)

  // 5
  await conConexion(beto)
  await verSinGrupo(b)
  await expect(b.getByText('Ya no estás en el grupo «Casa».')).toBeVisible(FRIO)
  await expect(b.getByText(ACCION_FALLIDA)).toHaveCount(0)
  await dejaPasar(b)
  await expect(b.getByText(ACCION_FALLIDA)).toHaveCount(0)

  // 6
  await abreCompras(ana.page)
  await verLista(ana.page, ['Ajo', 'Cebolla 300 g', 'Zapallo 1 kg'])

  // 7
  await abreGrupo(ana.page, 'Casa')
  const nuevo = await copiaElLink(ana.page)
  await abreElLink(b, nuevo)
  await verGrupo(b, 'Casa')
  await abreCompras(b)
  await verLista(b, ['Ajo', 'Cebolla 300 g', 'Zapallo 1 kg'])

  await cierra(ana, beto)
})

test('Flujo 12: pasar a otro grupo', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)

  // 1
  await receta(ana.page, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Cebolla (300 g)', 'Ajo'])
  await agrega(ana.page, d(17), 'almuerzo', 'Tarta de zapallo')
  const caro = await celularConReloj(browser)
  await abreYEntra(caro.page, 'Caro')
  await creaGrupo(caro.page, 'Oficina')
  await caro.page.reload()
  await verMes(caro.page, 'Diciembre 2026')
  await receta(caro.page, 'Pan de ajo', ['Pan (1)', 'Ajo'])
  await agrega(caro.page, d(17), 'almuerzo', 'Pan de ajo')
  await abreGrupo(caro.page, 'Oficina')
  const linkOficina = await copiaElLink(caro.page)

  // 2
  await abreCompras(ana.page)
  await verLista(ana.page, ['Ajo', 'Cebolla 300 g', 'Zapallo 1 kg'])
  await sinConexion(ana)
  await tilda(ana.page, 'Ajo')
  // La clase «tildado» aparece antes de que el tilde pendiente se guarde en el dispositivo: sin conexión no hay respuesta que esperar, se da una espera corta antes de cerrar.
  await ana.page.waitForTimeout(150)
  await cierraLaApp(ana)

  // 3
  const ana2 = await celularConReloj(browser)
  await abreYEntra(ana2.page, 'Ana')
  await abreElLink(ana2.page, linkOficina)
  await expect(confirmacion(ana2.page)).toContainText('Vas a dejar «Casa» y pasar a «Oficina». ¿Seguro?')
  await confirma(ana2.page)
  await verGrupo(ana2.page, 'Oficina')
  await verMiembros(ana2.page, ['Caro', 'Ana'])

  // 4
  await conConexion(ana)
  const q = await abreLaApp(ana)
  await verMes(q, 'Diciembre 2026')
  await verDiaEnElMes(q, 17, { almuerzo: ['Pan de ajo'] }, FRIO)
  await abreCompras(q)
  await verLista(q, ['Ajo', 'Pan 1'])
  await abreCompras(caro.page)
  await verLista(caro.page, ['Ajo', 'Pan 1'])
  await abreCompras(beto.page)
  await verLista(beto.page, ['Ajo', 'Cebolla 300 g', 'Zapallo 1 kg'], FRIO)
  await dejaPasar(q)
  await verLista(q, ['Ajo', 'Pan 1'])
  await verLista(caro.page, ['Ajo', 'Pan 1'])

  // 5
  await sinConexion(ana)
  await q.reload()
  await verMes(q, 'Diciembre 2026')
  await tocaPestana(q, 'Recetas')
  await verLaLista(q, ['Pan de ajo'])
  await delGrupo(q, 'Oficina').click()
  await verGrupo(q, 'Oficina')
  await expect(q.getByText('Casa')).toHaveCount(0)

  // 6
  await abreElLink(beto.page, linkOficina)
  await expect(confirmacion(beto.page)).toContainText('Vas a dejar «Casa» y pasar a «Oficina». ¿Seguro?')
  await expect(confirmacion(beto.page)).toContainText(aviso_borrado('Casa', 'pasás a «Oficina»'))
  await confirma(beto.page)
  await verGrupo(beto.page, 'Oficina')
  await tocaPestana(beto.page, 'Calendario')
  await verDiaEnElMes(beto.page, 17, { almuerzo: ['Pan de ajo'] })
  await esperaLosDatos(beto.page)
  await sinConexion(beto)
  await beto.page.reload()
  await verMes(beto.page, 'Diciembre 2026')
  await verDiaEnElMes(beto.page, 17, { almuerzo: ['Pan de ajo'] })
  await tocaPestana(beto.page, 'Recetas')
  await verLaLista(beto.page, ['Pan de ajo'])
  await expect(beto.page.getByText('Casa')).toHaveCount(0)

  await cierra(ana, ana2, beto, caro)
})

test('Flujo 13: al volver la conexión con la app abierta', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page
  const b = beto.page

  // 1
  await receta(p, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Cebolla (300 g)'])
  await receta(p, 'Tortilla', ['Huevos (3)', 'Papa (1 kg)'])
  await agrega(p, d(17), 'almuerzo', 'Tarta de zapallo')
  await tocaPestana(p, 'Calendario')
  await vuelveAlMes(p, 'Diciembre 2026')
  const caro = await celularConReloj(browser)
  await abreYEntra(caro.page, 'Caro')
  await verSinGrupo(caro.page)

  // 2
  await sinConexion(ana)

  // 3
  await agrega(b, d(17), 'cena', 'Tortilla')
  await receta(b, 'Milanesas')
  await abreGrupo(b, 'Casa')
  const anterior = await b.getByTestId('link').innerText()
  await b.getByRole('button', { name: 'Nuevo link' }).click()
  await expect(b.getByTestId('link')).not.toHaveText(anterior)
  const nuevo = await copiaElLink(b)
  await abreElLink(caro.page, nuevo)
  await verGrupo(caro.page, 'Casa')

  // 4
  await dejaPasar(p)
  await verDiaEnElMes(p, 17, { almuerzo: ['Tarta de zapallo'] })

  // 5
  await conConexion(ana)
  await sinAviso(p)
  await verDiaEnElMes(p, 17, { almuerzo: ['Tarta de zapallo'], cena: ['Tortilla'] }, FRIO)
  await abreLaListaDeRecetas(p)
  await verLaLista(p, ['Milanesas', 'Tarta de zapallo', 'Tortilla'])
  await abreCompras(p)
  await verLista(p, ['Cebolla 300 g', 'Huevos 3', 'Papa 1 kg', 'Zapallo 1 kg'])
  await delGrupo(p, 'Casa').click()
  await verGrupo(p, 'Casa')
  await verMiembros(p, ['Ana', 'Beto', 'Caro'])
  await expect(p.getByTestId('link')).toHaveText(nuevo)

  await cierra(ana, beto, caro)
})

test('Flujo 14: una conexión lenta', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)

  // 1
  await receta(ana.page, 'Tarta de zapallo')
  await receta(ana.page, 'Tortilla')
  await agrega(ana.page, d(17), 'almuerzo', 'Tarta de zapallo')
  await recargaConConexion(ana.page)
  await cierraLaApp(ana)

  // 2
  await agrega(beto.page, d(17), 'cena', 'Tortilla')

  // 3
  await conexionLenta(ana)
  const q = await abreLaApp(ana)
  await verDiaEnElMes(q, 17, { almuerzo: ['Tarta de zapallo'] }, { timeout: 2000 })
  await sinCargando(q)
  await sinAviso(q)

  // 4
  await verDiaEnElMes(q, 17, { almuerzo: ['Tarta de zapallo'], cena: ['Tortilla'] }, { timeout: 60_000 })
  await sinAviso(q)
  await expect(q.getByRole('alert')).toHaveCount(0)

  // 5
  await abreElDia(q, dia(2026, 12, 18))
  await buscadorDe(q, 'almuerzo').fill('Tortilla')
  const resultado = q.locator('.comida', { has: q.getByRole('heading', { name: 'Almuerzo', level: 3, exact: true }) }).locator('.resultados ul.sugerencias button').filter({ hasText: /^Tortilla$/ })
  await resultado.click()
  await expect(resultado).toHaveCount(0)
  await expect(q.getByRole('alert')).toHaveCount(0)
  await verComida(q, 'almuerzo', ['Tortilla'], { timeout: 60_000 })
  await expect(q.getByRole('alert')).toHaveCount(0)
  await abreElDia(beto.page, dia(2026, 12, 18))
  await verComida(beto.page, 'almuerzo', ['Tortilla'], FRIO)

  await cierra(ana, beto)
})

test('El aviso de arriba y lo apagado, en 360 px y en pantalla ancha: se lee, no tapa nada y no hay desborde', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page
  await receta(p, 'Tarta de zapallo', ['Zapallo (1 kg)', 'Cebolla (300 g)', 'Huevos (2)'], '4')
  await agrega(p, d(17), 'almuerzo', 'Tarta de zapallo')
  await sinConexion(ana)
  const pantallas: Array<[string, () => Promise<void>, () => ReturnType<Page['locator']>]> = [
    ['calendario', async () => { await tocaPestana(p, 'Calendario'); await vuelveAlMes(p) }, () => p.locator('.mes-encabezado')],
    ['dia', async () => { await abreElDia(p, D17) }, () => detalle(p).locator('h2')],
    ['recetas', async () => { await abreLaListaDeRecetas(p) }, () => buscador(p)],
    ['receta', async () => { await abre(p, 'Tarta de zapallo') }, () => encabezado(p, 'Tarta de zapallo')],
    ['compras', async () => { await abreCompras(p) }, () => seccion(p).getByRole('group', { name: 'Rango' })],
    ['grupo', async () => { await delGrupo(p, 'Casa').click(); await verGrupo(p, 'Casa') }, () => p.getByRole('heading', { name: 'Casa', level: 2 })],
  ]
  for (const [ancho, alto] of [[360, 740], [ANCHA.width, ANCHA.height]]) {
    await p.setViewportSize({ width: ancho, height: alto })
    for (const [nombre, ir, contenido] of pantallas) {
      await ir()
      await p.evaluate(() => window.scrollTo(0, 0))
      await verAviso(p)
      await p.screenshot({ path: `tmp/capturas/${nombre}-${ancho}.png` })
      await avisoSeLee(p)
      await verAvisoEntero(p, contenido())
    }
  }
  await cierra(ana, beto)
})
