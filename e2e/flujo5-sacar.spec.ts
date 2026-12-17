import { expect, test } from '@playwright/test'
import { LINK_NO_SIRVE, abreElLink, abreYEntra, cancela, celular, confirma, confirmacion, copiaElLink, creaGrupo, limpiarLaBase, sacarJuntoA, verGrupo, verMiembros, verSinGrupo } from './ayuda'

test.beforeEach(limpiarLaBase)

test('Flujo 5: sacar a alguien', async ({ browser }) => {
  const ana = await celular(browser)
  const beto = await celular(browser)
  const caro = await celular(browser)

  // 1
  await abreYEntra(ana.page, 'Ana')
  await creaGrupo(ana.page, 'Casa')
  const link1 = await copiaElLink(ana.page)
  await abreYEntra(beto.page, 'Beto')
  await abreElLink(beto.page, link1)
  await verGrupo(beto.page, 'Casa')
  await abreYEntra(caro.page, 'Caro')
  await abreElLink(caro.page, link1)
  await verMiembros(ana.page, ['Ana', 'Beto', 'Caro'])
  await verMiembros(beto.page, ['Ana', 'Beto', 'Caro'])
  await verMiembros(caro.page, ['Ana', 'Beto', 'Caro'])

  // 2
  await expect(sacarJuntoA(ana.page, 'Beto')).toBeVisible()
  await expect(sacarJuntoA(ana.page, 'Caro')).toBeVisible()
  await expect(sacarJuntoA(ana.page, 'Ana')).toHaveCount(0)
  await expect(beto.page.getByRole('button', { name: 'Sacar' })).toHaveCount(0)
  await expect(caro.page.getByRole('button', { name: 'Sacar' })).toHaveCount(0)

  // 3
  await sacarJuntoA(ana.page, 'Beto').click()
  await expect(confirmacion(ana.page)).toContainText(
    '¿Sacar a «Beto» del grupo? Se genera un link de invitación nuevo y el anterior deja de servir. «Beto» solo puede volver si alguien le pasa el link nuevo.',
  )

  // 4
  await cancela(ana.page)
  await verMiembros(ana.page, ['Ana', 'Beto', 'Caro'])
  await expect(ana.page.getByTestId('link')).toHaveText(link1)

  // 5
  await sacarJuntoA(ana.page, 'Beto').click()
  await confirma(ana.page)
  await verMiembros(ana.page, ['Ana', 'Caro'])
  await expect(ana.page.getByTestId('link')).not.toHaveText(link1)
  const link2 = (await ana.page.getByTestId('link').textContent())!

  // 6
  await verSinGrupo(beto.page)
  await expect(beto.page.getByText('Ya no estás en el grupo «Casa».')).toBeVisible()

  // 7
  await verMiembros(caro.page, ['Ana', 'Caro'])
  await expect(caro.page.getByTestId('link')).toHaveText(link2)

  // 8
  await abreElLink(beto.page, link1)
  await expect(beto.page.getByText(LINK_NO_SIRVE)).toBeVisible()
  await verSinGrupo(beto.page)

  // 9
  const delNuevo = await copiaElLink(caro.page)
  expect(delNuevo).toBe(link2)
  await abreElLink(beto.page, delNuevo)
  await verGrupo(beto.page, 'Casa')
  await verMiembros(beto.page, ['Ana', 'Caro', 'Beto'])

  // 10
  await beto.page.close()
  await verMiembros(ana.page, ['Ana', 'Caro', 'Beto'])
  await sacarJuntoA(ana.page, 'Beto').click()
  await confirma(ana.page)
  await verMiembros(ana.page, ['Ana', 'Caro'])

  // 11
  const betoNueva = await beto.contexto.newPage()
  await betoNueva.goto('/')
  await verSinGrupo(betoNueva)
  await expect(betoNueva.getByText('Ya no estás en el grupo')).toHaveCount(0)

  await Promise.all([ana, beto, caro].map((c) => c.contexto.close()))
})
