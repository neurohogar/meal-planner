import { expect, test } from '@playwright/test'
import { abreElGrupo, abreElLink, abreYEntra, ACCION_FALLIDA, celular, confirma, copiaElLink, creaGrupo, confirmacion, limpiarLaBase, sacarJuntoA, verMiembros, verSinGrupo } from './ayuda'

import { conConexion, corteSinAviso, sinAviso, sinConexion, verApagado, verAviso, verPrendido, vuelveLaSenal } from './sin-conexion-ayuda'

test.beforeEach(limpiarLaBase)

test('Flujo 9: si falla, no cambia nada; sin conexión, los botones se apagan', async ({ browser }) => {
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
  await corteSinAviso(ana)
  await ana.page.getByRole('button', { name: 'Nuevo link' }).click()
  await expect(aviso).toBeVisible()

  await sacarJuntoA(ana.page, 'Beto').click()
  await confirma(ana.page)
  await expect(aviso).toBeVisible()

  await ana.page.getByRole('button', { name: 'Salir del grupo' }).click()
  await confirma(ana.page)
  await expect(aviso).toBeVisible()

  // 5
  await vuelveLaSenal(ana)
  await ana.page.goto('/')
  await abreElGrupo(ana.page, 'Casa')
  await verMiembros(ana.page, ['Ana', 'Beto'])
  await expect(ana.page.getByTestId('link')).toHaveText(link)
  await expect(sacarJuntoA(ana.page, 'Beto')).toBeVisible()

  // 6
  const p = ana.page
  await sinConexion(ana)
  await verAviso(p)
  await verApagado(p.getByRole('button', { name: 'Nuevo link', exact: true }))
  await verApagado(sacarJuntoA(p, 'Beto'))
  await verApagado(p.getByRole('button', { name: 'Salir del grupo', exact: true }))
  await verPrendido(p.getByRole('button', { name: 'Copiar link', exact: true }))
  await verPrendido(p.getByRole('button', { name: 'Cerrar sesión', exact: true }))
  // Tocarlos no hace nada: no hay pregunta ni aviso de falla, y el link y los miembros siguen igual.
  for (const boton of [p.getByRole('button', { name: 'Nuevo link', exact: true }), sacarJuntoA(p, 'Beto'), p.getByRole('button', { name: 'Salir del grupo', exact: true })]) {
    await boton.click({ force: true })
  }
  await expect(confirmacion(p)).toHaveCount(0)
  await expect(p.getByRole('alert')).toHaveCount(0)
  await expect(p.getByTestId('link')).toHaveText(link)
  await verMiembros(p, ['Ana', 'Beto'])

  // 7
  await conConexion(ana)
  await sinAviso(p)
  await verPrendido(p.getByRole('button', { name: 'Nuevo link', exact: true }))
  await verPrendido(sacarJuntoA(p, 'Beto'))
  await verPrendido(p.getByRole('button', { name: 'Salir del grupo', exact: true }))

  await Promise.all([ana, beto].map((c) => c.contexto.close()))
})
