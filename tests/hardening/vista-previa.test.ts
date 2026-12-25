import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { Plugin } from 'vite'
import config from '../../vite.config'

const DESCRIPCION = 'Elegí qué comen en el mes, compartilo con tu casa y sacá la lista de compras.'
const raiz = join(__dirname, '../..')
const html = readFileSync(join(raiz, 'index.html'), 'utf8')

/** El `content` de la etiqueta <meta> con ese atributo (name o property). */
function meta(atributo: 'name' | 'property', nombre: string): string {
  const etiqueta = [...html.matchAll(/<meta\b[^>]*>/g)].map((m) => m[0]).find((e) => e.includes(`${atributo}="${nombre}"`))
  if (!etiqueta) throw new Error(`falta <meta ${atributo}="${nombre}">`)
  return /content="([^"]*)"/.exec(etiqueta)![1]!
}

describe('vista previa al compartir (S16)', () => {
  it('título «Menú» y la descripción de D8, la misma en las dos etiquetas', () => {
    expect(meta('property', 'og:title')).toBe('Menú')
    expect(meta('name', 'description')).toBe(DESCRIPCION)
    expect(meta('property', 'og:description')).toBe(DESCRIPCION)
  })

  it('la imagen tiene URL absoluta, existe en public/ y es un PNG', () => {
    const imagen = meta('property', 'og:image')
    expect(imagen).toMatch(/^https:\/\/menu\.reimon\.dev\/[^/]+\.png$/)
    const archivo = join(raiz, 'public', new URL(imagen).pathname)
    expect(existsSync(archivo)).toBe(true)
    expect(readFileSync(archivo).subarray(0, 4)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47]))
  })

  it('no lleva datos del grupo ni de una invitación', () => {
    expect(html).not.toMatch(/unirse|invitaci/i)
  })

  it('el service worker generado no guarda la imagen para compartir', () => {
    const plugin = (config as { plugins: Plugin[] }).plugins.find((p) => p.name === 'menu-service-worker')!
    const salida = mkdtempSync(join(tmpdir(), 'menu-sw-'))
    mkdirSync(join(salida, 'assets'))
    for (const archivo of ['index.html', 'vista-previa.png', 'logo.svg', 'assets/app.js']) writeFileSync(join(salida, archivo), archivo)
    ;(plugin.configResolved as unknown as (c: unknown) => void)({ root: salida, build: { outDir: '.' }, base: '/' })
    ;(plugin.closeBundle as unknown as () => void)()
    const codigo = readFileSync(join(salida, 'sw.js'), 'utf8')
    const lista = JSON.parse(/const ARCHIVOS = (.*)/.exec(codigo)![1]!) as string[]
    expect(lista).toEqual(['/', '/assets/app.js', '/logo.svg'])
  })
})
