import { expect, test, type Locator, type Page } from '@playwright/test'
import { limpiarLaBase } from './ayuda'
import {
  anotaElLugar, bajaAlMedio, bajaAlFinal, botonDeReceta, botonEditar, botonVolver, buscador, casaConMuchasRecetas, cierra, encabezado, esEntero, hoyEnElMes,
  maximo, nombreDeReceta, ponePantallaAncha, ponePantallaAngosta, pregunta, recetasDeLaLista, seVeDesdeArriba, tabPasaALoQueSigue, tituloDeLaLista, tocaPestana, atras,
  celularConReloj, anaYBetoEnCasa, atrasHastaSalir, atrasHastaSalirConCargas, type VistaConCarga, casillaDe, irA, nombreDeIngrediente, veDondeEstabaOLoMasAbajo, FRIO, juntoA, abreElDia, d, detalle, noSeMovio, saleDeLaApp, tituloDelDia, bajaALaMitad, botonDelDia, captura, diasDelMes, fechasDelRango, itemsDeCompras, tocaFlecha, tocaRango, verElegido, verMes, verEntero, verFoco, veDondeEstaba, y, queSeVe, type Equipo,
} from './no-perder-el-lugar-ayuda'
import { abreLaListaDeRecetas, agregaRecetaYVuelveAlCalendario, buscadorDe, comida, cruzDe, crearDe, personasDe, recetasDe, resultadosDe, verComida } from './calendario-ayuda'
import { RECETA_BORRADA, mas, campoNombre, campoPorciones, cancelarForm, campoNota, DESCARTAR, ERROR_CANTIDAD, ERROR_NOMBRE_VACIO, ERROR_PORCIONES, filas, indiceDeFila, ingCantidad, guardar, preguntaBorrar, tocaEditar, verReceta } from './recetas-ayuda'
import { abreYEntra, abreElGrupo, copiaElLink, creaGrupo, entra, verSinGrupo, ACCION_FALLIDA, confirma, confirmacion, sacarJuntoA, verGrupo, verMiembros, type Celular } from './ayuda'
import { conexionLenta, conexionNormal, corteSinAviso, vuelveLaSenal } from './sin-conexion-ayuda'
import { agrega, seccion } from './compras-ayuda'

const CALENDARIO = 'calendario: Diciembre 2026'
test.beforeEach(limpiarLaBase)
test.use({ actionTimeout: 15_000 })
test.setTimeout(600_000)

const lugarDeLaLista = (p: Page) => anotaElLugar(p, recetasDeLaLista(p))

test('Flujo 1: la lista de Recetas queda donde estaba', async ({ browser }) => {
  const { ana, beto }: Equipo = await casaConMuchasRecetas(browser)
  const p = ana.page

  // 1
  await verEntero(p, hoyEnElMes(p))
  expect(await y(p), 'el Calendario está desplazado hasta hoy').toBeGreaterThan(0)
  await tocaPestana(p, 'Recetas')
  await seVeDesdeArriba(p, buscador(p))

  // 2 a 4 (angosta y ancha)
  async function pasos2a4(abierta: string, siguiente: string, angosta: boolean) {
    await bajaAlMedio(p, botonDeReceta(p, abierta))
    const lugar = await lugarDeLaLista(p)
    await botonDeReceta(p, abierta).click()
    await seVeDesdeArriba(p, encabezado(p, abierta))
    await verFoco(encabezado(p, abierta))
    if (angosta) await tabPasaALoQueSigue(p, encabezado(p, abierta))
    // 3
    await botonVolver(p).click()
    await veDondeEstaba(p, lugar, recetasDeLaLista(p))
    await verFoco(botonDeReceta(p, abierta))
    await captura(p, 'f1-lista-al-volver')
    // 4
    await botonDeReceta(p, siguiente).click()
    await expect(encabezado(p, siguiente)).toBeVisible()
    await atras(p)
    await veDondeEstaba(p, lugar, recetasDeLaLista(p))
    await verFoco(botonDeReceta(p, siguiente))
  }
  await pasos2a4('Receta 30', 'Receta 31', true)

  // 5
  await buscador(p).fill('3')
  const con3 = ['Receta 01', 'Receta 03', 'Receta 13', 'Receta 23', ...Array.from({ length: 10 }, (_, i) => nombreDeReceta(30 + i)), 'Receta 43']
  await expect(recetasDeLaLista(p)).toHaveText(con3)
  await bajaAlFinal(p)
  const lugar5 = await lugarDeLaLista(p)
  expect(lugar5.y, 'la lista filtrada se desplaza').toBeGreaterThan(0)
  await botonDeReceta(p, 'Receta 38').click()
  await expect(encabezado(p, 'Receta 38')).toBeVisible()
  await botonVolver(p).click()
  await expect(buscador(p)).toHaveValue('3')
  await expect(recetasDeLaLista(p)).toHaveText(con3)
  await veDondeEstaba(p, lugar5, recetasDeLaLista(p))

  // 6
  await botonDeReceta(p, 'Receta 35').click()
  await tocaEditar(p)
  await campoNota(p).fill('Al horno')
  await guardar(p).click()
  await verReceta(p, { nombre: 'Receta 35', nota: 'Al horno' })
  await verFoco(botonEditar(p))
  await botonVolver(p).click()
  await expect(buscador(p)).toHaveValue('3')
  await veDondeEstaba(p, lugar5, recetasDeLaLista(p))

  // 7
  await botonDeReceta(p, 'Receta 39').click()
  await expect(encabezado(p, 'Receta 39')).toBeVisible()
  await p.getByRole('button', { name: 'Borrar', exact: true }).click()
  await expect(pregunta(p)).toContainText(preguntaBorrar('Receta 39'))
  await verEntero(p, pregunta(p))
  await confirma(p)
  await expect(buscador(p)).toHaveValue('3')
  await expect(recetasDeLaLista(p)).toHaveText(con3.filter((n) => n !== 'Receta 39'))
  await expect.poll(async () => Math.abs((await y(p)) - Math.min(lugar5.y, await maximo(p)))).toBeLessThanOrEqual(2)
  await verFoco(tituloDeLaLista(p))

  // 8
  await buscador(p).fill('')
  await ponePantallaAncha(p)
  await pasos2a4('Receta 40', 'Receta 41', false)
  await ponePantallaAngosta(p)
  await cierra(ana, beto)
})

test('Flujo 2: cada pestaña recuerda a qué altura quedó', async ({ browser }) => {
  const { ana, beto } = await casaConMuchasRecetas(browser)
  const p = ana.page
  const dias = () => diasDelMes(p)

  async function recorrido(angosta: boolean) {
    // 1
    if (!angosta) await tocaPestana(p, 'Calendario')
    await verMes(p, 'Diciembre 2026')
    await verEntero(p, hoyEnElMes(p))
    const calendario0 = await anotaElLugar(p, dias())
    if (angosta) expect(calendario0.y, 'los días anteriores quedan arriba').toBeGreaterThan(0)
    // 2
    await tocaPestana(p, 'Compras')
    await seVeDesdeArriba(p, seccion(p).getByRole('group', { name: 'Rango' }))
    await verEntero(p, fechasDelRango(p))
    await expect(fechasDelRango(p)).toHaveText('Del 13 al 19 de diciembre')
    // 3
    await bajaAlFinal(p)
    const compras = await anotaElLugar(p, itemsDeCompras(p))
    await tocaPestana(p, 'Recetas')
    await seVeDesdeArriba(p, buscador(p))
    await bajaAlMedio(p, botonDeReceta(p, 'Receta 40'))
    const recetas = await lugarDeLaLista(p)
    // 4
    await tocaPestana(p, 'Calendario')
    await verMes(p, 'Diciembre 2026')
    await veDondeEstaba(p, calendario0, dias())
    await verEntero(p, hoyEnElMes(p))
    await bajaAlFinal(p)
    await verEntero(p, botonDelDia(p, 31))
    const calendario1 = await anotaElLugar(p, dias())
    // 5
    await tocaPestana(p, 'Compras')
    await verElegido(p, 'Esta semana')
    await veDondeEstaba(p, compras, itemsDeCompras(p))
    await tocaPestana(p, 'Recetas')
    await veDondeEstaba(p, recetas, recetasDeLaLista(p))
    await tocaPestana(p, 'Calendario')
    await veDondeEstaba(p, calendario1, dias())
    await verEntero(p, botonDelDia(p, 31))
    return calendario0
  }

  const calendario0 = await recorrido(true)

  // 6
  await tocaFlecha(p, '▶')
  await verMes(p, 'Enero 2027')
  await tocaFlecha(p, '◀')
  await verMes(p, 'Diciembre 2026')
  await verEntero(p, hoyEnElMes(p))
  expect(await y(p), 'los días anteriores quedan arriba').toBeGreaterThan(0)
  await veDondeEstaba(p, calendario0, dias())

  // 7
  await tocaPestana(p, 'Compras')
  await tocaRango(p, 'Este mes')
  await bajaALaMitad(p)
  const mes = await anotaElLugar(p, itemsDeCompras(p))
  expect(mes.y).toBeGreaterThan(0)
  await tocaPestana(p, 'Recetas')
  await tocaPestana(p, 'Compras')
  await verElegido(p, 'Este mes')
  await veDondeEstaba(p, mes, itemsDeCompras(p))

  // 8
  await p.reload()
  await verMes(p, 'Diciembre 2026')
  await verEntero(p, hoyEnElMes(p))
  await tocaPestana(p, 'Compras')
  await verElegido(p, 'Esta semana')
  await seVeDesdeArriba(p, seccion(p).getByRole('group', { name: 'Rango' }))
  await tocaPestana(p, 'Recetas')
  await seVeDesdeArriba(p, buscador(p))

  // 9
  await ponePantallaAncha(p)
  await recorrido(false)
  await ponePantallaAngosta(p)
  await cierra(ana, beto)
})

const resultadosEnteros = (p: Page): Promise<number> =>
  p.evaluate(() => {
    const panel = document.querySelector('.resultados')!.getBoundingClientRect()
    return Array.from(document.querySelectorAll('.resultados ul.sugerencias button')).filter((b) => {
      const r = b.getBoundingClientRect()
      return r.top >= panel.top - 1 && r.bottom <= panel.bottom + 1
    }).length
  })

/** El elemento está en la pantalla y nada lo tapa en su centro. */
const sinTapar = (p: Page, loc: Locator): Promise<boolean> =>
  loc.evaluate((el) => {
    const r = el.getBoundingClientRect()
    const arriba = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    return !!arriba && (arriba === el || el.contains(arriba))
  })

/** Pasos 3 y 4 del flujo 3: el buscador del almuerzo del 17 con todos los resultados. */
async function buscadorConResultados(p: Page, tocaLaUltima = false): Promise<void> {
  await abreElDia(p, d(17))
  const panel = comida(p, 'almuerzo').locator('.resultados')
  const alto = await y(p)
  await buscadorDe(p, 'almuerzo').click()
  await expect(resultadosDe(p, 'almuerzo').first()).toBeVisible()
  await noSeMovio(p, alto)
  const enteros = await resultadosEnteros(p)
  expect(enteros, 'unas seis recetas a la vista').toBeGreaterThanOrEqual(4)
  expect(enteros, 'unas seis recetas a la vista').toBeLessThanOrEqual(8)
  expect(await resultadosDe(p, 'almuerzo').count(), 'el resto se desliza adentro').toBeGreaterThan(enteros)
  const caja = (await panel.boundingBox())!
  await p.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2)
  // la rueda lleva hasta el final del panel: la última receta queda entera dentro del panel y la pantalla no se mueve
  await p.mouse.wheel(0, 100_000)
  await expect.poll(() => panel.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop), { message: 'el panel llega al final' }).toBeLessThanOrEqual(2)
  expect(await panel.evaluate((el) => el.scrollTop), 'el panel se desliza').toBeGreaterThan(0)
  const ultima = resultadosDe(p, 'almuerzo').last()
  const dentro = async () => {
    const [r, c] = [(await ultima.boundingBox())!, (await panel.boundingBox())!]
    return r.y >= c.y - 0.5 && r.y + r.height <= c.y + c.height + 0.5
  }
  expect(await dentro(), 'la última receta queda entera dentro del panel').toBe(true)
  await noSeMovio(p, alto)
  await captura(p, 'f3-buscador-del-dia')
  // 4
  const almuerzo = (await buscadorDe(p, 'almuerzo').boundingBox())!
  const cena = (await buscadorDe(p, 'cena').boundingBox())!
  expect(cena.y - almuerzo.y, 'la cena queda a menos de media pantalla').toBeLessThan(p.viewportSize()!.height / 2)
  const lista = (await panel.boundingBox())!
  for (const debajo of [personasDe(p, 'almuerzo'), buscadorDe(p, 'cena'), recetasDe(p, 'cena').first(), personasDe(p, 'cena')]) {
    await expect(debajo).toBeVisible()
    const c = (await debajo.boundingBox())!
    expect(c.y, 'sigue debajo de la lista').toBeGreaterThanOrEqual(lista.y + lista.height - 0.5)
  }
  await expect(recetasDe(p, 'cena')).toHaveText(['Receta 02✕'.replace('✕', '')])
  for (const campo of [personasDe(p, 'almuerzo'), buscadorDe(p, 'cena'), recetasDe(p, 'cena').first()]) {
    if (await esEntero(p, campo)) expect(await sinTapar(p, campo), 'nada lo tapa').toBe(true)
  }
  // con teclado: Tab llega a los resultados que están fuera de la vista
  await panel.evaluate((el) => { el.scrollTop = 0 })
  await buscadorDe(p, 'almuerzo').focus()
  const nombreUltima = ((await ultima.textContent()) ?? '').trim()
  let llego = false
  for (let i = 0; i < 80 && !llego; i++) {
    await p.keyboard.press('Tab')
    llego = await p.evaluate((n) => document.activeElement?.textContent?.trim() === n && !!document.activeElement.closest('.resultados'), nombreUltima)
  }
  expect(llego, 'Tab llega a la última receta').toBe(true)
  expect(await dentro(), 'al llegar con Tab la última receta se ve entera dentro del panel').toBe(true)
  await panel.evaluate((el) => { el.scrollTop = 0 })
  await buscadorDe(p, 'almuerzo').focus()
  if (tocaLaUltima) {
    await p.mouse.wheel(0, 100_000)
    await expect.poll(() => dentro()).toBe(true)
    await ultima.click()
    await expect(recetasDe(p, 'almuerzo').filter({ hasText: nombreUltima })).toHaveCount(1)
  }
}

test('Flujo 3: el día, el mes y el buscador del día', async ({ browser }) => {
  const { ana, beto } = await casaConMuchasRecetas(browser)
  const p = ana.page
  const dias = () => diasDelMes(p)
  const titulo27 = () => detalle(p).getByRole('heading', { name: tituloDelDia(d(27)), level: 2, exact: true })
  const titulo17 = () => detalle(p).getByRole('heading', { name: tituloDelDia(d(17)), level: 2, exact: true })

  // 1
  await bajaAlMedio(p, botonDelDia(p, 27))
  const mes27 = await anotaElLugar(p, dias())
  await botonDelDia(p, 27).click()
  await seVeDesdeArriba(p, titulo27())
  await verFoco(titulo27())

  // 2
  await botonVolver(p).click()
  await verMes(p, 'Diciembre 2026')
  await veDondeEstaba(p, mes27, dias())
  await verFoco(botonDelDia(p, 27))
  await botonDelDia(p, 27).click()
  await expect(titulo27()).toBeVisible()
  await atras(p)
  await verMes(p, 'Diciembre 2026')
  await veDondeEstaba(p, mes27, dias())
  await verFoco(botonDelDia(p, 27))

  // 3 y 4
  await bajaAlMedio(p, botonDelDia(p, 17))
  const mes17 = await anotaElLugar(p, dias())
  await buscadorConResultados(p)
  // 5
  await expect(titulo17()).toBeVisible()
  const alto5 = await y(p)
  await p.keyboard.press('Escape')
  await expect(resultadosDe(p, 'almuerzo')).toHaveCount(0)
  await verFoco(buscadorDe(p, 'almuerzo'))
  await noSeMovio(p, alto5)
  await buscadorDe(p, 'almuerzo').click()
  await buscadorDe(p, 'almuerzo').fill('receta')
  await expect(resultadosDe(p, 'almuerzo').first()).toBeVisible()
  await atras(p)
  await expect(resultadosDe(p, 'almuerzo')).toHaveCount(0)
  await expect(titulo17()).toBeVisible()
  await verFoco(buscadorDe(p, 'almuerzo'))
  await noSeMovio(p, alto5)

  // 6
  const recetasDelDia = detalle(p).locator('.recetas-de-la-comida .receta')
  const receta02 = comida(p, 'cena').getByRole('button', { name: 'Receta 02', exact: true })
  await bajaAlMedio(p, receta02)
  const dia17 = await anotaElLugar(p, recetasDelDia)
  await receta02.click()
  await seVeDesdeArriba(p, encabezado(p, 'Receta 02'))
  await verFoco(encabezado(p, 'Receta 02'))
  await botonVolver(p).click()
  await expect(titulo17()).toBeVisible()
  await veDondeEstaba(p, dia17, recetasDelDia)
  await verFoco(receta02)
  await receta02.click()
  await expect(encabezado(p, 'Receta 02')).toBeVisible()
  await atras(p)
  await expect(titulo17()).toBeVisible()
  await veDondeEstaba(p, dia17, recetasDelDia)
  await verFoco(receta02)

  // 7
  await buscadorDe(p, 'cena').fill('Milanesas')
  await crearDe(p, 'cena').click()
  await expect(encabezado(p, 'Agregar receta')).toBeVisible()
  await seVeDesdeArriba(p, campoNombre(p))
  await verFoco(campoNombre(p))
  await expect(campoNombre(p)).toHaveValue('Milanesas')
  await cancelarForm(p).click()
  await expect(titulo17()).toBeVisible()
  await veDondeEstaba(p, dia17, recetasDelDia)
  await expect(detalle(p).getByText('Milanesas')).toHaveCount(0)
  await expect(buscadorDe(p, 'cena')).toHaveValue('')
  await expect(resultadosDe(p, 'cena')).toHaveCount(0)
  await verFoco(titulo17())

  // 8
  await buscadorDe(p, 'cena').fill('Milanesas')
  await crearDe(p, 'cena').click()
  await guardar(p).click()
  await expect(titulo17()).toBeVisible()
  await verComida(p, 'cena', ['Receta 02', 'Milanesas'])
  await veDondeEstaba(p, dia17, recetasDelDia)

  // 9
  await atras(p)
  await verMes(p, 'Diciembre 2026')
  await veDondeEstaba(p, mes17, dias())
  await verFoco(botonDelDia(p, 17))
  await atras(p)
  await saleDeLaApp(p)

  // 10
  await p.goto('/')
  await verMes(p, 'Diciembre 2026')
  await ponePantallaAncha(p)
  await bajaAlFinal(p)
  const grilla = await anotaElLugar(p, dias())
  await botonDelDia(p, 31).click()
  await seVeDesdeArriba(p, detalle(p).getByRole('heading', { name: tituloDelDia(d(31)), level: 2, exact: true }))
  await botonVolver(p).click()
  await veDondeEstaba(p, grilla, dias())
  await verFoco(botonDelDia(p, 31))
  await botonDelDia(p, 31).click()
  await expect(detalle(p)).toBeVisible()
  await atras(p)
  await verMes(p, 'Diciembre 2026')
  await veDondeEstaba(p, grilla, dias())
  await verFoco(botonDelDia(p, 31))
  await abreElDia(p, d(17))
  await cruzDe(p, 'cena', 'Milanesas').click()
  await verComida(p, 'cena', ['Receta 02'])
  await buscadorConResultados(p, true)
  await ponePantallaAngosta(p)
  await cierra(ana, beto)
})

test('Flujo 4: el formulario de receta: preguntas y errores a la vista', async ({ browser }) => {
  const { ana, beto } = await casaConMuchasRecetas(browser)
  const p = ana.page
  const respuesta = (nombre: 'Cancelar' | 'Confirmar') => pregunta(p).getByRole('button', { name: nombre, exact: true })
  const sigueEnElFormulario = async (nota: string) => {
    await expect(encabezado(p, 'Editar receta')).toBeVisible()
    await expect(campoNota(p)).toHaveValue(nota)
    await expect(pregunta(p)).toHaveCount(0)
  }

  // 1
  await tocaPestana(p, 'Recetas')
  await botonDeReceta(p, 'Receta 01').click()
  await expect(encabezado(p, 'Receta 01')).toBeVisible()
  await botonEditar(p).click()
  await expect(encabezado(p, 'Editar receta')).toBeVisible()
  await seVeDesdeArriba(p, campoNombre(p))
  await verFoco(campoNombre(p))

  async function paso2(nota = 'Al horno') {
    await bajaAlFinal(p)
    await campoNota(p).fill(nota)
    const alto = await y(p)
    await cancelarForm(p).click()
    await expect(pregunta(p)).toContainText(DESCARTAR)
    await verEntero(p, pregunta(p))
    await noSeMovio(p, alto)
    await captura(p, 'f4-descartar')
    await respuesta('Cancelar').click()
    await sigueEnElFormulario(nota)
    await noSeMovio(p, alto)
    return alto
  }
  const alto2 = await paso2()

  // 3
  await atras(p)
  await expect(pregunta(p)).toContainText(DESCARTAR)
  await verEntero(p, pregunta(p))
  await noSeMovio(p, alto2)
  await atras(p)
  await sigueEnElFormulario('Al horno')
  await atras(p)
  await expect(pregunta(p)).toContainText(DESCARTAR)
  await respuesta('Confirmar').click()
  await verReceta(p, { nombre: 'Receta 01', nota: null })
  await verFoco(botonEditar(p))

  // 4
  await botonEditar(p).click()
  await expect(encabezado(p, 'Editar receta')).toBeVisible()
  await atras(p)
  await verReceta(p, { nombre: 'Receta 01' })
  await expect(pregunta(p)).toHaveCount(0)

  async function paso5() {
    await botonEditar(p).click()
    await expect(encabezado(p, 'Editar receta')).toBeVisible()
    await campoNombre(p).fill('')
    await bajaAlFinal(p)
    await campoPorciones(p).fill('0')
    await guardar(p).click()
    await verEntero(p, campoNombre(p))
    await verEntero(p, p.getByText(ERROR_NOMBRE_VACIO, { exact: true }))
    await verFoco(campoNombre(p))
    await captura(p, 'f4-guardar-con-errores')
    await bajaAlFinal(p)
    await verEntero(p, p.getByText(ERROR_PORCIONES, { exact: true }))
    await juntoA(p, p.getByText(ERROR_PORCIONES, { exact: true }), campoPorciones(p))
  }
  await paso5()

  // 6
  await campoNombre(p).fill('Receta 01')
  const fila25 = await indiceDeFila(p, 'Ingrediente 25')
  await ingCantidad(p, fila25).fill('mucho')
  await bajaAlFinal(p)
  await guardar(p).click()
  await verEntero(p, ingCantidad(p, fila25))
  await verEntero(p, filas(p).nth(fila25).getByText(ERROR_CANTIDAD, { exact: true }))
  await verFoco(ingCantidad(p, fila25))
  await juntoA(p, p.getByText(ERROR_PORCIONES, { exact: true }), campoPorciones(p), { aLaVista: false })

  // 7
  await ingCantidad(p, fila25).fill('1')
  await campoPorciones(p).fill('')
  await corteSinAviso(ana)
  await bajaAlFinal(p)
  const alto7 = await y(p)
  await guardar(p).click()
  await expect(p.getByText(ACCION_FALLIDA, { exact: true })).toBeVisible()
  await verEntero(p, p.getByText(ACCION_FALLIDA, { exact: true }))
  await noSeMovio(p, alto7)
  await vuelveLaSenal(ana)

  // 8
  await conexionLenta(ana)
  await campoNota(p).fill('Al horno')
  await guardar(p).click()
  await atras(p)
  await expect(encabezado(p, 'Editar receta')).toBeVisible()
  await expect(guardar(p)).toBeDisabled()
  await expect(cancelarForm(p)).toBeDisabled()
  await expect(pregunta(p)).toHaveCount(0)
  await verReceta(p, { nombre: 'Receta 01', nota: 'Al horno' }, { timeout: 30_000 })
  await conexionNormal(ana)

  // 9
  async function paso9() {
    await bajaAlFinal(p)
    const alto = await y(p)
    await p.getByRole('button', { name: 'Borrar', exact: true }).click()
    await expect(pregunta(p)).toContainText(preguntaBorrar('Receta 01'))
    await verEntero(p, pregunta(p))
    await verEntero(p, respuesta('Cancelar'))
    await verEntero(p, respuesta('Confirmar'))
    await noSeMovio(p, alto)
    await atras(p)
    await expect(pregunta(p)).toHaveCount(0)
    await verReceta(p, { nombre: 'Receta 01' })
  }
  await paso9()
  await botonVolver(p).click()
  await expect(botonDeReceta(p, 'Receta 01')).toBeVisible()

  // 10
  await ponePantallaAncha(p)
  await botonDeReceta(p, 'Receta 01').click()
  await botonEditar(p).click()
  await expect(encabezado(p, 'Editar receta')).toBeVisible()
  await paso2('Con papas')
  await cancelarForm(p).click()
  await respuesta('Confirmar').click()
  await verReceta(p, { nombre: 'Receta 01', nota: 'Al horno' })
  await paso5()
  await cancelarForm(p).click()
  await respuesta('Confirmar').click()
  await verReceta(p, { nombre: 'Receta 01' })
  await paso9()
  await ponePantallaAngosta(p)

  // 11
  await botonVolver(p).click()
  await botonDeReceta(p, 'Receta 01').click()
  await botonEditar(p).click()
  await expect(encabezado(p, 'Editar receta')).toBeVisible()
  await campoNota(p).fill('')
  await campoNota(p).pressSequentially('Con papas')
  for (let i = 0; i < 8; i++) await p.goBack()
  await p.waitForTimeout(500)
  expect(p.url(), 'sigue en la app').not.toBe('about:blank')
  const quedo = await queSeVe(p)
  expect(quedo === 'formulario: Editar receta' || quedo.startsWith('pregunta'), `ve el formulario o su pregunta (vio: ${quedo})`).toBe(true)
  await expect(campoNota(p)).toHaveValue('Con papas')
  await cierra(ana, beto)
})

async function betoBorra(beto: Celular, nombre: string): Promise<void> {
  const b = beto.page
  await tocaPestana(b, 'Recetas')
  await botonDeReceta(b, nombre).click()
  await expect(encabezado(b, nombre)).toBeVisible()
  await b.getByRole('button', { name: 'Borrar', exact: true }).click()
  await expect(pregunta(b)).toContainText(preguntaBorrar(nombre))
  await confirma(b)
  await expect(buscador(b)).toBeVisible()
  await expect(botonDeReceta(b, nombre)).toHaveCount(0)
}

test('Flujo 5: «Esta receta se borró.» al volver', async ({ browser }) => {
  const { ana, beto } = await casaConMuchasRecetas(browser)
  const p = ana.page
  const borrada = p.getByText(RECETA_BORRADA, { exact: true })

  // 1
  await tocaPestana(p, 'Recetas')
  await bajaAlMedio(p, botonDeReceta(p, 'Receta 40'))
  const lista = await lugarDeLaLista(p)
  await botonDeReceta(p, 'Receta 40').click()
  await expect(encabezado(p, 'Receta 40')).toBeVisible()

  // 2
  await betoBorra(beto, 'Receta 40')
  await expect(buscador(p)).toBeVisible(FRIO)
  await expect(botonDeReceta(p, 'Receta 40')).toHaveCount(0)
  await veDondeEstabaOLoMasAbajo(p, lista, recetasDeLaLista(p))
  await verEntero(p, borrada)
  await verFoco(tituloDeLaLista(p))

  // 3
  await abreElDia(p, d(17))
  const receta02 = comida(p, 'cena').getByRole('button', { name: 'Receta 02', exact: true })
  const recetasDelDia = detalle(p).locator('.recetas-de-la-comida .receta')
  await bajaAlMedio(p, receta02)
  const dia = await anotaElLugar(p, recetasDelDia)
  await receta02.click()
  await expect(encabezado(p, 'Receta 02')).toBeVisible()
  await betoBorra(beto, 'Receta 02')
  const titulo17 = detalle(p).getByRole('heading', { name: tituloDelDia(d(17)), level: 2, exact: true })
  await expect(titulo17).toBeVisible(FRIO)
  await verComida(p, 'cena', [])
  await veDondeEstaba(p, dia, recetasDelDia)
  await verEntero(p, borrada)
  await verFoco(titulo17)

  // 4
  await tocaPestana(p, 'Recetas')
  await abreLaListaDeRecetas(p)
  await bajaAlMedio(p, botonDeReceta(p, 'Receta 41'))
  const lista41 = await lugarDeLaLista(p)
  await botonDeReceta(p, 'Receta 41').click()
  await botonEditar(p).click()
  await expect(encabezado(p, 'Editar receta')).toBeVisible()
  await bajaAlFinal(p)
  await campoNota(p).fill('Al horno')
  await betoBorra(beto, 'Receta 41')
  await expect(buscador(p)).toBeVisible(FRIO)
  await expect(botonDeReceta(p, 'Receta 41')).toHaveCount(0)
  await veDondeEstabaOLoMasAbajo(p, lista41, recetasDeLaLista(p))
  await verEntero(p, borrada)
  await cierra(ana, beto)
})

test('Flujo 6: tildar en Compras no mueve la pantalla', async ({ browser }) => {
  const { ana, beto } = await casaConMuchasRecetas(browser)
  const p = ana.page
  const item = (n: number) => itemsDeCompras(p).filter({ has: p.locator('.texto-del-item', { hasText: new RegExp(`^${nombreDeIngrediente(n)}( |$)`) }) })
  const casilla = (n: number) => casillaDe(p, nombreDeIngrediente(n))
  const textos = async () => (await itemsDeCompras(p).locator('.texto-del-item').allTextContents()).map((t) => t.replace(/ 1$/, ''))
  const yDe = async (n: number) => (await item(n).boundingBox())!.y
  const vaAlFinal = async (n: number) => expect.poll(async () => (await textos()).at(-1)).toBe(nombreDeIngrediente(n))

  async function pasos1a3(n: number) {
    // 1
    await tocaPestana(p, 'Compras')
    await verElegido(p, 'Esta semana')
    expect(await itemsDeCompras(p).count(), 'más de 30 ítems').toBeGreaterThanOrEqual(30)
    await bajaAlMedio(p, item(n))
    const alto = await y(p)
    const antes = { menos: await yDe(n - 1), este: await yDe(n) }
    const lugarEnLaLista = (await textos()).indexOf(nombreDeIngrediente(n))
    // 2
    await casilla(n).click()
    await expect(item(n)).toHaveClass(/tildado/)
    await vaAlFinal(n)
    expect(await item(n).locator('.texto-del-item').evaluate((el) => getComputedStyle(el).textDecorationLine)).toContain('line-through')
    await noSeMovio(p, alto)
    expect(Math.abs((await yDe(n - 1)) - antes.menos), 'el anterior sigue donde estaba').toBeLessThanOrEqual(2)
    expect(Math.abs((await yDe(n + 1)) - antes.este), 'el siguiente ocupa el lugar que dejó').toBeLessThanOrEqual(2)
    await verEntero(p, item(n - 1))
    await verEntero(p, item(n + 1))
    await verFoco(casilla(n))
    // 3
    await p.keyboard.press('Space')
    await expect(item(n)).not.toHaveClass(/tildado/)
    expect((await textos()).indexOf(nombreDeIngrediente(n)), 'vuelve a su lugar').toBe(lugarEnLaLista)
    await noSeMovio(p, alto)
    expect(Math.abs((await yDe(n)) - antes.este)).toBeLessThanOrEqual(2)
    await verFoco(casilla(n))
    return alto
  }
  await pasos1a3(15)
  await tabPasaALoQueSigue(p, casilla(15))
  await bajaAlMedio(p, item(15))

  // 4
  for (const n of [16, 17, 18]) {
    const antes = await y(p)
    await casilla(n).click()
    await expect(item(n)).toHaveClass(/tildado/)
    await noSeMovio(p, antes)
  }
  expect((await textos()).slice(-3).sort()).toEqual(['Ingrediente 16', 'Ingrediente 17', 'Ingrediente 18'])

  // 5
  await bajaAlFinal(p)
  const alto5 = await y(p)
  await casilla(17).click()
  await expect(item(17)).not.toHaveClass(/tildado/)
  const orden = await textos()
  expect(orden[orden.indexOf('Ingrediente 17') - 1], 'entre los sin tildar').toBe('Ingrediente 15')
  expect(orden[orden.indexOf('Ingrediente 17') + 1]).toBe('Ingrediente 19')
  await noSeMovio(p, alto5)

  // 6
  await bajaAlMedio(p, item(5))
  await conexionLenta(ana)
  const respuesta5 = p.waitForResponse((r) => r.url().includes('tildar_item'))
  await casilla(5).click()
  await irA(p, (await y(p)) + 500)
  const alto6 = await y(p)
  await respuesta5
  await expect(item(5)).toHaveClass(/tildado/)
  await noSeMovio(p, alto6)
  await conexionNormal(ana)

  // 7
  await bajaAlMedio(p, item(6))
  const alto7 = await y(p)
  await conexionLenta(ana)
  let respuestas = 0
  p.on('response', (r) => { if (r.url().includes('tildar_item')) respuestas++ })
  await casilla(6).click()
  await casilla(7).click()
  await expect.poll(() => respuestas, { timeout: 30_000 }).toBe(2)
  await expect(item(6)).toHaveClass(/tildado/)
  await expect(item(7)).toHaveClass(/tildado/)
  await verFoco(casilla(7))
  await noSeMovio(p, alto7)
  await conexionNormal(ana)

  // 8
  await ponePantallaAncha(p)
  await pasos1a3(20)
  await ponePantallaAngosta(p)
  await cierra(ana, beto)
})

const tocaCasa = async (p: Page) => {
  await p.locator('header.encabezado').getByRole('button', { name: 'Casa', exact: true }).click()
  await verGrupo(p, 'Casa')
}

test('Flujo 7: el atrás dentro de la app', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await agregaRecetaYVuelveAlCalendario(p, 'Tarta de zapallo')
  await agrega(p, d(17), 'almuerzo', 'Tarta de zapallo')
  await p.reload()
  await verMes(p, 'Diciembre 2026')

  // Cuenta las entradas que la app agrega al historial (history.pushState) en cada documento que se abre desde acá.
  await p.addInitScript(() => {
    const w = window as unknown as { __pushes: number }
    w.__pushes = 0
    const original = history.pushState.bind(history)
    history.pushState = (...args: Parameters<History['pushState']>) => {
      w.__pushes++
      original(...args)
    }
  })
  const pushes = () => p.evaluate(() => (window as unknown as { __pushes: number }).__pushes)

  // 2
  await atras(p)
  await saleDeLaApp(p)
  await p.goto('/')
  await verMes(p, 'Diciembre 2026')

  // 3
  await tocaFlecha(p, '◀', 2)
  await verMes(p, 'Octubre 2026')
  await tocaPestana(p, 'Compras')
  await tocaRango(p, 'Este mes')
  await tocaPestana(p, 'Recetas')
  await buscador(p).fill('tarta')
  await atras(p)
  await verMes(p, 'Octubre 2026')
  await atras(p)
  await saleDeLaApp(p)
  await p.goto('/')
  await verMes(p, 'Diciembre 2026')

  // 4
  await tocaPestana(p, 'Compras')
  await expect(seccion(p)).toBeVisible()
  await atras(p)
  await verMes(p, 'Diciembre 2026')
  await tocaPestana(p, 'Recetas')
  await tocaCasa(p)
  await atras(p)
  await expect(buscador(p)).toBeVisible()
  await tocaPestana(p, 'Compras')
  await tocaCasa(p)
  await atras(p)
  await expect(seccion(p)).toBeVisible()
  await tocaPestana(p, 'Calendario')
  await tocaCasa(p)
  await atras(p)
  await verMes(p, 'Diciembre 2026')

  // 5
  await abreElDia(p, d(17))
  await comida(p, 'almuerzo').getByRole('button', { name: 'Tarta de zapallo', exact: true }).click()
  await expect(encabezado(p, 'Tarta de zapallo')).toBeVisible()
  await botonEditar(p).click()
  await expect(encabezado(p, 'Editar receta')).toBeVisible()
  expect(await atrasHastaSalir(p)).toEqual(['receta: Tarta de zapallo', `detalle: ${tituloDelDia(d(17))}`, 'calendario: Diciembre 2026'])
  await p.goto('/')
  await verMes(p, 'Diciembre 2026')

  // 6
  await tocaPestana(p, 'Recetas')
  await mas(p).click()
  await expect(encabezado(p, 'Agregar receta')).toBeVisible()
  await atras(p)
  await expect(buscador(p)).toBeVisible()
  await botonDeReceta(p, 'Tarta de zapallo').click()
  await expect(encabezado(p, 'Tarta de zapallo')).toBeVisible()
  await atras(p)
  await expect(buscador(p)).toBeVisible()

  // 7
  await botonDeReceta(p, 'Tarta de zapallo').click()
  await p.getByRole('button', { name: 'Borrar', exact: true }).click()
  await expect(pregunta(p)).toContainText(preguntaBorrar('Tarta de zapallo'))
  await atras(p)
  await expect(pregunta(p)).toHaveCount(0)
  await expect(encabezado(p, 'Tarta de zapallo')).toBeVisible()
  await botonVolver(p).click()
  await expect(botonDeReceta(p, 'Tarta de zapallo')).toBeVisible()
  await tocaCasa(p)
  await p.getByRole('button', { name: 'Salir del grupo', exact: true }).click()
  await expect(confirmacion(p)).toBeVisible()
  await atras(p)
  await expect(confirmacion(p)).toHaveCount(0)
  await verGrupo(p, 'Casa')
  await sacarJuntoA(p, 'Beto').click()
  await expect(confirmacion(p)).toBeVisible()
  await atras(p)
  await expect(confirmacion(p)).toHaveCount(0)
  await verMiembros(p, ['Ana', 'Beto'])

  // 8
  await abreElDia(p, d(17))
  await buscadorDe(p, 'almuerzo').click()
  await buscadorDe(p, 'almuerzo').fill('Milanesas')
  await expect(crearDe(p, 'almuerzo')).toBeVisible()
  await atras(p)
  await expect(resultadosDe(p, 'almuerzo')).toHaveCount(0)
  await expect(crearDe(p, 'almuerzo')).toHaveCount(0)
  await expect(detalle(p).getByRole('heading', { name: tituloDelDia(d(17)), level: 2, exact: true })).toBeVisible()
  await verComida(p, 'almuerzo', ['Tarta de zapallo'])
  await verComida(p, 'cena', [])
  await atras(p)
  await verMes(p, 'Diciembre 2026')
  await tocaPestana(p, 'Recetas')
  await expect(recetasDeLaLista(p)).toHaveText(['Tarta de zapallo'])

  // 9
  await abreElDia(p, d(17))
  await p.reload()
  await verMes(p, 'Diciembre 2026')
  await atras(p)
  await saleDeLaApp(p)

  // 10
  await p.goto('/')
  await verMes(p, 'Diciembre 2026')
  await tocaPestana(p, 'Recetas')
  await botonDeReceta(p, 'Tarta de zapallo').click()
  await expect(encabezado(p, 'Tarta de zapallo')).toBeVisible()
  await p.waitForTimeout(300)
  const antes10 = await pushes()
  await p.goBack()
  await p.goBack()
  await p.waitForTimeout(500)
  await verMes(p, 'Diciembre 2026')
  expect(await pushes(), 'entre un atrás y el otro no se agregó ninguna entrada').toBe(antes10)

  // 11
  await tocaPestana(p, 'Recetas')
  await botonDeReceta(p, 'Tarta de zapallo').click()
  await botonVolver(p).click()
  await botonDeReceta(p, 'Tarta de zapallo').click()
  await expect(encabezado(p, 'Tarta de zapallo')).toBeVisible()
  await atras(p)
  await expect(buscador(p)).toBeVisible()
  await atras(p)
  await verMes(p, 'Diciembre 2026')
  await abreElDia(p, d(17))
  await botonVolver(p).click()
  await botonDelDia(p, 17).click()
  await expect(detalle(p).getByRole('heading', { name: tituloDelDia(d(17)), level: 2, exact: true })).toBeVisible()
  await atras(p)
  await verMes(p, 'Diciembre 2026')
  await atras(p)
  await saleDeLaApp(p)
  await p.goto('/')
  await verMes(p, 'Diciembre 2026')

  // 12
  await tocaPestana(p, 'Recetas')
  await botonDeReceta(p, 'Tarta de zapallo').click()
  await expect(encabezado(p, 'Tarta de zapallo')).toBeVisible()
  await p.reload()
  await verMes(p, 'Diciembre 2026')
  await atras(p)
  await saleDeLaApp(p)
  await cierra(ana, beto)
})

test('Flujo 8: la primera pantalla, los links y el grupo anterior', async ({ browser }) => {
  const dani = await celularConReloj(browser)
  const eli = await celularConReloj(browser)
  const sinCasa = (vistas: string[], permitidas: string[]) => expect(vistas.filter((v) => !permitidas.includes(v)), `pantallas de más: ${vistas.join(' > ')}`).toEqual([])
  const SIN_GRUPO = 'sin grupo'

  // 1
  await dani.page.goto('/')
  await expect(dani.page.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  await atras(dani.page)
  await saleDeLaApp(dani.page)

  // 2
  await dani.page.goto('/')
  await entra(dani.page, 'Dani')
  await verSinGrupo(dani.page)
  expect(await atrasHastaSalir(dani.page), 'sale de la app sin ver la pantalla de entrada').toEqual([])

  // 3
  await dani.page.goto('/')
  await verSinGrupo(dani.page)
  await dani.page.getByRole('button', { name: 'Crear un grupo' }).click()
  await expect(dani.page.getByLabel('Nombre del grupo')).toBeVisible()
  await atras(dani.page)
  await verSinGrupo(dani.page)
  await creaGrupo(dani.page, 'Club')
  expect(await atrasHastaSalir(dani.page)).toEqual([CALENDARIO])

  // 4
  const { ana, beto, link } = await anaYBetoEnCasa(browser)
  await eli.page.goto(link)
  await entra(eli.page, 'Eli')
  await verGrupo(eli.page, 'Casa')
  expect(await atrasHastaSalir(eli.page)).toEqual([CALENDARIO])
  await abreElGrupo(ana.page, 'Casa')
  await verMiembros(ana.page, ['Ana', 'Beto', 'Eli'])

  // 5
  await eli.page.goto('/')
  await verMes(eli.page, 'Diciembre 2026')
  await abreElDia(eli.page, d(17))
  await verGrupo(ana.page, 'Casa')
  await sacarJuntoA(ana.page, 'Eli').click()
  await confirma(ana.page)
  await verMiembros(ana.page, ['Ana', 'Beto'])
  await verSinGrupo(eli.page)
  await expect(eli.page.getByText('Ya no estás en el grupo «Casa».', { exact: true })).toBeVisible(FRIO)
  sinCasa(await atrasHastaSalir(eli.page), [SIN_GRUPO])

  // 6
  await dani.page.goto('/')
  await verMes(dani.page, 'Diciembre 2026')
  await abreElGrupo(dani.page, 'Club')
  const linkClub = await copiaElLink(dani.page)
  await abreElDia(ana.page, d(17))
  await ana.page.goto(linkClub)
  await expect(confirmacion(ana.page)).toContainText('Vas a dejar «Casa» y pasar a «Club». ¿Seguro?')
  await atras(ana.page)
  await expect(confirmacion(ana.page), 'la pregunta se cierra con el atrás').toHaveCount(0)
  await expect(ana.page.locator('header.encabezado').getByRole('button', { name: 'Casa', exact: true })).toBeVisible()
  // Misma distinción que en el paso 9: un segundo Calendario solo vale si viene de una carga nueva del documento (recargar es abrir la app).
  const vistas6 = await atrasHastaSalirConCargas(ana.page)
  admiteCalendariosPorCarga(vistas6, 'Casa')

  // 7
  await beto.page.goto('/')
  await verMes(beto.page, 'Diciembre 2026')
  await abreElDia(beto.page, d(17))
  await tocaCasa(beto.page)
  await beto.page.getByRole('button', { name: 'Cerrar sesión', exact: true }).click()
  await expect(beto.page.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  sinCasa(await atrasHastaSalir(beto.page), ['entrada'])

  // 8
  await beto.page.goto('/')
  await entra(beto.page, 'Beto')
  await verMes(beto.page, 'Diciembre 2026')
  await abreElDia(beto.page, d(17))
  await tocaCasa(beto.page)
  await beto.page.getByRole('button', { name: 'Salir del grupo', exact: true }).click()
  await confirma(beto.page)
  await verSinGrupo(beto.page)
  sinCasa(await atrasHastaSalir(beto.page), [SIN_GRUPO])

  // 9
  await ana.page.goto('/')
  await verMes(ana.page, 'Diciembre 2026')
  await abreElGrupo(ana.page, 'Casa')
  await verMiembros(ana.page, ['Ana'])
  await tocaPestana(ana.page, 'Calendario')
  await verMes(ana.page, 'Diciembre 2026')
  await abreElDia(ana.page, d(17))
  await ana.page.goto(linkClub)
  await expect(confirmacion(ana.page)).toContainText('Casa')
  await expect(confirmacion(ana.page)).toContainText('se borra')
  await confirma(ana.page)
  await verGrupo(ana.page, 'Club')
  const vistas9 = await atrasHastaSalirConCargas(ana.page)
  admiteCalendariosPorCarga(vistas9, 'Club')

  // 9b: quien toca el link en WhatsApp lo abre en una pestaña nueva: confirma, atrás = Calendario de «Club», atrás = fuera, exacto.
  const caro = await celularConReloj(browser)
  await abreYEntra(caro.page, 'Caro')
  await creaGrupo(caro.page, 'Oficina')
  const pestana = await caro.contexto.newPage()
  await pestana.goto(linkClub)
  await expect(confirmacion(pestana)).toContainText('Vas a dejar «Oficina» y pasar a «Club». ¿Seguro?')
  await confirma(pestana)
  await verGrupo(pestana, 'Club')
  expect(await atrasHastaSalir(pestana)).toEqual([CALENDARIO])
  await cierra(dani, eli, ana, beto, caro)
})

/** Los Calendarios que se ven con el atrás: uno del grupo; un segundo solo si viene de otra carga de documento. Nada más. */
function admiteCalendariosPorCarga(vistas: VistaConCarga[], grupo: string): void {
  const resumen = vistas.map((v) => `${v.vista}${v.cargo ? ' (carga nueva)' : ''} [${v.grupo}]`).join(' > ')
  expect(vistas.length, `uno o dos Calendarios: ${resumen}`).toBeGreaterThanOrEqual(1)
  expect(vistas.length, `uno o dos Calendarios: ${resumen}`).toBeLessThanOrEqual(2)
  vistas.forEach((v, i) => {
    expect(v.vista, `solo el Calendario: ${resumen}`).toBe(CALENDARIO)
    expect(v.grupo, `el grupo del encabezado: ${resumen}`).toBe(grupo)
    if (i > 0) expect(v.cargo, `un segundo Calendario seguido solo vale si viene de una carga nueva: ${resumen}`).toBe(true)
  })
}
