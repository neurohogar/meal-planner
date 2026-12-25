import { expect, test } from '@playwright/test'
import { ACCION_FALLIDA, abreElLink, abreYEntra, cancela, celular, confirma, copiaElLink, creaGrupo, limpiarLaBase, verGrupo, verMiembros, verSinGrupo } from './ayuda'
import {
  DESCARTAR, ERROR_CANTIDAD, ERROR_CARBOHIDRATOS, ERROR_INGREDIENTE_LARGO, ERROR_INGREDIENTE_SIN_NOMBRE, ERROR_NOMBRE_LARGO,
  ERROR_NOMBRE_VACIO, ERROR_NOTA_LARGA, ERROR_PORCIONES, ERROR_UNIDAD_LARGA, FRIO, OTRO_MIEMBRO, RECETA_BORRADA,
  abre, agregaReceta, agregaYVuelve, anaYBetoEnCasa, aseguraFilas, avisoOtroMiembro, borra, buscador, tocaPestana, campoCarbos, campoNombre,
  campoNota, campoPorciones, cancelarForm, cargaAlFinal, cierra, completa, dejaPasar, descarta, editaDesdeLaLista, encabezado,
  filas, guardaYVe, indiceDeFila, guardar, ingCantidad, ingNombre, ingUnidad, ingredientes, letras, listaDeRecetas, llenaFila, mas, noHayCon, RECETAS_SIN_NINGUNA,
  notaVista, preguntaBorrar, quitaFila, sugerenciasDe, tocaEditar, verFilasEscritas, verLaLista, verReceta, verSugerencias, volver, yaHay,
} from './recetas-ayuda'

import { conConexion, corteSinAviso, sinConexion, verApagado, verPrendido, vuelveLaSenal } from './sin-conexion-ayuda'

test.beforeEach(limpiarLaBase)
test.setTimeout(300_000)

test('Flujo 1: la pestaña Recetas y el encabezado', async ({ browser }) => {
  const ana = await celular(browser)
  const beto = await celular(browser)

  // 1
  await abreYEntra(ana.page, 'Ana')
  await creaGrupo(ana.page, 'Casa')

  // 2
  await ana.page.reload()
  await expect(ana.page.getByRole('heading', { name: /^[A-Z][a-z]+ \d{4}$/, level: 2 })).toBeVisible()
  await expect(buscador(ana.page)).toHaveCount(0)

  // 3
  const barra = ana.page.getByRole('navigation', { name: 'Pestañas' })
  await expect(barra.getByRole('button')).toHaveText(['Calendario', 'Recetas', 'Compras'])

  // 4
  await tocaPestana(ana.page, 'Recetas')
  await expect(buscador(ana.page)).toBeVisible()
  await expect(ana.page.getByText(RECETAS_SIN_NINGUNA, { exact: true })).toBeVisible()
  await expect(mas(ana.page)).toBeVisible()
  await expect(mas(ana.page)).toHaveText('+')

  // 5
  await ana.page.locator('header.encabezado').getByRole('button', { name: 'Casa', exact: true }).click()
  await verGrupo(ana.page, 'Casa')
  await verMiembros(ana.page, ['Ana'])
  await expect(ana.page.getByTestId('link')).toBeVisible()
  await tocaPestana(ana.page, 'Recetas')
  await expect(buscador(ana.page)).toBeVisible()
  await ana.page.locator('header.encabezado').getByRole('button', { name: 'Casa', exact: true }).click()

  // 6
  const link = await copiaElLink(ana.page)
  await abreYEntra(beto.page, 'Beto')
  await abreElLink(beto.page, link)
  await verGrupo(beto.page, 'Casa')
  await expect(buscador(beto.page)).toHaveCount(0)

  // 7
  await beto.page.reload()
  await expect(beto.page.getByRole('heading', { name: /^[A-Z][a-z]+ \d{4}$/, level: 2 })).toBeVisible()
  await tocaPestana(beto.page, 'Recetas')
  await expect(buscador(beto.page)).toBeVisible()
  await expect(beto.page.getByText(RECETAS_SIN_NINGUNA, { exact: true })).toBeVisible()

  // 8
  const otra = await ana.contexto.newPage()
  await ana.page.close()
  await otra.goto('/')
  await expect(otra.getByRole('heading', { name: /^[A-Z][a-z]+ \d{4}$/, level: 2 })).toBeVisible()
  await expect(buscador(otra)).toHaveCount(0)

  await cierra(ana, beto)
})

test('Flujo 2: agregar una receta completa', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)

  // 1
  await mas(ana.page).click()
  await expect(encabezado(ana.page, 'Agregar receta')).toBeVisible()
  await expect(campoNombre(ana.page)).toHaveValue('')
  await expect(guardar(ana.page)).toBeVisible()
  await expect(cancelarForm(ana.page)).toBeVisible()

  // 2
  await campoNombre(ana.page).fill('  Tarta de zapallo  ')

  // 3 y 4
  await completa(ana.page, {
    filas: [
      { nombre: '  Zapallo  ', cantidad: '1.5', unidad: 'kg' },
      { nombre: 'Cebolla', cantidad: '2' },
      { nombre: 'Sal', unidad: 'a gusto' },
      { nombre: 'Pimienta' },
      {},
      { nombre: 'Cebolla', cantidad: '0,5', unidad: 'taza' },
    ],
  })

  // 5
  await completa(ana.page, { porciones: '4', carbos: '45', nota: '  Al horno 40 minutos  ' })
  await guardaYVe(ana.page, 'Tarta de zapallo')

  // 6
  await verReceta(ana.page, {
    nombre: 'Tarta de zapallo',
    ingredientes: ['Zapallo 1,5 kg', 'Cebolla 2', 'Sal a gusto', 'Pimienta', 'Cebolla 0,5 taza'],
    rinde: 'Rinde 4 porciones',
    carbos: 45,
    nota: 'Al horno 40 minutos',
  })
  await expect(ingredientes(ana.page)).toHaveCount(5)
  await expect(ana.page.getByRole('button', { name: 'Editar', exact: true })).toBeVisible()
  await expect(ana.page.getByRole('button', { name: 'Borrar', exact: true })).toBeVisible()

  // 7
  await expect(ana.page.getByText(/cargó|cargada|creó|creada|agregó|agregada|por Ana|\d{4}-\d{2}-\d{2}/i)).toHaveCount(0)
  await expect(ana.page.locator('main').getByText('Ana', { exact: true })).toHaveCount(0)

  // 8
  await volver(ana.page)
  await verLaLista(ana.page, ['Tarta de zapallo'])
  await expect(ana.page.getByText('Zapallo 1,5 kg')).toHaveCount(0)
  await expect(ana.page.getByText('Al horno 40 minutos')).toHaveCount(0)

  // 9
  await agregaReceta(ana.page, 'Ensalada')
  await verReceta(ana.page, { nombre: 'Ensalada', ingredientes: [], rinde: null, carbos: null, nota: null })
  await expect(ana.page.getByRole('heading', { name: 'Ingredientes' })).toHaveCount(0)
  await expect(ana.page.getByRole('heading', { name: 'Nota' })).toHaveCount(0)

  // 10
  await verLaLista(beto.page, ['Ensalada', 'Tarta de zapallo'], FRIO)

  // 11
  await volver(ana.page)
  await agregaReceta(ana.page, 'Pan casero', { porciones: '1', carbos: '3000' })
  await verReceta(ana.page, { nombre: 'Pan casero', rinde: 'Rinde 1 porción', carbos: 3000 })
  await expect(ana.page.getByRole('alertdialog')).toHaveCount(0)
  await expect(ana.page.getByRole('alert')).toHaveCount(0)

  // 12
  await tocaEditar(ana.page)
  await campoPorciones(ana.page).fill('50')
  await guardaYVe(ana.page, 'Pan casero')
  await verReceta(ana.page, { nombre: 'Pan casero', rinde: 'Rinde 50 porciones' })

  await cierra(ana, beto)
})

test('Flujo 3: errores al guardar', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await mas(p).click()
  await completa(p, { nombre: 'Pan casero', filas: [{ nombre: 'Harina', cantidad: '500', unidad: 'gramos' }] })

  // 2
  const casos: { campo: string; valores: string[]; error: string; poner: (v: string) => Promise<void>; bueno: string }[] = [
    { campo: 'Nombre', valores: ['', '   '], error: ERROR_NOMBRE_VACIO, bueno: 'Pan casero', poner: (v) => campoNombre(p).fill(v) },
    { campo: 'Nombre', valores: [letras(81)], error: ERROR_NOMBRE_LARGO, bueno: 'Pan casero', poner: (v) => campoNombre(p).fill(v) },
    { campo: 'Nombre del ingrediente', valores: [letras(61)], error: ERROR_INGREDIENTE_LARGO, bueno: 'Harina', poner: (v) => ingNombre(p, 0).fill(v) },
    { campo: 'Cantidad', valores: ['0', '-2', 'mucho'], error: ERROR_CANTIDAD, bueno: '500', poner: (v) => ingCantidad(p, 0).fill(v) },
    { campo: 'Unidad', valores: [letras(21)], error: ERROR_UNIDAD_LARGA, bueno: 'gramos', poner: (v) => ingUnidad(p, 0).fill(v) },
    { campo: 'Porciones', valores: ['0', '51', '60', '1,5', '-4', 'muchas'], error: ERROR_PORCIONES, bueno: '', poner: (v) => campoPorciones(p).fill(v) },
    { campo: 'Carbohidratos por porción', valores: ['-1', '12,5', 'muchos'], error: ERROR_CARBOHIDRATOS, bueno: '', poner: (v) => campoCarbos(p).fill(v) },
    { campo: 'Nota', valores: [letras(1001)], error: ERROR_NOTA_LARGA, bueno: '', poner: (v) => campoNota(p).fill(v) },
  ]
  for (const caso of casos) {
    for (const valor of caso.valores) {
      await test.step(`${caso.campo}: «${valor.slice(0, 12)}» (${valor.length})`, async () => {
        await caso.poner(valor)
        await guardar(p).click()
        await expect(p.getByText(caso.error)).toBeVisible()
        await expect(encabezado(p, 'Agregar receta')).toBeVisible()
        await expect(listaDeRecetas(beto.page).getByRole('button', { name: 'Pan casero' })).toHaveCount(0)
        await caso.poner(caso.bueno)
      })
    }
  }

  // 3
  await ingNombre(p, 0).fill('')
  await guardar(p).click()
  await expect(p.getByText(ERROR_INGREDIENTE_SIN_NOMBRE)).toBeVisible()
  await ingCantidad(p, 0).fill('')
  await guardar(p).click()
  await expect(p.getByText(ERROR_INGREDIENTE_SIN_NOMBRE)).toBeVisible()
  await expect(encabezado(p, 'Agregar receta')).toBeVisible()

  // 4
  await completa(p, {
    nombre: `  ${letras(80)}  `,
    filas: [{ nombre: `  ${letras(60)}  `, unidad: letras(20) }],
    nota: letras(1000),
  })
  await guardaYVe(p, letras(80))
  await verLaLista(beto.page, [letras(80)])

  // 5
  await volver(p)
  await mas(p).click()
  await campoNombre(p).fill('Limonada')
  await cancelarForm(p).click()
  await expect(p.getByRole('alertdialog')).toContainText(DESCARTAR)
  await cancela(p)
  await expect(encabezado(p, 'Agregar receta')).toBeVisible()
  await expect(campoNombre(p)).toHaveValue('Limonada')

  // 6
  await cancelarForm(p).click()
  await confirma(p)
  await expect(buscador(p)).toBeVisible()
  await verLaLista(p, [letras(80)])
  await expect(p.getByRole('button', { name: 'Limonada' })).toHaveCount(0)

  // 7
  await mas(p).click()
  await cancelarForm(p).click()
  await expect(p.getByRole('alertdialog')).toHaveCount(0)
  await expect(buscador(p)).toBeVisible()

  await cierra(ana, beto)
})

test('Flujo 4: nombre único', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await agregaYVuelve(p, 'Tarta de zapallo')
  await agregaYVuelve(p, 'Limonada')

  // 2
  await mas(p).click()
  await campoNombre(p).fill('tarta de zapállo ')
  await guardar(p).click()
  await expect(p.getByText(yaHay('Tarta de zapallo'))).toBeVisible()
  await descarta(p)
  await verLaLista(p, ['Limonada', 'Tarta de zapallo'])

  // 3
  await mas(p).click()
  await campoNombre(p).fill('  TARTA DE ZAPALLO')
  await guardar(p).click()
  await expect(p.getByText(yaHay('Tarta de zapallo'))).toBeVisible()
  await descarta(p)
  await verLaLista(p, ['Limonada', 'Tarta de zapallo'])

  // 4
  await editaDesdeLaLista(p, 'Tarta de zapallo')
  await campoNombre(p).fill('Tarta de Zapállo  ')
  await guardaYVe(p, 'Tarta de Zapállo')
  await volver(p)
  await verLaLista(p, ['Limonada', 'Tarta de Zapállo'])

  // 5
  await editaDesdeLaLista(p, 'Limonada')
  await campoNombre(p).fill('tarta de zapallo')
  await guardar(p).click()
  await expect(p.getByText(yaHay('Tarta de Zapállo'))).toBeVisible()
  await descarta(p)
  await verReceta(p, { nombre: 'Limonada' })
  await volver(p)
  await verLaLista(p, ['Limonada', 'Tarta de Zapállo'])

  // 6
  await verLaLista(beto.page, ['Limonada', 'Tarta de Zapállo'])
  await mas(p).click()
  await mas(beto.page).click()
  await campoNombre(p).fill('Guiso de lentejas')
  await campoNombre(beto.page).fill('guiso de lentejas')
  await guardaYVe(p, 'Guiso de lentejas')
  await guardar(beto.page).click()
  await expect(beto.page.getByText(yaHay('Guiso de lentejas'))).toBeVisible()
  await descarta(beto.page)
  await volver(p)
  await verLaLista(p, ['Guiso de lentejas', 'Limonada', 'Tarta de Zapállo'])
  await verLaLista(beto.page, ['Guiso de lentejas', 'Limonada', 'Tarta de Zapállo'])

  // 7
  const caro = await celular(browser)
  await abreYEntra(caro.page, 'Caro')
  await creaGrupo(caro.page, 'Oficina')
  await caro.page.getByRole('navigation', { name: 'Pestañas' }).getByRole('button', { name: 'Recetas' }).click()
  await agregaReceta(caro.page, 'Tarta de zapallo')
  await expect(caro.page.getByRole('alert')).toHaveCount(0)

  await cierra(ana, beto, caro)
})

test('Flujo 5: lista y buscador', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  for (const nombre of ['Tarta de zapallo', 'ensalada César', 'Arroz con leche', 'Éclair de chocolate', 'limonada']) await agregaYVuelve(p, nombre)

  // 2
  const cinco = ['Arroz con leche', 'Éclair de chocolate', 'ensalada César', 'limonada', 'Tarta de zapallo']
  await verLaLista(p, cinco)

  // 3
  await editaDesdeLaLista(p, 'limonada')
  await completa(p, { filas: [{ nombre: 'Limón', cantidad: '4' }, { nombre: 'Azúcar', unidad: 'taza' }] })
  await guardaYVe(p, 'limonada')
  await volver(p)
  await editaDesdeLaLista(p, 'Tarta de zapallo')
  await completa(p, { filas: [{ nombre: 'Queso', cantidad: '200', unidad: 'gramos' }], porciones: '6', carbos: '30', nota: 'Con masa casera' })
  await guardaYVe(p, 'Tarta de zapallo')
  await volver(p)
  await agregaYVuelve(p, 'Pollo al limón')
  const seis = ['Arroz con leche', 'Éclair de chocolate', 'ensalada César', 'limonada', 'Pollo al limón', 'Tarta de zapallo']
  await verLaLista(p, seis)

  // 4
  await buscador(p).pressSequentially('l')
  await verLaLista(p, seis)
  for (const [escrito, esperado] of [['i', 2], ['m', 2], ['o', 2], ['n', 2]] as const) {
    await buscador(p).pressSequentially(escrito)
    await expect(listaDeRecetas(p)).toHaveCount(esperado)
  }
  await verLaLista(p, ['limonada', 'Pollo al limón'])
  await expect(ingredientes(p)).toHaveCount(0)

  // 5
  await buscador(p).fill('')
  await buscador(p).fill('LIMÓN')
  await verLaLista(p, ['limonada', 'Pollo al limón'])

  // 6
  await buscador(p).fill('queso')
  await verLaLista(p, ['Tarta de zapallo'])
  await buscador(p).fill('casera')
  await verLaLista(p, ['Tarta de zapallo'])
  await buscador(p).fill('ada')
  await verLaLista(p, ['ensalada César', 'limonada'])

  // 7
  for (const texto of ['taza', 'gramos', '200', '6', 'porciones', '30']) {
    await buscador(p).fill(texto)
    await expect(p.getByText(noHayCon(texto), { exact: true })).toBeVisible()
    await expect(listaDeRecetas(p)).toHaveCount(0)
  }

  // 8
  await buscador(p).fill('')
  await verLaLista(p, seis)

  // 9
  await abre(p, 'Tarta de zapallo')
  await verReceta(p, { nombre: 'Tarta de zapallo', ingredientes: ['Queso 200 gramos'], rinde: 'Rinde 6 porciones', carbos: 30, nota: 'Con masa casera' })
  await expect(p.getByRole('button', { name: 'Editar', exact: true })).toBeVisible()
  await expect(p.getByRole('button', { name: 'Borrar', exact: true })).toBeVisible()

  await cierra(ana, beto)
})

test('Flujo 6: sugerencias', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await agregaYVuelve(p, 'Limonada', { filas: [{ nombre: 'Limón', cantidad: '4' }, { nombre: 'Azúcar', cantidad: '1', unidad: 'taza' }, { nombre: 'Agua', cantidad: '1', unidad: 'litro' }] })
  await agregaYVuelve(p, 'Tarta de zapallo', {
    filas: [
      { nombre: 'Zapallo', cantidad: '1', unidad: 'kg' },
      { nombre: 'Queso crema', cantidad: '200', unidad: 'gramos' },
      { nombre: 'Cebolla de verdeo', cantidad: '2', unidad: 'tallos' },
      { nombre: 'Sal', unidad: 'a gusto' },
    ],
  })

  // 2
  await mas(p).click()
  await ingNombre(p, 0).fill('LIMON')
  await verSugerencias(p, ['Limón'])
  await ingNombre(p, 0).fill('al')
  await verSugerencias(p, ['Zapallo', 'Sal'])
  await ingNombre(p, 0).fill('taza')
  await verSugerencias(p, [])

  // 3
  await ingNombre(p, 0).fill('')
  await ingUnidad(p, 0).fill('ta')
  await verSugerencias(p, ['taza', 'tallos'])
  await ingUnidad(p, 0).fill('lim')
  await verSugerencias(p, [])

  // 4
  await ingUnidad(p, 0).fill('')
  await ingNombre(p, 0).fill('queso')
  await p.getByRole('button', { name: 'Queso crema', exact: true }).click()
  await expect(ingNombre(p, 0)).toHaveValue('Queso crema')
  await ingUnidad(p, 0).fill('TA')
  await p.getByRole('button', { name: 'taza', exact: true }).click()
  await expect(ingUnidad(p, 0)).toHaveValue('taza')

  // 5
  await aseguraFilas(p, 2)
  // La sugerencia sale mientras escribe «Queso»; al completar «Queso rallado» ya no coincide y no se elige.
  await ingNombre(p, 1).pressSequentially('Queso')
  await verSugerencias(p, ['Queso crema'])
  await ingNombre(p, 1).pressSequentially(' rallado')
  await verSugerencias(p, [])
  await expect(ingNombre(p, 1)).toHaveValue('Queso rallado')
  await campoNombre(p).fill('Ensalada')
  await guardaYVe(p, 'Ensalada')
  await verReceta(p, { nombre: 'Ensalada', ingredientes: ['Queso crema taza', 'Queso rallado'] })

  // 6
  await agregaYVuelve(beto.page, 'Pollo al limón', { filas: [{ nombre: 'limon', cantidad: '2' }] })
  await volver(p)
  await mas(p).click()
  await ingNombre(p, 0).fill('limo')
  await expect.poll(async () => (await sugerenciasDe(p).allTextContents()).length).toBe(1)
  expect(['Limón', 'limon']).toContain((await sugerenciasDe(p).allTextContents())[0])
  await descarta(p)

  // 7
  await abre(beto.page, 'Tarta de zapallo')
  await borra(beto.page, 'Tarta de zapallo')
  await verLaLista(p, ['Ensalada', 'Limonada', 'Pollo al limón'], FRIO)
  await mas(p).click()
  // «al» ya no sugiere «Zapallo» ni «Sal»: lo único que queda con «al» es «Queso rallado», de «Ensalada».
  await ingNombre(p, 0).fill('al')
  await verSugerencias(p, ['Queso rallado'])
  await ingNombre(p, 0).fill('')
  await ingUnidad(p, 0).fill('ta')
  await verSugerencias(p, ['taza'])

  await cierra(ana, beto)
})

const TARTA = {
  filas: [
    { nombre: 'Zapallo', cantidad: '1', unidad: 'kg' },
    { nombre: 'Cebolla', cantidad: '2' },
    { nombre: 'Sal', unidad: 'a gusto' },
  ],
  porciones: '4',
  carbos: '45',
  nota: 'Al horno 40 minutos',
}

test('Flujo 7: editar', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await agregaReceta(p, 'Tarta de zapallo', TARTA)

  // 2
  await tocaEditar(p)
  await expect(campoNombre(p)).toHaveValue('Tarta de zapallo')
  await verFilasEscritas(p, ['Zapallo 1 kg', 'Cebolla 2', 'Sal a gusto'])
  await expect(campoPorciones(p)).toHaveValue('4')
  await expect(campoCarbos(p)).toHaveValue('45')
  await expect(campoNota(p)).toHaveValue('Al horno 40 minutos')
  await expect(p.getByRole('button', { name: /subir|bajar|mover|arriba|abajo/i })).toHaveCount(0)
  await expect(p.locator('[draggable="true"]')).toHaveCount(0)

  // 3
  await quitaFila(p, 'Cebolla')
  await cargaAlFinal(p, { nombre: 'Queso', cantidad: '200', unidad: 'gramos' })
  await ingCantidad(p, 0).fill('1.5')
  await guardaYVe(p, 'Tarta de zapallo')
  await verReceta(p, { nombre: 'Tarta de zapallo', ingredientes: ['Zapallo 1,5 kg', 'Sal a gusto', 'Queso 200 gramos'] })

  // 4
  await tocaEditar(p)
  await campoPorciones(p).fill('8')
  await guardaYVe(p, 'Tarta de zapallo')
  await verReceta(p, {
    nombre: 'Tarta de zapallo',
    ingredientes: ['Zapallo 1,5 kg', 'Sal a gusto', 'Queso 200 gramos'],
    rinde: 'Rinde 8 porciones',
    carbos: 45,
  })

  // 5
  await tocaEditar(p)
  await campoPorciones(p).fill('')
  await campoCarbos(p).fill('')
  await campoNota(p).fill('   ')
  await guardaYVe(p, 'Tarta de zapallo')
  await verReceta(p, { nombre: 'Tarta de zapallo', rinde: null, carbos: null, nota: null })
  await expect(p.getByRole('heading', { name: 'Nota' })).toHaveCount(0)

  // 6
  await tocaEditar(p)
  await cancelarForm(p).click()
  await expect(p.getByRole('alertdialog')).toHaveCount(0)
  await verReceta(p, { nombre: 'Tarta de zapallo' })

  // 7
  await tocaEditar(p)
  await campoCarbos(p).fill('-1')
  await guardar(p).click()
  await expect(p.getByText(ERROR_CARBOHIDRATOS)).toBeVisible()
  await expect(encabezado(p, 'Editar receta')).toBeVisible()
  await descarta(p)
  await verReceta(p, { nombre: 'Tarta de zapallo', rinde: null, carbos: null, nota: null })
  await tocaEditar(p)
  await campoPorciones(p).fill('1,5')
  await guardar(p).click()
  await expect(p.getByText(ERROR_PORCIONES)).toBeVisible()
  await expect(encabezado(p, 'Editar receta')).toBeVisible()
  await descarta(p)
  await verReceta(p, { nombre: 'Tarta de zapallo', rinde: null, carbos: null, nota: null })

  await cierra(ana, beto)
})

test('Flujo 8: borrar', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await agregaYVuelve(p, 'Limonada')
  await agregaYVuelve(p, 'Tarta de zapallo')
  await verLaLista(beto.page, ['Limonada', 'Tarta de zapallo'], FRIO)

  // 2
  await abre(p, 'Tarta de zapallo')
  await p.getByRole('button', { name: 'Borrar', exact: true }).click()
  await expect(p.getByRole('alertdialog')).toHaveText(new RegExp(preguntaBorrar('Tarta de zapallo').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))

  // 3
  await cancela(p)
  await verReceta(p, { nombre: 'Tarta de zapallo' })
  await expect(p.getByRole('alertdialog')).toHaveCount(0)

  // 4
  await p.getByRole('button', { name: 'Borrar', exact: true }).click()
  await confirma(p)
  await expect(buscador(p)).toBeVisible()
  await verLaLista(p, ['Limonada'])
  await verLaLista(beto.page, ['Limonada'])

  await cierra(ana, beto)
})

test('Flujo 9: cambios de otro miembro', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page

  // 1
  await agregaYVuelve(p, 'Limonada')
  await agregaYVuelve(p, 'Tarta de zapallo', {
    filas: [{ nombre: 'Zapallo', cantidad: '1', unidad: 'kg' }, { nombre: 'Cebolla', cantidad: '2' }],
    porciones: '4',
    carbos: '30',
    nota: 'Al horno 40 minutos',
  })
  await verLaLista(beto.page, ['Limonada', 'Tarta de zapallo'], FRIO)

  // 2
  await agregaYVuelve(beto.page, 'Ensalada')
  await verLaLista(p, ['Ensalada', 'Limonada', 'Tarta de zapallo'])

  // 3
  await editaDesdeLaLista(beto.page, 'Limonada')
  await campoNombre(beto.page).fill('Limonada de menta')
  await guardaYVe(beto.page, 'Limonada de menta')
  await volver(beto.page)
  await verLaLista(p, ['Ensalada', 'Limonada de menta', 'Tarta de zapallo'])

  // 4
  await abre(p, 'Tarta de zapallo')
  await editaDesdeLaLista(beto.page, 'Tarta de zapallo')
  await campoNombre(beto.page).fill('Tarta de calabaza')
  await llenaFila(beto.page, 1, { nombre: 'Cebolla morada', cantidad: '3' })
  await completa(beto.page, { porciones: '6', carbos: '28', nota: 'Al horno 30 minutos' })
  await guardaYVe(beto.page, 'Tarta de calabaza')
  await verReceta(p, {
    nombre: 'Tarta de calabaza',
    ingredientes: ['Zapallo 1 kg', 'Cebolla morada 3'],
    rinde: 'Rinde 6 porciones',
    carbos: 28,
    nota: 'Al horno 30 minutos',
  })

  // 5
  await tocaEditar(p)
  await campoNota(p).fill('algo escrito sin guardar')
  await borra(beto.page, 'Tarta de calabaza')
  await expect(p.getByText(RECETA_BORRADA)).toBeVisible()
  await expect(buscador(p)).toBeVisible()
  await verLaLista(p, ['Ensalada', 'Limonada de menta'])

  // 6
  await abre(p, 'Ensalada')
  await expect(p.getByText(RECETA_BORRADA)).toHaveCount(0)
  await abre(beto.page, 'Ensalada')
  await borra(beto.page, 'Ensalada')
  await expect(p.getByText(RECETA_BORRADA)).toBeVisible()
  await expect(buscador(p)).toBeVisible()
  await verLaLista(p, ['Limonada de menta'])

  await cierra(ana, beto)
})

test('Flujo 10: quien no es del grupo', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const caro = await celular(browser)
  const dani = await celular(browser)

  // 1
  await agregaYVuelve(ana.page, 'Limonada')

  // 2
  await abreYEntra(caro.page, 'Caro')
  await creaGrupo(caro.page, 'Oficina')
  await caro.page.reload()
  await expect(caro.page.getByRole('heading', { name: /^[A-Z][a-z]+ \d{4}$/, level: 2 })).toBeVisible()
  await tocaPestana(caro.page, 'Recetas')
  await expect(buscador(caro.page)).toBeVisible()
  await expect(caro.page.getByText(RECETAS_SIN_NINGUNA, { exact: true })).toBeVisible()
  await buscador(caro.page).fill('limo')
  await expect(caro.page.getByText('Limonada')).toHaveCount(0)
  await expect(caro.page.getByText(RECETAS_SIN_NINGUNA, { exact: true })).toBeVisible()

  // 3
  await abreYEntra(dani.page, 'Dani')
  await verSinGrupo(dani.page)
  await expect(dani.page.getByRole('navigation', { name: 'Pestañas' })).toHaveCount(0)
  await expect(dani.page.getByRole('button', { name: 'Recetas' })).toHaveCount(0)
  await expect(dani.page.getByRole('button', { name: 'Calendario' })).toHaveCount(0)
  await expect(buscador(dani.page)).toHaveCount(0)

  // 4
  await verLaLista(beto.page, ['Limonada'], FRIO)
  await agregaYVuelve(beto.page, 'Tarta de zapallo')
  await editaDesdeLaLista(beto.page, 'Limonada')
  await campoNota(beto.page).fill('Con hielo')
  await guardaYVe(beto.page, 'Limonada')
  await volver(beto.page)
  await abre(beto.page, 'Tarta de zapallo')
  await borra(beto.page, 'Tarta de zapallo')
  await verLaLista(beto.page, ['Limonada'])
  await verLaLista(ana.page, ['Limonada'])
  await abre(ana.page, 'Limonada')
  await verReceta(ana.page, { nombre: 'Limonada', nota: 'Con hielo' })

  await cierra(ana, beto, caro, dani)
})

test('Flujo 11: si falla, no cambia nada', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const p = ana.page
  const aviso = p.getByText(ACCION_FALLIDA).first()

  // 1
  await agregaYVuelve(p, 'Limonada')
  await verLaLista(beto.page, ['Limonada'], FRIO)

  // 2
  await mas(p).click()
  await campoNombre(p).fill('Tarta de zapallo')
  await corteSinAviso(ana)
  await guardar(p).click()
  await expect(aviso).toBeVisible()

  // 3
  await descarta(p)
  await abre(p, 'Limonada')
  await tocaEditar(p)
  await campoNombre(p).fill('Jugo')
  await guardar(p).click()
  await expect(aviso).toBeVisible()
  await descarta(p)
  await verReceta(p, { nombre: 'Limonada' })
  await p.getByRole('button', { name: 'Borrar', exact: true }).click()
  await confirma(p)
  await expect(aviso).toBeVisible()

  // 4
  await vuelveLaSenal(ana)
  await p.reload()
  await tocaPestana(p, 'Recetas')
  await verLaLista(p, ['Limonada'])
  await abre(p, 'Limonada')
  await verReceta(p, { nombre: 'Limonada', ingredientes: [], rinde: null, carbos: null, nota: null })
  await verLaLista(beto.page, ['Limonada'])

  // 5
  await volver(p)
  await sinConexion(ana)
  await verApagado(mas(p))
  await abre(p, 'Limonada')
  await verApagado(p.getByRole('button', { name: 'Editar', exact: true }))
  await verApagado(p.getByRole('button', { name: 'Borrar', exact: true }))
  await conConexion(ana)
  await verPrendido(p.getByRole('button', { name: 'Editar', exact: true }))
  await verPrendido(p.getByRole('button', { name: 'Borrar', exact: true }))
  await volver(p)
  await verPrendido(mas(p))

  await cierra(ana, beto)
})

test('Flujo 12: el formulario abierto cuando otro miembro guarda la misma receta', async ({ browser }) => {
  const { ana, beto } = await anaYBetoEnCasa(browser)
  const a = ana.page
  const b = beto.page
  const nombre = 'Tarta de zapallo'
  const sinAviso = async () => {
    await dejaPasar(a)
    await expect(avisoOtroMiembro(a)).toHaveCount(0)
  }
  /** Beto edita la receta (que ya tiene abierta), hace los cambios y guarda. */
  const betoGuarda = async (cambios: () => Promise<void>) => {
    await tocaEditar(b)
    await cambios()
    await guardaYVe(b, nombre)
  }
  const ingredientesDe = async (page: typeof a, esperados: string[]) => {
    await expect(ingredientes(page)).toHaveText(esperados)
  }

  // 1
  await agregaYVuelve(a, nombre, {
    filas: [{ nombre: 'Zapallo', cantidad: '1', unidad: 'kg' }, { nombre: 'Cebolla', cantidad: '2' }, { nombre: 'Sal', unidad: 'a gusto' }],
    porciones: '4',
    carbos: '30',
    nota: 'Horno fuerte',
  })
  await verLaLista(b, [nombre], FRIO)
  await abre(b, nombre)

  // 2
  await abre(a, nombre)
  await tocaEditar(a)
  await campoCarbos(a).fill('35')

  // 3
  await betoGuarda(async () => {
    await campoPorciones(b).fill('6')
    await campoCarbos(b).fill('28')
  })

  // 4
  await expect(campoPorciones(a)).toHaveValue('6')
  await expect(campoCarbos(a)).toHaveValue('35')
  await expect(campoNota(a)).toHaveValue('Horno fuerte')
  await verFilasEscritas(a, ['Zapallo 1 kg', 'Cebolla 2', 'Sal a gusto'])
  await expect(avisoOtroMiembro(a)).toBeVisible()

  // 5
  await guardaYVe(a, nombre)
  await verReceta(a, { nombre, rinde: 'Rinde 6 porciones', carbos: 35 })
  await verReceta(b, { nombre, rinde: 'Rinde 6 porciones', carbos: 35 })

  // 6
  await tocaEditar(a)
  await campoNota(a).fill('Horno a 200')
  await betoGuarda(() => campoNota(b).fill('Horno suave'))
  await expect(campoNota(a)).toHaveValue('Horno a 200')
  await sinAviso()
  await guardaYVe(a, nombre)
  await verReceta(a, { nombre, nota: 'Horno a 200' })
  await verReceta(b, { nombre, nota: 'Horno a 200' })

  // 7
  await tocaEditar(a)
  await campoNota(a).fill('Horno a 150')
  await campoNota(a).fill('Horno a 200')
  await betoGuarda(() => campoNota(b).fill('Horno a 180'))
  await expect(campoNota(a)).toHaveValue('Horno a 180')
  await expect(avisoOtroMiembro(a)).toBeVisible()
  await guardaYVe(a, nombre)
  await verReceta(a, { nombre, nota: 'Horno a 180' })
  await verReceta(b, { nombre, nota: 'Horno a 180' })

  // 8
  await tocaEditar(a)
  await ingCantidad(a, await indiceDeFila(a, 'Zapallo')).fill('1,5')
  await betoGuarda(async () => llenaFila(b, 1, { nombre: 'Cebolla morada', cantidad: '3' }))
  await verFilasEscritas(a, ['Zapallo 1,5 kg', 'Cebolla morada 3', 'Sal a gusto'])
  await expect(avisoOtroMiembro(a)).toBeVisible()

  // 9
  await betoGuarda(() => cargaAlFinal(b, { nombre: 'Queso', cantidad: '200', unidad: 'gramos' }))
  await verFilasEscritas(a, ['Zapallo 1,5 kg', 'Cebolla morada 3', 'Sal a gusto', 'Queso 200 gramos'])
  await expect(avisoOtroMiembro(a)).toBeVisible()

  // 10
  await betoGuarda(() => quitaFila(b, 'Sal'))
  await verFilasEscritas(a, ['Zapallo 1,5 kg', 'Cebolla morada 3', 'Queso 200 gramos'])
  await expect(avisoOtroMiembro(a)).toBeVisible()
  await guardaYVe(a, nombre)
  await ingredientesDe(a, ['Zapallo 1,5 kg', 'Cebolla morada 3', 'Queso 200 gramos'])
  await ingredientesDe(b, ['Zapallo 1,5 kg', 'Cebolla morada 3', 'Queso 200 gramos'])

  // 11
  await tocaEditar(a)
  await ingCantidad(a, await indiceDeFila(a, 'Cebolla morada')).fill('4')
  await betoGuarda(async () => {
    const i = await indiceDeFila(b, 'Cebolla morada')
    await ingNombre(b, i).fill('Cebolla')
    await ingUnidad(b, i).fill('unidades')
  })
  await dejaPasar(a)
  await verFilasEscritas(a, ['Zapallo 1,5 kg', 'Cebolla morada 4', 'Queso 200 gramos'])
  await expect(avisoOtroMiembro(a)).toHaveCount(0)

  // 12
  await betoGuarda(() => quitaFila(b, 'Cebolla'))
  await dejaPasar(a)
  await verFilasEscritas(a, ['Zapallo 1,5 kg', 'Cebolla morada 4', 'Queso 200 gramos'])
  await expect(avisoOtroMiembro(a)).toHaveCount(0)
  await guardaYVe(a, nombre)
  await ingredientesDe(a, ['Zapallo 1,5 kg', 'Cebolla morada 4', 'Queso 200 gramos'])
  await ingredientesDe(b, ['Zapallo 1,5 kg', 'Cebolla morada 4', 'Queso 200 gramos'])

  // 13
  await tocaEditar(a)
  await quitaFila(a, 'Queso')
  await betoGuarda(async () => ingCantidad(b, await indiceDeFila(b, 'Queso')).fill('300'))
  await dejaPasar(a)
  await verFilasEscritas(a, ['Zapallo 1,5 kg', 'Cebolla morada 4'])
  await expect(avisoOtroMiembro(a)).toHaveCount(0)
  await guardaYVe(a, nombre)
  await ingredientesDe(a, ['Zapallo 1,5 kg', 'Cebolla morada 4'])
  await ingredientesDe(b, ['Zapallo 1,5 kg', 'Cebolla morada 4'])

  // 14
  await tocaEditar(a)
  await cargaAlFinal(a, { nombre: 'Pimienta' })
  await betoGuarda(() => campoNota(b).fill('Horno suave'))
  await verFilasEscritas(a, ['Zapallo 1,5 kg', 'Cebolla morada 4', 'Pimienta'])
  await expect(campoNota(a)).toHaveValue('Horno suave')
  await expect(avisoOtroMiembro(a)).toBeVisible()

  // 15
  await betoGuarda(() => cargaAlFinal(b, { nombre: 'Limón' }))
  await verFilasEscritas(a, ['Zapallo 1,5 kg', 'Cebolla morada 4', 'Limón', 'Pimienta'])
  await expect(avisoOtroMiembro(a)).toBeVisible()
  await guardaYVe(a, nombre)
  await ingredientesDe(a, ['Zapallo 1,5 kg', 'Cebolla morada 4', 'Limón', 'Pimienta'])
  await ingredientesDe(b, ['Zapallo 1,5 kg', 'Cebolla morada 4', 'Limón', 'Pimienta'])

  // 16
  await tocaEditar(a)
  await betoGuarda(() => campoNota(b).fill('Horno a 220'))
  await expect(campoNota(a)).toHaveValue('Horno a 220')
  await expect(avisoOtroMiembro(a)).toBeVisible()
  await cancelarForm(a).click()
  await expect(a.getByRole('alertdialog')).toHaveCount(0)
  await verReceta(a, { nombre, nota: 'Horno a 220' })

  // 17
  await tocaEditar(a)
  await campoCarbos(a).fill('40')
  await betoGuarda(() => campoPorciones(b).fill('8'))
  await expect(campoPorciones(a)).toHaveValue('8')
  await expect(campoCarbos(a)).toHaveValue('40')
  await cancelarForm(a).click()
  await expect(a.getByRole('alertdialog')).toContainText(DESCARTAR)
  await cancela(a)
  await expect(encabezado(a, 'Editar receta')).toBeVisible()
  await expect(campoPorciones(a)).toHaveValue('8')
  await expect(campoCarbos(a)).toHaveValue('40')
  await cancelarForm(a).click()
  await confirma(a)
  await verReceta(a, { nombre, rinde: 'Rinde 8 porciones', carbos: 35 })

  await cierra(ana, beto)
})
