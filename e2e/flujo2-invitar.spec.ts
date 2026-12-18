import { expect, test } from '@playwright/test'
import { abreElGrupo, abreElLink, abreYEntra, celular, copiaElLink, creaGrupo, entra, limpiarLaBase, miembros, verGrupo, verMiembros, verSinGrupo } from './ayuda'

test.beforeEach(limpiarLaBase)

test('Flujo 2: invitar con el link', async ({ browser }) => {
  const ana = await celular(browser)
  const beto = await celular(browser)
  const caro = await celular(browser)

  // 1
  await abreYEntra(ana.page, 'Ana')
  await creaGrupo(ana.page, 'Casa')
  const link = await copiaElLink(ana.page)

  // 2
  await abreElLink(beto.page, link)
  await expect(beto.page.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  await expect(beto.page.getByText('Casa')).toHaveCount(0)

  // 3
  await entra(beto.page, 'Beto', 'clave-incorrecta')
  await expect(beto.page.getByRole('alert')).toContainText('No se pudo entrar')
  await expect(beto.page.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()

  // 4
  await entra(beto.page, 'Beto')
  await verGrupo(beto.page, 'Casa')
  await expect(beto.page.getByRole('alertdialog')).toHaveCount(0)

  // 5
  await verMiembros(beto.page, ['Ana', 'Beto'])
  await expect(beto.page.locator('.miembros li').nth(0).locator('img.avatar')).toBeVisible()
  await expect(beto.page.locator('.miembros li').nth(1).locator('.avatar.inicial')).toHaveText('B')

  // 6
  // Realtime puede estar arrancando en frío (hasta ~40 s); si el cambio se perdiera, no llegaría nunca y falla igual.
  await expect(miembros(ana.page)).toHaveText(['Ana', 'Beto'], { timeout: 75_000 })

  // 7
  await abreYEntra(caro.page, 'Caro')
  await verSinGrupo(caro.page)
  await abreElLink(caro.page, link)
  await verGrupo(caro.page, 'Casa')
  await expect(caro.page.getByRole('alertdialog')).toHaveCount(0)

  // 8
  await verMiembros(ana.page, ['Ana', 'Beto', 'Caro'])
  await verMiembros(beto.page, ['Ana', 'Beto', 'Caro'])

  // 9
  await abreElLink(beto.page, link)
  await abreElGrupo(beto.page, 'Casa')
  await expect(beto.page.getByRole('alertdialog')).toHaveCount(0)
  await expect(beto.page.getByRole('alert')).toHaveCount(0)
  await verMiembros(beto.page, ['Ana', 'Beto', 'Caro'])

  await Promise.all([ana, beto, caro].map((c) => c.contexto.close()))
})
