import { expect, test } from '@playwright/test'
import { abreElLink, abreYEntra, cancela, celular, confirma, confirmacion, copiaElLink, creaGrupo, limpiarLaBase, sacarJuntoA, verGrupo, verMiembros, verSinGrupo } from './ayuda'

test.beforeEach(limpiarLaBase)

test('Flujo 6: quién puede sacar', async ({ browser }) => {
  const ana = await celular(browser)
  const beto = await celular(browser)
  const caro = await celular(browser)
  const dani = await celular(browser)

  // 1
  await abreYEntra(ana.page, 'Ana')
  await creaGrupo(ana.page, 'Casa')
  const link = await copiaElLink(ana.page)
  await abreYEntra(beto.page, 'Beto')
  await abreElLink(beto.page, link)
  await verMiembros(beto.page, ['Ana', 'Beto'])
  await abreYEntra(caro.page, 'Caro')
  await abreElLink(caro.page, link)
  await verMiembros(ana.page, ['Ana', 'Beto', 'Caro'])
  await verMiembros(beto.page, ['Ana', 'Beto', 'Caro'])

  // 2
  await ana.page.getByRole('button', { name: 'Salir del grupo' }).click()
  await expect(confirmacion(ana.page)).toContainText('¿Salir de «Casa»? Vas a quedar sin grupo y vas a poder volver solo con un link de invitación.')
  await expect(confirmacion(ana.page)).not.toContainText('se borran')
  await cancela(ana.page)
  await verMiembros(ana.page, ['Ana', 'Beto', 'Caro'])
  await verGrupo(ana.page, 'Casa')

  // 3
  await ana.page.getByRole('button', { name: 'Salir del grupo' }).click()
  await confirma(ana.page)
  await verSinGrupo(ana.page)
  await expect(ana.page.getByText('Ya no estás en el grupo')).toHaveCount(0)

  // 4
  await verMiembros(beto.page, ['Beto', 'Caro'])
  await expect(sacarJuntoA(beto.page, 'Caro')).toBeVisible()
  await expect(caro.page.getByRole('button', { name: 'Sacar' })).toHaveCount(0)

  // 5
  await abreElLink(ana.page, link)
  await verMiembros(ana.page, ['Beto', 'Caro', 'Ana'])
  await expect(ana.page.getByRole('button', { name: 'Sacar' })).toHaveCount(0)

  // 6
  await abreYEntra(dani.page, 'Dani')
  await creaGrupo(dani.page, 'Oficina')
  const linkOficina = await copiaElLink(dani.page)
  await abreElLink(beto.page, linkOficina)
  await expect(confirmacion(beto.page)).toBeVisible()
  await confirma(beto.page)
  await verGrupo(beto.page, 'Oficina')

  // 7
  await verMiembros(caro.page, ['Caro', 'Ana'])
  await expect(sacarJuntoA(caro.page, 'Ana')).toBeVisible()

  await Promise.all([ana, beto, caro, dani].map((c) => c.contexto.close()))
})
