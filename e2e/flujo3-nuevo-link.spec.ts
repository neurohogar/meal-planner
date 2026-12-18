import { expect, test } from '@playwright/test'
import { abreElGrupo, LINK_NO_SIRVE, abreElLink, abreYEntra, celular, copiaElLink, creaGrupo, limpiarLaBase, linkAlterado, verGrupo, verSinGrupo } from './ayuda'

test.beforeEach(limpiarLaBase)

test('Flujo 3: nuevo link', async ({ browser }) => {
  const ana = await celular(browser)
  const beto = await celular(browser)
  const caro = await celular(browser)
  const dani = await celular(browser)

  // 1
  await abreYEntra(ana.page, 'Ana')
  await creaGrupo(ana.page, 'Casa')
  const link1 = await copiaElLink(ana.page)
  await abreYEntra(beto.page, 'Beto')
  await abreElLink(beto.page, link1)
  await verGrupo(beto.page, 'Casa')

  // 2
  await beto.page.getByRole('button', { name: 'Nuevo link' }).click()
  await expect(beto.page.getByRole('alertdialog')).toHaveCount(0)
  await expect(beto.page.getByTestId('link')).not.toHaveText(link1)
  const enBeto = (await beto.page.getByTestId('link').textContent())!

  // 3
  await expect(ana.page.getByTestId('link')).toHaveText(enBeto)
  const link2 = await copiaElLink(ana.page)
  expect(link2).toBe(enBeto)
  expect(link2).not.toBe(link1)

  // 4
  await abreYEntra(caro.page, 'Caro')
  await abreElLink(caro.page, link1)
  await expect(caro.page.getByText(LINK_NO_SIRVE)).toBeVisible()
  await verSinGrupo(caro.page)

  // 5
  await abreElLink(caro.page, link2)
  await verGrupo(caro.page, 'Casa')

  // 6
  await abreYEntra(dani.page, 'Dani')
  await creaGrupo(dani.page, 'Oficina')
  await abreElLink(dani.page, link1)
  await expect(dani.page.getByText(LINK_NO_SIRVE)).toBeVisible()
  await abreElGrupo(dani.page, 'Oficina')

  // 7
  await abreElLink(dani.page, linkAlterado(link2))
  await expect(dani.page.getByText(LINK_NO_SIRVE)).toBeVisible()
  await abreElGrupo(dani.page, 'Oficina')

  await Promise.all([ana, beto, caro, dani].map((c) => c.contexto.close()))
})
