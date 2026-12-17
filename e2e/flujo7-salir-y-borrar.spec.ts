import { expect, test } from '@playwright/test'
import { LINK_NO_SIRVE, abreElLink, abreYEntra, aviso_borrado, celular, confirma, confirmacion, copiaElLink, creaGrupo, limpiarLaBase, sacarJuntoA, verGrupo, verMiembros, verSinGrupo } from './ayuda'

test.beforeEach(limpiarLaBase)

test('Flujo 7: salir y borrar', async ({ browser }) => {
  const ana = await celular(browser)
  const beto = await celular(browser)

  // 1
  await abreYEntra(ana.page, 'Ana')
  await creaGrupo(ana.page, 'Casa')
  const link = await copiaElLink(ana.page)

  // 2
  await ana.page.getByRole('button', { name: 'Salir del grupo' }).click()
  await expect(confirmacion(ana.page)).toContainText(aviso_borrado('Casa', 'salís'))

  // 3
  await abreYEntra(beto.page, 'Beto')
  await abreElLink(beto.page, link)
  await verGrupo(beto.page, 'Casa')
  await verMiembros(beto.page, ['Ana', 'Beto'])

  // 4
  await confirma(ana.page)
  await verSinGrupo(ana.page)
  await verGrupo(beto.page, 'Casa')
  await verMiembros(beto.page, ['Beto'])

  // 5
  await abreElLink(ana.page, link)
  await verGrupo(ana.page, 'Casa')
  await verMiembros(beto.page, ['Beto', 'Ana'])
  await expect(sacarJuntoA(beto.page, 'Ana')).toBeVisible()
  await expect(ana.page.getByRole('button', { name: 'Sacar' })).toHaveCount(0)

  // 6
  await beto.page.getByRole('button', { name: 'Salir del grupo' }).click()
  await expect(confirmacion(beto.page)).toContainText('¿Salir de «Casa»?')
  await expect(confirmacion(beto.page)).not.toContainText('se borran')

  // 7
  await ana.page.getByRole('button', { name: 'Salir del grupo' }).click()
  await confirma(ana.page)
  await verSinGrupo(ana.page)

  // 8
  await confirma(beto.page)
  await verGrupo(beto.page, 'Casa')
  await expect(confirmacion(beto.page)).toContainText(aviso_borrado('Casa', 'salís'))

  // 9
  await confirma(beto.page)
  await verSinGrupo(beto.page)

  // 10
  await abreElLink(ana.page, link)
  await expect(ana.page.getByText(LINK_NO_SIRVE)).toBeVisible()

  await Promise.all([ana, beto].map((c) => c.contexto.close()))
})
