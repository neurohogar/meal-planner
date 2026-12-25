import { expect, test } from '@playwright/test'
import { abreElGrupo, LINK_NO_SIRVE, abreElLink, abreYEntra, aviso_borrado, cancela, celular, confirma, confirmacion, copiaElLink, creaGrupo, limpiarLaBase, verGrupo, verMiembros, verSinGrupo } from './ayuda'

import { corteSinAviso, vuelveLaSenal } from './sin-conexion-ayuda'

test.beforeEach(limpiarLaBase)

test('Flujo 4: cambiar de grupo', async ({ browser }) => {
  const ana = await celular(browser)
  const beto = await celular(browser)
  const caro = await celular(browser)
  const dani = await celular(browser)

  // 1
  await abreYEntra(ana.page, 'Ana')
  await creaGrupo(ana.page, 'Casa')
  const linkCasa = await copiaElLink(ana.page)
  await abreYEntra(beto.page, 'Beto')
  await abreElLink(beto.page, linkCasa)
  await verGrupo(beto.page, 'Casa')
  await abreYEntra(caro.page, 'Caro')
  await creaGrupo(caro.page, 'Oficina')
  const linkOficina = await copiaElLink(caro.page)

  // 2
  await abreElLink(beto.page, linkOficina)
  await expect(confirmacion(beto.page)).toContainText('Vas a dejar «Casa» y pasar a «Oficina». ¿Seguro?')
  await expect(confirmacion(beto.page)).not.toContainText('se borran')

  // 3
  await cancela(beto.page)
  await abreElGrupo(beto.page, 'Casa')
  await verMiembros(beto.page, ['Ana', 'Beto'])
  await beto.page.reload()
  await abreElGrupo(beto.page, 'Casa')
  await expect(beto.page.getByRole('alertdialog')).toHaveCount(0)

  // 4
  await abreElLink(beto.page, linkOficina)
  await expect(confirmacion(beto.page)).toBeVisible()
  await confirma(beto.page)
  await verGrupo(beto.page, 'Oficina')
  await verMiembros(beto.page, ['Caro', 'Beto'])

  // 5
  await verMiembros(ana.page, ['Ana'])
  await verMiembros(caro.page, ['Caro', 'Beto'])

  // 6
  await abreElLink(ana.page, linkOficina)
  await expect(confirmacion(ana.page)).toContainText('Vas a dejar «Casa» y pasar a «Oficina». ¿Seguro?')
  await expect(confirmacion(ana.page)).toContainText(aviso_borrado('Casa', 'pasás a «Oficina»'))

  // 7
  await cancela(ana.page)
  await abreElGrupo(ana.page, 'Casa')

  // 8
  await abreElLink(ana.page, linkOficina)
  await expect(confirmacion(ana.page)).toBeVisible()
  await corteSinAviso(ana)
  await confirma(ana.page)
  await expect(ana.page.getByRole('alert')).toContainText('Algo falló y no se cambió nada')

  // 9
  await vuelveLaSenal(ana)
  await ana.page.goto('/')
  await verGrupo(ana.page, 'Casa')
  await expect(ana.page.getByTestId('link')).toHaveText(linkCasa)

  // 10
  await abreElLink(ana.page, linkOficina)
  await confirma(ana.page)
  await verGrupo(ana.page, 'Oficina')
  await verMiembros(ana.page, ['Caro', 'Beto', 'Ana'])

  // 11
  await abreYEntra(dani.page, 'Dani')
  await abreElLink(dani.page, linkCasa)
  await expect(dani.page.getByText(LINK_NO_SIRVE)).toBeVisible()
  await verSinGrupo(dani.page)

  await Promise.all([ana, beto, caro, dani].map((c) => c.contexto.close()))
})
