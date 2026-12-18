import { expect, test } from '@playwright/test'
import { abreElGrupo, abreYEntra, celular, creaGrupo, limpiarLaBase, verGrupo, verMiembros } from './ayuda'

test.beforeEach(limpiarLaBase)

test('Flujo 1: entrar, crear un grupo y seguir adentro', async ({ browser }) => {
  const { contexto, page } = await celular(browser)

  // 1
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Entrar con Google' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Crear un grupo' })).toHaveCount(0)
  await expect(page.getByText('Miembros')).toHaveCount(0)

  // 2
  await abreYEntra(page, 'Ana')
  await expect(page.getByRole('button', { name: 'Crear un grupo' })).toBeVisible()
  await expect(page.getByText('Para sumarte a un grupo que ya existe, abrí su link de invitación.')).toBeVisible()

  // 3
  await page.getByRole('button', { name: 'Crear un grupo' }).click()
  const nombre = page.getByLabel('Nombre del grupo')
  const crear = page.getByRole('button', { name: 'Crear', exact: true })
  await crear.click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(nombre).toBeVisible()

  // 4
  await nombre.fill('   ')
  await crear.click()
  await expect(page.getByRole('alert')).toBeVisible()
  await expect(nombre).toBeVisible()

  // 5
  const largo = 'Asado de los domingos en la casa de Carla'
  expect(largo.length).toBe(41)
  await nombre.fill(largo)
  await crear.click()
  const escrito = await nombre.inputValue()
  if (escrito.length === 41) {
    await expect(page.getByRole('alert')).toBeVisible()
    await expect(nombre).toBeVisible()
  } else {
    expect(escrito.length).toBeLessThanOrEqual(40)
  }
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(0)

  // 6
  await nombre.fill('  Casa  ')
  await crear.click()
  await verGrupo(page, 'Casa')

  // 7
  await verMiembros(page, ['Ana'])
  await expect(page.locator('.miembros img.avatar')).toBeVisible()
  expect(await page.locator('.miembros img.avatar').evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true)
  await expect(page.getByTestId('link')).toContainText('unirse=')
  await expect(page.getByRole('button', { name: 'Nuevo link' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Salir del grupo' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Sacar' })).toHaveCount(0)
  await expect(page.getByRole('textbox')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /nombre|renombrar|editar/i })).toHaveCount(0)

  // 8
  await page.reload()
  await abreElGrupo(page, 'Casa')

  // 9
  await page.close()
  const otra = await contexto.newPage()
  await otra.goto('/')
  await abreElGrupo(otra, 'Casa')
  await contexto.close()
})
