import { expect, test } from '@playwright/test'
import { abreElGrupo, abreYEntra, celular, creaGrupo, entra, limpiarLaBase, verMiembros, verSinGrupo } from './ayuda'

test.beforeEach(limpiarLaBase)

test('Flujo 8: cerrar sesión', async ({ browser }) => {
  const celu = await celular(browser)
  const segundo = await celular(browser)

  // 1
  await abreYEntra(celu.page, 'Ana')
  await creaGrupo(celu.page, 'Casa')
  const link = (await celu.page.getByTestId('link').textContent())!
  await abreYEntra(segundo.page, 'Ana')
  await abreElGrupo(segundo.page, 'Casa')

  // 2
  await celu.page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(celu.page.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()

  // 3
  await segundo.page.reload()
  await abreElGrupo(segundo.page, 'Casa')

  // 4
  await entra(celu.page, 'Beto')
  await verSinGrupo(celu.page)
  await expect(celu.page.getByText(/Casa/)).toHaveCount(0)
  await expect(celu.page.getByText('Ana')).toHaveCount(0)
  await expect(celu.page.getByTestId('link')).toHaveCount(0)
  await expect(celu.page.locator('.miembros')).toHaveCount(0)

  // 5
  await celu.page.getByRole('button', { name: 'Cerrar sesión' }).click()
  await expect(celu.page.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  await expect(celu.page.getByText(/Casa/)).toHaveCount(0)

  // 6
  await entra(celu.page, 'Ana')
  await abreElGrupo(celu.page, 'Casa')
  await verMiembros(celu.page, ['Ana'])
  await expect(celu.page.getByTestId('link')).toHaveText(link)

  await Promise.all([celu, segundo].map((c) => c.contexto.close()))
})
