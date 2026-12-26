import { expect, test, type Locator, type Page } from '@playwright/test'
import { abreElLink, abreYEntra, cancela, confirmacion, copiaElLink, creaGrupo, entra, LINK_NO_SIRVE, limpiarLaBase, linkAlterado, verGrupo, verSinGrupo } from './ayuda'
import {
  ANCHA, ANGOSTA, BUSCADOR_SIN_RECETAS, D17, FRIO, SIN_RECETAS, abreElDia, abreLaListaDeRecetas, agregaRecetaYVuelveAlCalendario, anaYBetoEnCasa,
  buscadorDe, celularConReloj, cierra, crearDe, mensajeDe, resultadosDe, tituloDelMes, tocaFlecha, tocaPestana, verMes, volverAtras,
} from './calendario-ayuda'
import {
  ENTRADA_FALLIDA, MES_SIN_GUARDAR, RANGO_SIN_GUARDAR, conConexion, conexionLenta, conexionNormal, esperaLosDatos, recargaConConexion, sinConexion, verApagado,
} from './sin-conexion-ayuda'
import { RECETAS_SIN_NINGUNA, abre, borra, buscador, cargaAlFinal, guardaYVe, listaDeRecetas, mas, noHayCon, tocaEditar, volver } from './recetas-ayuda'
import { FECHAS_AL_REVES, NADA, SIN_INGREDIENTES, abreCompras, agrega, anaCreaCasa, d, eligeFechas, fechasDelRango, ing, personas, receta, seccion, tocaRango, verElegido, verFechas, verLista, verNada, verSinIngredientes } from './compras-ayuda'
import { preguntaDeCambio } from '../src/core/textos'

test.beforeEach(limpiarLaBase)
test.setTimeout(300_000)

const ENTRADA_DESTACADO = 'Elegí qué comen en el mes y sacá la lista de compras.'
const ENTRADA_TEXTO = 'Compartilo con tu casa: todos ven y cambian el mismo menú.'
const INVITACION_DESTACADO = 'Te invitaron a un grupo de Menú.'
const INVITACION_TEXTO = 'Entrá con Google para sumarte y ver las recetas, el calendario y las compras del grupo.'
const GRUPO_LISTO = 'El grupo ya está listo.'
const GRUPO_LISTO_TEXTO = 'Empezá por elegir una comida, o pasale el link de invitación a quien quieras sumar.'
const PRIMERA_COMIDA = 'Elegir la primera comida'
const PISTA_CALENDARIO = 'Tocá un día para elegir el almuerzo y la cena.'
const ERROR_NOMBRE_VACIO = 'Poné un nombre para el grupo.'
const ERROR_NOMBRE_LARGO = 'El nombre puede tener hasta 40 caracteres.'
const DESCRIPCION = 'Elegí qué comen en el mes, compartilo con tu casa y sacá la lista de compras.'

// ---------- ayudas de este spec ----------

const pistaDelGrupo = (p: Page) => p.locator('.pista-del-grupo')
const pistaDelCalendario = (p: Page) => p.locator('.pista-del-calendario')
const botonPrimeraComida = (p: Page) => p.getByRole('button', { name: PRIMERA_COMIDA, exact: true })
const botonDelGrupo = (p: Page, nombre: string) => p.locator('header.encabezado').getByRole('button', { name: nombre, exact: true })
const pestana = (p: Page, nombre: 'Calendario' | 'Recetas' | 'Compras') => p.getByRole('navigation', { name: 'Pestañas' }).getByRole('button', { name: nombre, exact: true })

async function verPistaDelGrupo(p: Page): Promise<void> {
  await expect(pistaDelGrupo(p).getByText(GRUPO_LISTO, { exact: true })).toBeVisible()
  await expect(pistaDelGrupo(p).getByText(GRUPO_LISTO_TEXTO, { exact: true })).toBeVisible()
  await expect(botonPrimeraComida(p)).toBeVisible()
}
async function sinPistaDelGrupo(p: Page): Promise<void> {
  await expect(p.getByText(GRUPO_LISTO, { exact: true })).toHaveCount(0)
  await expect(p.getByText(GRUPO_LISTO_TEXTO, { exact: true })).toHaveCount(0)
  await expect(botonPrimeraComida(p)).toHaveCount(0)
}
async function verPistaDelCalendario(p: Page): Promise<void> {
  await expect(pistaDelCalendario(p)).toHaveText(PISTA_CALENDARIO)
  await expect(pistaDelCalendario(p)).toHaveCount(1)
}
async function sinPistaDelCalendario(p: Page): Promise<void> {
  await expect(pistaDelCalendario(p)).toHaveCount(0)
  await expect(p.getByText(PISTA_CALENDARIO, { exact: true })).toHaveCount(0)
}
async function abreElGrupoDesdeElEncabezado(p: Page, nombre: string): Promise<void> {
  await botonDelGrupo(p, nombre).click()
  await verGrupo(p, nombre)
}
const sinPreguntaNiAviso = async (p: Page) => {
  await expect(p.getByRole('alertdialog')).toHaveCount(0)
  await expect(p.getByRole('alert')).toHaveCount(0)
}

/** `a` está arriba de `b`: termina antes de que `b` empiece. */
async function estaArriba(a: Locator, b: Locator, que: string): Promise<void> {
  // El título del mes y la pista quedan fijos arriba al desplazarse: se compara con la pantalla desplazada al principio.
  await a.evaluate(() => window.scrollTo(0, 0))
  const ca = await a.boundingBox()
  const cb = await b.boundingBox()
  expect(ca && cb, `${que}: los dos se ven`).toBeTruthy()
  expect(ca!.y + ca!.height, `${que}: va arriba`).toBeLessThanOrEqual(cb!.y + 1)
}

/** `grande` se ve más grande o más marcado que `chico`. */
async function esDestacado(grande: Locator, chico: Locator): Promise<void> {
  const [g, c] = await Promise.all([grande, chico].map((l) => l.evaluate((el) => { const s = getComputedStyle(el); return { tam: parseFloat(s.fontSize), peso: Number(s.fontWeight) } })))
  expect(g.tam > c.tam || g.peso > c.peso, `destacado (${JSON.stringify(g)} contra ${JSON.stringify(c)})`).toBe(true)
}

async function verTextosDeEntrada(p: Page, destacado: string, texto: string, otros: string[]): Promise<void> {
  const boton = p.getByRole('button', { name: 'Entrar con Google' })
  const titulo = p.getByText(destacado, { exact: true })
  const cuerpo = p.getByText(texto, { exact: true })
  await expect(titulo).toBeVisible()
  await expect(cuerpo).toBeVisible()
  await esDestacado(titulo, cuerpo)
  await estaArriba(titulo, cuerpo, 'el destacado va arriba de su texto')
  await estaArriba(cuerpo, boton, 'los textos van arriba de «Entrar con Google»')
  for (const otro of otros) await expect(p.getByText(otro, { exact: true })).toHaveCount(0)
}
const textosSinLink = (p: Page) => verTextosDeEntrada(p, ENTRADA_DESTACADO, ENTRADA_TEXTO, [INVITACION_DESTACADO, INVITACION_TEXTO])
const textosConLink = (p: Page) => verTextosDeEntrada(p, INVITACION_DESTACADO, INVITACION_TEXTO, [ENTRADA_DESTACADO, ENTRADA_TEXTO])

async function cierraSesion(p: Page): Promise<void> {
  const cerrar = p.getByRole('button', { name: 'Cerrar sesión' })
  if (!(await cerrar.isVisible())) await p.locator('header.encabezado').getByRole('button').last().click()
  await cerrar.click()
  await expect(p.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
}

/** El espacio a la izquierda del texto de «Volver» es igual al de la derecha: en el estilo y en lo que se ve. */
async function volverConEspacioIgual(p: Page): Promise<void> {
  const boton = p.getByRole('button', { name: 'Volver', exact: true })
  await expect(boton).toBeVisible()
  const m = await boton.evaluate((el) => {
    const s = getComputedStyle(el)
    const rango = document.createRange()
    rango.selectNodeContents(el)
    const texto = rango.getBoundingClientRect()
    const caja = el.getBoundingClientRect()
    return { izq: parseFloat(s.paddingLeft), der: parseFloat(s.paddingRight), visIzq: texto.left - caja.left, visDer: caja.right - texto.right }
  })
  expect(m.izq, 'padding izquierdo').toBeGreaterThan(0)
  expect(m.izq, 'padding izquierdo igual al derecho').toBe(m.der)
  expect(Math.abs(m.visIzq - m.visDer), `espacio visible: izquierda ${m.visIzq}, derecha ${m.visDer}`).toBeLessThanOrEqual(1)
}

/** Lo que está en el centro de `l` es `l` mismo: nada lo tapa. */
async function sinNadaEncima(l: Locator, que: string): Promise<void> {
  const libre = await l.evaluate((el) => {
    const r = el.getBoundingClientRect()
    const arriba = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    return !!arriba && (el === arriba || el.contains(arriba))
  })
  expect(libre, `nada tapa ${que}`).toBe(true)
}

/** El mes sin recetas: la pista y el día de hoy se ven a la vez, enteros y sin tapar uno al otro. */
async function pistaYHoyJuntos(p: Page): Promise<void> {
  const v = p.viewportSize()!
  await verPistaDelCalendario(p)
  const hoy = p.locator('button.dia[aria-current="date"]')
  await expect(hoy).toHaveCount(1)
  await expect(hoy).toBeVisible()
  const pista = pistaDelCalendario(p)
  const cp = (await pista.boundingBox())!
  const ch = (await hoy.boundingBox())!
  expect(cp.y, 'la pista está dentro de la pantalla').toBeGreaterThanOrEqual(0)
  expect(ch.y + ch.height, `hoy no se sale por abajo (${v.width} px)`).toBeLessThanOrEqual(v.height)
  const fija = (await p.locator('.mes-cabecera').boundingBox())!
  expect(ch.y, 'hoy empieza debajo de la pista').toBeGreaterThanOrEqual(cp.y + cp.height - 1)
  expect(ch.y, 'hoy no queda tapado por la parte fija de arriba (título y pista)').toBeGreaterThanOrEqual(fija.y + fija.height - 1)
  expect(cp.x + cp.width, 'la pista no se sale por la derecha').toBeLessThanOrEqual(v.width + 0.5)
  await sinNadaEncima(pista, 'la pista')
  await sinNadaEncima(hoy.locator('.nombre-del-dia, .numero').first(), 'el día de hoy')
  // El texto de la pista cabe entero.
  expect(await pista.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
}

// ======================================================================
// Flujo 1: la pantalla de entrada, sin link y con link
// ======================================================================
test('Flujo 1: la pantalla de entrada, sin link y con link', async ({ browser }) => {
  const ana = await celularConReloj(browser)
  const beto = await celularConReloj(browser)
  const caro = await celularConReloj(browser)
  const dani = await celularConReloj(browser)

  // 1
  await ana.page.goto('/')
  await textosSinLink(ana.page)

  // 2
  await ana.page.setViewportSize(ANCHA)
  await textosSinLink(ana.page)
  await ana.page.setViewportSize(ANGOSTA)
  await textosSinLink(ana.page)

  // 3
  await entra(ana.page, 'Ana', 'clave-incorrecta')
  await expect(ana.page.getByRole('alert')).toHaveText(ENTRADA_FALLIDA)
  await textosSinLink(ana.page)

  // 4
  await entra(ana.page, 'Ana')
  await expect(ana.page.getByRole('button', { name: 'Crear un grupo' })).toBeVisible()
  await creaGrupo(ana.page, 'Casa')
  const link = await copiaElLink(ana.page)

  // 5
  await abreElLink(beto.page, link)
  await textosConLink(beto.page)
  await expect(beto.page.getByText('Casa')).toHaveCount(0)
  await expect(beto.page.locator('.miembros')).toHaveCount(0)
  await expect(beto.page.getByText('Ana')).toHaveCount(0)
  await beto.page.setViewportSize(ANCHA)
  await textosConLink(beto.page)
  await beto.page.setViewportSize(ANGOSTA)

  // 6
  await entra(beto.page, 'Beto', 'clave-incorrecta')
  await expect(beto.page.getByRole('alert')).toHaveText(ENTRADA_FALLIDA)
  await textosConLink(beto.page)

  // 7
  await entra(beto.page, 'Beto')
  await verGrupo(beto.page, 'Casa')
  await expect(beto.page.locator('.miembros .nombre')).toHaveText(['Ana', 'Beto'])
  await sinPreguntaNiAviso(beto.page)

  // 8
  await abreElLink(caro.page, linkAlterado(link))
  await textosConLink(caro.page)
  await entra(caro.page, 'Caro')
  await expect(caro.page.getByText(LINK_NO_SIRVE, { exact: true })).toBeVisible()
  await verSinGrupo(caro.page)

  // 9
  await cierraSesion(beto.page)
  await abreElLink(beto.page, link)
  await textosConLink(beto.page)
  await entra(beto.page, 'Beto')
  await verMes(beto.page, 'Diciembre 2026')
  await sinPreguntaNiAviso(beto.page)

  // 10
  await abreYEntra(dani.page, 'Dani')
  await creaGrupo(dani.page, 'Oficina')
  await cierraSesion(dani.page)
  await abreElLink(dani.page, link)
  await textosConLink(dani.page)
  await expect(dani.page.getByText('Casa')).toHaveCount(0)
  await expect(dani.page.getByText('Oficina')).toHaveCount(0)
  await entra(dani.page, 'Dani')
  await expect(confirmacion(dani.page)).toContainText(preguntaDeCambio('Oficina', 'Casa'))
  await cancela(dani.page)
  await expect(botonDelGrupo(dani.page, 'Oficina')).toBeVisible()
  await expect(dani.page.getByText('Casa', { exact: true })).toHaveCount(0)
  await abreElGrupoDesdeElEncabezado(dani.page, 'Oficina')

  await cierra(ana, beto, caro, dani)
})

// ======================================================================
// Flujo 2: crear un grupo: el foco y el error del nombre
// ======================================================================
test('Flujo 2: crear un grupo: el foco y el error del nombre', async ({ browser }) => {
  const ana = await celularConReloj(browser)
  const p = ana.page
  const campo = p.getByLabel('Nombre del grupo')

  // 1: el foco queda en el campo sin tocarlo
  await abreYEntra(p, 'Ana')
  await p.getByRole('button', { name: 'Crear un grupo' }).click()
  await expect(campo).toBeVisible()
  await expect(campo).toBeFocused()
  await p.keyboard.type('Ca')
  await expect(campo).toHaveValue('Ca')
  // ... y sigue ahí si llega una relectura (el navegador avisa que volvió la conexión y la app vuelve a leer).
  await esperaLosDatos(p)
  await sinConexion(ana)
  await conConexion(ana)
  await esperaLosDatos(p)
  await expect(campo).toBeFocused()
  await p.keyboard.type('x')
  await expect(campo).toHaveValue('Cax')
  await p.keyboard.press('Backspace')
  await expect(campo).toHaveValue('Ca')

  // 2
  await campo.fill('')
  await p.getByRole('button', { name: 'Crear', exact: true }).click()
  await expect(p.getByRole('alert')).toHaveText(ERROR_NOMBRE_VACIO)
  await expect(campo).toBeVisible()
  await expect(campo).toHaveAccessibleDescription(ERROR_NOMBRE_VACIO)
  await expect(campo).toHaveAttribute('aria-invalid', 'true')

  // 3
  const largo = 'Asado de los domingos en la casa de Carla'
  expect(largo).toHaveLength(41)
  await campo.fill(largo)
  if ((await campo.inputValue()).length === 41) {
    await p.getByRole('button', { name: 'Crear', exact: true }).click()
    await expect(p.getByRole('alert')).toHaveText(ERROR_NOMBRE_LARGO)
    await expect(campo).toHaveAccessibleDescription(ERROR_NOMBRE_LARGO)
  }

  // 4
  await campo.fill('Casa')
  await p.getByRole('button', { name: 'Crear', exact: true }).click()
  await verGrupo(p, 'Casa')

  await cierra(ana)
})

// ======================================================================
// Flujo 3: la pista del grupo y «Elegir la primera comida»
// ======================================================================
test('Flujo 3: la pista del grupo y «Elegir la primera comida»', async ({ browser }) => {
  const ana = await celularConReloj(browser)
  const beto = await celularConReloj(browser)
  const p = ana.page

  // 1
  await abreYEntra(p, 'Ana')
  await creaGrupo(p, 'Casa')
  await verPistaDelGrupo(p)
  await esDestacado(pistaDelGrupo(p).getByText(GRUPO_LISTO, { exact: true }), pistaDelGrupo(p).getByText(GRUPO_LISTO_TEXTO, { exact: true }))
  await estaArriba(pistaDelGrupo(p), p.locator('.miembros'), 'la pista del grupo va arriba de los miembros')

  // 2
  await botonPrimeraComida(p).click()
  await verMes(p, 'Diciembre 2026')
  await expect(pestana(p, 'Calendario')).toHaveAttribute('aria-current', 'page')
  await verPistaDelCalendario(p)
  await estaArriba(pistaDelCalendario(p), p.locator('.lista-de-dias'), 'la pista del calendario va arriba de la lista de días')

  // 3
  await tocaFlecha(p, '◀', 2)
  await verMes(p, 'Octubre 2026')
  await verPistaDelCalendario(p)
  await estaArriba(pistaDelCalendario(p), p.locator('.lista-de-dias'), 'la pista va arriba de la lista de días de octubre')

  // 4
  await abreElGrupoDesdeElEncabezado(p, 'Casa')
  await verPistaDelGrupo(p)
  await botonPrimeraComida(p).click()
  await verMes(p, 'Octubre 2026')
  await verPistaDelCalendario(p)

  // 5
  await p.reload()
  await verMes(p, 'Diciembre 2026')
  await verPistaDelCalendario(p)
  await pistaYHoyJuntos(p)
  await abreElGrupoDesdeElEncabezado(p, 'Casa')
  await verPistaDelGrupo(p)
  await botonPrimeraComida(p).click()
  await verMes(p, 'Diciembre 2026')

  // 5b: en 390 y 360 px se ven a la vez la pista y el día de hoy, y ninguno tapa al otro
  for (const ventana of [{ width: 390, height: 844 }, { width: 360, height: 740 }, { width: 360, height: 640 }]) {
    await p.setViewportSize(ventana)
    await verMes(p, 'Diciembre 2026')
    // El Calendario se queda donde se lo dejó: ◀ y ▶ lo vuelven a mostrar desde hoy.
    await tocaFlecha(p, '◀')
    await tocaFlecha(p, '▶')
    await verMes(p, 'Diciembre 2026')
    await pistaYHoyJuntos(p)
  }
  await p.setViewportSize(ANGOSTA)

  // 6
  await p.setViewportSize(ANCHA)
  await verMes(p, 'Diciembre 2026')
  await verPistaDelCalendario(p)
  await estaArriba(pistaDelCalendario(p), p.locator('.grilla'), 'la pista del calendario va arriba de la grilla')
  await tocaFlecha(p, '▶')
  await verMes(p, 'Enero 2027')
  await verPistaDelCalendario(p)
  await estaArriba(pistaDelCalendario(p), p.locator('.grilla'), 'la pista va arriba de la grilla de enero')
  await abreElGrupoDesdeElEncabezado(p, 'Casa')
  await verPistaDelGrupo(p)
  await estaArriba(pistaDelGrupo(p), p.locator('.miembros'), 'la pista del grupo va arriba de los miembros en pantalla ancha')
  await p.setViewportSize(ANGOSTA)
  await verPistaDelGrupo(p)

  // 7
  const link = await copiaElLink(p)
  await abreYEntra(beto.page, 'Beto')
  await abreElLink(beto.page, link)
  await verGrupo(beto.page, 'Casa')
  await verPistaDelGrupo(beto.page)
  await beto.page.reload()
  await verMes(beto.page, 'Diciembre 2026')
  await abreElGrupoDesdeElEncabezado(beto.page, 'Casa')
  await verPistaDelGrupo(beto.page)
  await botonPrimeraComida(beto.page).click()
  await verMes(beto.page, 'Diciembre 2026')
  await verPistaDelCalendario(beto.page)

  await cierra(ana, beto)
})

// Flujo 3, pasos 8 y 9: la pista llega después de que la lista arrancó en hoy.
for (const corrida of [false, true]) {
  test(`Flujo 3: la pista llega tarde${corrida ? ' y la lista ya se corrió arriba' : ''}`, async ({ browser }) => {
    const ana = await celularConReloj(browser)
    await abreYEntra(ana.page, 'Ana')
    await creaGrupo(ana.page, 'Casa')
    // Otro navegador, sin nada guardado, con las recetas lentas (3 s).
    const otro = await celularConReloj(browser)
    const p = otro.page
    await otro.contexto.route(/\/rest\/v1\/recetas(\?|$)/, async (r) => {
      await new Promise((resolver) => setTimeout(resolver, 3000))
      await r.fallback().catch(() => undefined)
    })
    await abreYEntra(p, 'Ana')
    await verMes(p, 'Diciembre 2026')
    await expect(pistaDelCalendario(p)).toHaveCount(0)
    await expect(p.locator('button.dia[aria-current="date"]')).toBeVisible()
    if (corrida) await p.evaluate(() => window.scrollTo(0, 0))
    await verPistaDelCalendario(p)
    // Que la lista termine de reacomodarse.
    await p.waitForTimeout(500)
    if (corrida) {
      expect(await p.evaluate(() => window.scrollY), 'la lista sigue arriba de todo').toBe(0)
    } else {
      await pistaYHoyJuntos(p)
    }
    await cierra(ana, otro)
  })
}

// ======================================================================
// Flujo 4: Recetas y el buscador del día, sin recetas y con recetas
// ======================================================================
test('Flujo 4: Recetas y el buscador del día, sin recetas y con recetas', async ({ browser }) => {
  const ana = await anaCreaCasa(browser)
  const p = ana.page

  // 1
  await tocaPestana(p, 'Recetas')
  await expect(buscador(p)).toBeVisible()
  await expect(p.getByText(RECETAS_SIN_NINGUNA, { exact: true })).toBeVisible()
  await expect(mas(p)).toBeVisible()
  await expect(mas(p)).toHaveText('+')
  await expect(p.getByRole('button', { name: '+', exact: true })).toHaveCount(0)

  // 2
  await buscador(p).fill('limón')
  await expect(p.getByText(RECETAS_SIN_NINGUNA, { exact: true })).toBeVisible()
  await buscador(p).fill('')
  await expect(p.getByText(RECETAS_SIN_NINGUNA, { exact: true })).toBeVisible()

  // 3
  await abreElDia(p, D17)
  for (const c of ['almuerzo', 'cena'] as const) {
    await expect(buscadorDe(p, c)).toHaveValue('')
    await expect(buscadorDe(p, c)).toHaveAttribute('placeholder', 'Buscar o crear receta')
  }
  await buscadorDe(p, 'almuerzo').click()
  await expect(mensajeDe(p, 'almuerzo')).toHaveText(BUSCADOR_SIN_RECETAS)
  await expect(resultadosDe(p, 'almuerzo')).toHaveCount(0)

  // 4
  await buscadorDe(p, 'almuerzo').fill('Milanesas')
  await expect(mensajeDe(p, 'almuerzo')).toHaveText(SIN_RECETAS)
  await expect(crearDe(p, 'almuerzo')).toHaveText('Crear «Milanesas»')
  await expect(p.getByText('Escribí un nombre para crear la primera.')).toHaveCount(0)

  // 5
  await buscadorDe(p, 'almuerzo').fill('')
  await volverConEspacioIgual(p)
  await volverAtras(p).click()
  await expect(tituloDelMes(p)).toBeVisible()

  // 6
  await tocaPestana(p, 'Recetas')
  await mas(p).click()
  await expect(p.getByRole('heading', { name: 'Agregar receta', level: 2 })).toBeVisible()
  await p.getByLabel('Nombre de la receta', { exact: true }).fill('Tortilla')
  await guardaYVe(p, 'Tortilla')
  await volverConEspacioIgual(p)
  await volver(p)
  await expect(listaDeRecetas(p)).toHaveText(['Tortilla'])
  await expect(p.getByText(RECETAS_SIN_NINGUNA, { exact: true })).toHaveCount(0)

  // 7
  await buscador(p).fill('pescado')
  await expect(p.getByText(noHayCon('pescado'), { exact: true })).toBeVisible()

  // 8
  await abreElDia(p, D17)
  await buscadorDe(p, 'almuerzo').click()
  await expect(resultadosDe(p, 'almuerzo')).toHaveText(['Tortilla'])
  await expect(p.getByText(/Todavía no hay recetas/)).toHaveCount(0)
  await buscadorDe(p, 'almuerzo').fill('pescado')
  await expect(mensajeDe(p, 'almuerzo')).toHaveText(noHayCon('pescado'))
  await expect(crearDe(p, 'almuerzo')).toHaveText('Crear «pescado»')

  // 9
  await buscadorDe(p, 'almuerzo').fill('')
  await volverAtras(p).click()
  await expect(tituloDelMes(p)).toBeVisible()
  await sinPistaDelCalendario(p)
  await abreElGrupoDesdeElEncabezado(p, 'Casa')
  await sinPistaDelGrupo(p)

  await cierra(ana)
})

// ======================================================================
// Flujo 5: las pistas desaparecen y vuelven sin recargar
// ======================================================================
test('Flujo 5: las pistas desaparecen y vuelven sin recargar', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const a = ana.page
  const b = beto.page

  // 1
  await abreElGrupoDesdeElEncabezado(a, 'Casa')
  await verPistaDelGrupo(a)

  // 2
  await agregaRecetaYVuelveAlCalendario(b, 'Tortilla')
  await expect(pistaDelGrupo(a)).toHaveCount(0, FRIO)
  await sinPistaDelGrupo(a)

  // 3
  await tocaPestana(a, 'Calendario')
  await verMes(a, 'Diciembre 2026')
  await sinPistaDelCalendario(a)
  await abreElDia(a, D17)
  await buscadorDe(a, 'almuerzo').click()
  await expect(resultadosDe(a, 'almuerzo')).toHaveText(['Tortilla'])

  // 4
  await abreLaListaDeRecetas(b)
  await abre(b, 'Tortilla')
  await borra(b, 'Tortilla')
  await expect(resultadosDe(a, 'almuerzo')).toHaveCount(0, FRIO)
  await expect(mensajeDe(a, 'almuerzo')).toHaveText(BUSCADOR_SIN_RECETAS)

  // 5
  await volverAtras(a).click()
  await verPistaDelCalendario(a)
  await tocaPestana(a, 'Recetas')
  await expect(a.getByText(RECETAS_SIN_NINGUNA, { exact: true })).toBeVisible()

  // 6
  await agregaRecetaYVuelveAlCalendario(b, 'Ensalada')
  await expect(listaDeRecetas(a)).toHaveText(['Ensalada'], FRIO)
  await expect(a.getByText(RECETAS_SIN_NINGUNA, { exact: true })).toHaveCount(0)
  await tocaPestana(a, 'Calendario')
  await verMes(a, 'Diciembre 2026')
  await sinPistaDelCalendario(a)

  // 7
  await abreLaListaDeRecetas(b)
  await abre(b, 'Ensalada')
  await borra(b, 'Ensalada')
  await expect(pistaDelCalendario(a)).toHaveText(PISTA_CALENDARIO, FRIO)
  await abreElGrupoDesdeElEncabezado(a, 'Casa')
  await verPistaDelGrupo(a)

  await cierra(ana, beto)
})

// ======================================================================
// Flujo 6: mientras se leen las recetas
// ======================================================================
test('Flujo 6: mientras se leen las recetas', async ({ browser }) => {
  const ana = await celularConReloj(browser)
  const beto = await celularConReloj(browser)
  const b = beto.page

  // 1
  await abreYEntra(ana.page, 'Ana')
  await creaGrupo(ana.page, 'Casa')
  const link = await copiaElLink(ana.page)

  // 2: «Recetas lentas»: cada pedido de recetas tarda 10 segundos en salir, y nada más se demora.
  await beto.contexto.route(/\/rest\/v1\/recetas(\?|$)/, async (r) => {
    await new Promise((resolver) => setTimeout(resolver, 10_000))
    await r.fallback().catch(() => undefined)
  })
  await abreYEntra(b, 'Beto')
  await abreElLink(b, link)
  await verGrupo(b, 'Casa')
  await expect(b.locator('.miembros .nombre')).toHaveText(['Ana', 'Beto'])
  await sinPistaDelGrupo(b)

  // 3
  await tocaPestana(b, 'Recetas')
  await expect(b.getByText('Cargando…', { exact: true })).toBeVisible()
  await expect(b.getByText(RECETAS_SIN_NINGUNA, { exact: true })).toHaveCount(0)
  await tocaPestana(b, 'Calendario')
  await verMes(b, 'Diciembre 2026')
  await sinPistaDelCalendario(b)
  await abreElDia(b, D17)
  await buscadorDe(b, 'almuerzo').click()
  await expect(b.getByText(/Todavía no hay recetas/)).toHaveCount(0)

  // 4
  await expect(mensajeDe(b, 'almuerzo')).toHaveText(BUSCADOR_SIN_RECETAS, { timeout: 30_000 })
  await volverAtras(b).click()
  await verPistaDelCalendario(b)
  await tocaPestana(b, 'Recetas')
  await expect(b.getByText(RECETAS_SIN_NINGUNA, { exact: true })).toBeVisible()
  await abreElGrupoDesdeElEncabezado(b, 'Casa')
  await verPistaDelGrupo(b)

  // 5: todavía con recetas lentas, la pista sale enseguida (antes de los 10 s) porque lo guardado ya lo dice
  await b.reload()
  await expect(tituloDelMes(b)).toBeVisible()
  await expect(pistaDelCalendario(b)).toHaveText(PISTA_CALENDARIO, { timeout: 5000 })
  await tocaPestana(b, 'Recetas')
  await expect(b.getByText(RECETAS_SIN_NINGUNA, { exact: true })).toBeVisible({ timeout: 5000 })
  await expect(b.getByText('Cargando…', { exact: true })).toHaveCount(0)

  await cierra(ana, beto)
})

// ======================================================================
// Flujo 7: sin conexión
// ======================================================================
test('Flujo 7: sin conexión', async ({ browser }) => {
  const ana = await celularConReloj(browser)
  const p = ana.page

  // 1
  await abreYEntra(p, 'Ana')
  await creaGrupo(p, 'Casa')
  await recargaConConexion(p)
  await verPistaDelCalendario(p)

  // 2
  await abreElDia(p, D17)
  await buscadorDe(p, 'almuerzo').click()
  await expect(mensajeDe(p, 'almuerzo')).toHaveText(BUSCADOR_SIN_RECETAS)

  // 3
  await sinConexion(ana)
  for (const c of ['almuerzo', 'cena'] as const) {
    await verApagado(buscadorDe(p, c))
    await expect(buscadorDe(p, c)).toHaveAttribute('placeholder', 'Buscar o crear receta')
  }
  await expect(mensajeDe(p, 'almuerzo')).toHaveText(SIN_RECETAS)
  await expect(p.getByText('Escribí un nombre para crear la primera.')).toHaveCount(0)

  // 4
  await volverAtras(p).click()
  await verMes(p, 'Diciembre 2026')
  await sinPistaDelCalendario(p)
  await tocaFlecha(p, '▶', 2)
  await verMes(p, 'Febrero 2027')
  await expect(p.getByText(MES_SIN_GUARDAR, { exact: true })).toBeVisible()
  await sinPistaDelCalendario(p)
  await tocaFlecha(p, '◀', 2)
  await verMes(p, 'Diciembre 2026')

  // 5
  await tocaPestana(p, 'Recetas')
  await expect(p.getByText(SIN_RECETAS, { exact: true })).toBeVisible()
  await expect(p.getByText('Tocá + para agregar la primera.')).toHaveCount(0)
  await verApagado(mas(p))

  // 6
  await abreElGrupoDesdeElEncabezado(p, 'Casa')
  await sinPistaDelGrupo(p)

  // 7
  await abreCompras(p)
  await verNada(p)

  // 8
  await conConexion(ana)
  await verNada(p)
  await abreElGrupoDesdeElEncabezado(p, 'Casa')
  await verPistaDelGrupo(p)
  await tocaPestana(p, 'Calendario')
  await verPistaDelCalendario(p)
  await tocaPestana(p, 'Recetas')
  await expect(p.getByText(RECETAS_SIN_NINGUNA, { exact: true })).toBeVisible()

  await cierra(ana)
})

// Lo que el arreglo del Flujo 7 podría romper: cortar y recuperar la conexión con el buscador del día abierto.
test('Flujo 7 (extra): el buscador abierto cuando se corta y vuelve la conexión', async ({ browser }) => {
  const ana = await celularConReloj(browser)
  const p = ana.page
  await abreYEntra(p, 'Ana')
  await creaGrupo(p, 'Casa')
  await recargaConConexion(p)

  // Sin recetas: el mensaje queda al cortarse, vuelve la pista al volver y el campo se puede usar y cerrar.
  await abreElDia(p, D17)
  await buscadorDe(p, 'almuerzo').click()
  await expect(mensajeDe(p, 'almuerzo')).toHaveText(BUSCADOR_SIN_RECETAS)
  await sinConexion(ana)
  await expect(mensajeDe(p, 'almuerzo')).toHaveText(SIN_RECETAS)
  await expect(crearDe(p, 'almuerzo')).toHaveCount(0)
  await expect(resultadosDe(p, 'almuerzo')).toHaveCount(0)
  await conConexion(ana)
  await expect(buscadorDe(p, 'almuerzo')).toBeEnabled()
  await expect(mensajeDe(p, 'almuerzo')).toHaveText(BUSCADOR_SIN_RECETAS)
  await buscadorDe(p, 'almuerzo').click()
  await buscadorDe(p, 'almuerzo').fill('Milanesas')
  await expect(mensajeDe(p, 'almuerzo')).toHaveText(SIN_RECETAS)
  await expect(crearDe(p, 'almuerzo')).toHaveText('Crear «Milanesas»')
  await buscadorDe(p, 'almuerzo').fill('')
  await p.locator('section.detalle h2').click()
  await expect(mensajeDe(p, 'almuerzo')).toHaveCount(0)
  await buscadorDe(p, 'almuerzo').click()
  await expect(mensajeDe(p, 'almuerzo')).toHaveText(BUSCADOR_SIN_RECETAS)
  await p.locator('section.detalle h2').click()
  await expect(mensajeDe(p, 'almuerzo')).toHaveCount(0)

  // Con recetas: sin conexión los resultados se van, como antes; al volver el campo se usa y se cierra.
  await agregaRecetaYVuelveAlCalendario(p, 'Tortilla')
  await abreElDia(p, D17)
  await buscadorDe(p, 'almuerzo').click()
  await expect(resultadosDe(p, 'almuerzo')).toHaveText(['Tortilla'])
  await sinConexion(ana)
  await expect(resultadosDe(p, 'almuerzo')).toHaveCount(0)
  await expect(mensajeDe(p, 'almuerzo')).toHaveCount(0)
  await conConexion(ana)
  await expect(buscadorDe(p, 'almuerzo')).toBeEnabled()
  await buscadorDe(p, 'almuerzo').click()
  await expect(resultadosDe(p, 'almuerzo')).toHaveText(['Tortilla'])
  await p.locator('section.detalle h2').click()
  await expect(resultadosDe(p, 'almuerzo')).toHaveCount(0)

  await cierra(ana)
})

// ======================================================================
// Flujo 8: Compras sin nada para comprar
// ======================================================================
test('Flujo 8: Compras sin nada para comprar', async ({ browser }) => {
  const ana = await anaCreaCasa(browser)
  const p = ana.page
  const sinLosDosTextos = async () => {
    await expect(p.getByText(NADA, { exact: true })).toHaveCount(0)
    await expect(p.getByText(SIN_INGREDIENTES, { exact: true })).toHaveCount(0)
  }

  // 1
  await abreCompras(p)
  await verElegido(p, 'Esta semana')
  await verFechas(p, 'Del 13 al 19 de diciembre')
  await verNada(p)

  // 2
  await receta(p, 'Agua')
  await personas(p, d(17), 'almuerzo', '4')
  await abreCompras(p)
  await verNada(p)

  // 3
  await agrega(p, d(17), 'almuerzo', 'Agua')
  await abreCompras(p)
  await verSinIngredientes(p)

  // 4
  await tocaRango(p, 'Semana que viene')
  await verNada(p)

  // 5
  await eligeFechas(p, d(18), d(17))
  await expect(p.getByRole('alert')).toHaveText(FECHAS_AL_REVES)
  await expect(fechasDelRango(p)).toHaveCount(0)
  await expect(seccion(p).locator('ul.lista-de-compras li')).toHaveCount(0)
  await sinLosDosTextos()

  // 6
  await conexionLenta(ana)
  await eligeFechas(p, d(1, 3, 2027), d(5, 3, 2027))
  await expect(seccion(p).getByText('Cargando…', { exact: true })).toBeVisible()
  await sinLosDosTextos()
  await expect(p.getByText(NADA, { exact: true })).toBeVisible({ timeout: 30_000 })
  await conexionNormal(ana)

  // 7
  await recargaConConexion(p)
  await sinConexion(ana)
  await abreCompras(p)
  await verElegido(p, 'Esta semana')
  await verSinIngredientes(p)
  await tocaRango(p, 'Semana que viene')
  await verNada(p)

  // 8
  // El del 1 al 5 de marzo se miró en el paso 6 y quedó guardado (sección 10 de docs/spec.md): sin conexión se ve igual. Extra, no está en el procedimiento.
  await eligeFechas(p, d(1, 3, 2027), d(5, 3, 2027))
  await verNada(p)
  await eligeFechas(p, d(8, 4, 2027), d(12, 4, 2027))
  await expect(p.getByText(RANGO_SIN_GUARDAR, { exact: true })).toBeVisible()
  await sinLosDosTextos()

  // 9
  await conConexion(ana)
  await tocaPestana(p, 'Recetas')
  await abreLaListaDeRecetas(p)
  await abre(p, 'Agua')
  await tocaEditar(p)
  await cargaAlFinal(p, ing('Hielo (1)'))
  await guardaYVe(p, 'Agua')
  await abreCompras(p)
  await tocaRango(p, 'Esta semana')
  await verLista(p, ['Hielo 1'])
  await sinLosDosTextos()

  await cierra(ana)
})

// ======================================================================
// Flujo 9: la vista previa al compartir
// ======================================================================
const ETIQUETAS = ['og:title', 'og:description', 'description', 'og:image'] as const

/** Las etiquetas `meta` para compartir de una página, leídas de su HTML. */
function leerEtiquetas(html: string): Record<(typeof ETIQUETAS)[number], string | undefined> {
  const metas = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0])
  const valor = (clave: string) => {
    const tag = metas.find((m) => new RegExp(`(?:property|name)\\s*=\\s*["']${clave}["']`, 'i').test(m))
    return tag?.match(/content\s*=\s*"([^"]*)"/i)?.[1] ?? tag?.match(/content\s*=\s*'([^']*)'/i)?.[1]
  }
  return { 'og:title': valor('og:title'), 'og:description': valor('og:description'), description: valor('description'), 'og:image': valor('og:image') }
}

test('Flujo 9: la vista previa al compartir', async ({ browser, request }) => {
  // 1
  const respuesta = await request.get('/')
  expect(respuesta.ok()).toBe(true)
  const etiquetas = leerEtiquetas(await respuesta.text())
  expect(etiquetas['og:title']).toBe('Menú')
  expect(etiquetas['og:description']).toBe(DESCRIPCION)
  expect(etiquetas.description).toBe(DESCRIPCION)
  expect(etiquetas['og:image']).toMatch(/^https:\/\/menu\.reimon\.dev\/\S+/)

  // 2
  const ruta = new URL(etiquetas['og:image']!).pathname
  const imagen = await request.get(ruta)
  expect(imagen.status()).toBe(200)
  expect(imagen.headers()['content-type']).toMatch(/^image\//)
  expect((await imagen.body()).length).toBeGreaterThan(1000)

  // 3
  const ana = await celularConReloj(browser)
  await abreYEntra(ana.page, 'Ana')
  await creaGrupo(ana.page, 'Casa')
  const link = await copiaElLink(ana.page)
  const delLink = await request.get(link)
  expect(delLink.ok()).toBe(true)
  const html = await delLink.text()
  expect(leerEtiquetas(html)).toEqual(etiquetas)
  const codigo = new URL(link).searchParams.values().next().value ?? link.split(/[/=]/).pop()!
  for (const clave of ETIQUETAS) {
    const v = etiquetas[clave]!
    for (const prohibido of ['Casa', 'Ana', codigo]) expect(v, `${clave} no lleva «${prohibido}»`).not.toContain(prohibido)
  }
  const metasDelLink = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]).join('\n')
  for (const prohibido of ['Casa', 'Ana', codigo]) expect(metasDelLink, `ninguna etiqueta lleva «${prohibido}»`).not.toContain(prohibido)

  await cierra(ana)
})
