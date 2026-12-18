import { expect, test } from '@playwright/test'
import { abreElGrupo, abreElLink, abreYEntra, ACCION_FALLIDA, celular, confirma, copiaElLink, creaGrupo, limpiarLaBase, sacarJuntoA, verMiembros, verSinGrupo } from './ayuda'

test.beforeEach(limpiarLaBase)

test('Flujo 9: sin conexión no cambia nada', async ({ browser }) => {
  const ana = await celular(browser)
  const beto = await celular(browser)
  const aviso = ana.page.getByRole('alert').filter({ hasText: 'Algo falló y no se cambió nada' })

  // 1
  await abreYEntra(ana.page, 'Ana')
  await ana.page.getByRole('button', { name: 'Crear un grupo' }).click()
  await ana.contexto.setOffline(true)
  await ana.page.getByLabel('Nombre del grupo').fill('Casa')
  await ana.page.getByRole('button', { name: 'Crear', exact: true }).click()
  await expect(ana.page.getByText(ACCION_FALLIDA)).toBeVisible()

  // 2
  await ana.contexto.setOffline(false)
  await ana.page.goto('/')
  await verSinGrupo(ana.page)

  // 3
  await creaGrupo(ana.page, 'Casa')
  const link = await copiaElLink(ana.page)
  await abreYEntra(beto.page, 'Beto')
  await abreElLink(beto.page, link)
  await verMiembros(ana.page, ['Ana', 'Beto'])

  // 4
  await ana.contexto.setOffline(true)
  await ana.page.getByRole('button', { name: 'Nuevo link' }).click()
  await expect(aviso).toBeVisible()

  await sacarJuntoA(ana.page, 'Beto').click()
  await confirma(ana.page)
  await expect(aviso).toBeVisible()

  await ana.page.getByRole('button', { name: 'Salir del grupo' }).click()
  await confirma(ana.page)
  await expect(aviso).toBeVisible()

  // 5
  await ana.contexto.setOffline(false)
  await ana.page.goto('/')
  await abreElGrupo(ana.page, 'Casa')
  await verMiembros(ana.page, ['Ana', 'Beto'])
  await expect(ana.page.getByTestId('link')).toHaveText(link)
  await expect(sacarJuntoA(ana.page, 'Beto')).toBeVisible()

  await Promise.all([ana, beto].map((c) => c.contexto.close()))
})
