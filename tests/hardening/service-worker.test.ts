import { runInNewContext } from 'node:vm'
import { describe, expect, it, vi } from 'vitest'
import { codigoDelServicio } from '../../vite.config'

type Evento = { waitUntil: (p: Promise<unknown>) => void; request?: Request; respondWith?: (r: Promise<unknown>) => void }

/** Corre el service worker generado con un navegador de mentira y devuelve cómo reacciona. */
function servicio(direcciones = ['/', '/assets/app.js', '/logo.svg']) {
  const oyentes = new Map<string, (evento: Evento) => void>()
  const guardado = new Map<string, Map<string, string>>()
  const caches = {
    open: vi.fn(async (nombre: string) => {
      const cache = guardado.get(nombre) ?? new Map<string, string>()
      guardado.set(nombre, cache)
      return { addAll: async (pedidos: { url: string }[]) => pedidos.forEach((p) => cache.set(new URL(p.url, 'http://app.test').pathname, 'copia')) }
    }),
    keys: async () => [...guardado.keys()],
    delete: vi.fn(async (nombre: string) => guardado.delete(nombre)),
    match: async (direccion: string, { cacheName }: { cacheName: string }) => guardado.get(cacheName)?.get(direccion),
  }
  const red = vi.fn(async () => 'de la red')
  const contexto = {
    self: { location: { origin: 'http://app.test' }, addEventListener: (tipo: string, f: (e: Evento) => void) => oyentes.set(tipo, f) },
    caches,
    fetch: red,
    Request: class {
      url: string
      constructor(url: string) {
        this.url = url
      }
    },
    URL,
    Promise,
    JSON,
  }
  runInNewContext(codigoDelServicio('v1', direcciones), contexto)
  const esperar = async (tipo: string) => {
    const pendientes: Promise<unknown>[] = []
    oyentes.get(tipo)!({ waitUntil: (p) => pendientes.push(p) })
    await Promise.all(pendientes)
  }
  const pedir = async (url: string, { modo = 'cors', metodo = 'GET' } = {}) => {
    let respuesta: Promise<unknown> | undefined
    oyentes.get('fetch')!({
      waitUntil: () => {},
      request: { url, mode: modo, method: metodo } as Request,
      respondWith: (r) => (respuesta = r),
    })
    return respuesta === undefined ? 'pasa derecho' : await respuesta
  }
  return { oyentes, guardado, caches, red, esperar, pedir }
}

describe('service worker generado', () => {
  it('no usa skipWaiting ni clients.claim: la versión nueva espera y no cambia la página abierta (S7)', () => {
    const codigo = codigoDelServicio('v1', ['/']).replace(/\/\/.*$/gm, '')
    expect(codigo).not.toMatch(/skipWaiting|clients\.claim|\.reload|navigate\(/)
  })

  it('al instalarse guarda solo los archivos de la app, y al activarse borra las versiones anteriores', async () => {
    const s = servicio()
    s.guardado.set('menu-vieja', new Map())
    await s.esperar('install')
    expect([...s.guardado.get('menu-v1')!.keys()].sort()).toEqual(['/', '/assets/app.js', '/logo.svg'])
    await s.esperar('activate')
    expect([...s.guardado.keys()]).toEqual(['menu-v1'])
  })

  it('las navegaciones siempre abren la app guardada, con o sin parámetros (vuelta de Google, links de invitación)', async () => {
    const s = servicio()
    await s.esperar('install')
    for (const url of ['http://app.test/', 'http://app.test/?unirse=abc', 'http://app.test/?code=1#access_token=2']) {
      expect(await s.pedir(url, { modo: 'navigate' })).toBe('copia')
    }
    expect(s.red).not.toHaveBeenCalled()
  })

  it('los archivos de la app salen del caché; lo demás pasa derecho y no se guarda', async () => {
    const s = servicio()
    await s.esperar('install')
    expect(await s.pedir('http://app.test/assets/app.js')).toBe('copia')
    // Supabase, fotos de miembros (de otro origen o las de /avatars/ de qa) y cualquier otro pedido.
    expect(await s.pedir('https://abc.supabase.co/rest/v1/recetas')).toBe('pasa derecho')
    expect(await s.pedir('https://lh3.googleusercontent.com/foto.jpg')).toBe('pasa derecho')
    expect(await s.pedir('http://app.test/avatars/ana.svg')).toBe('pasa derecho')
    expect(await s.pedir('http://app.test/assets/app.js', { metodo: 'POST' })).toBe('pasa derecho')
    expect([...s.guardado.get('menu-v1')!.keys()]).toEqual(['/', '/assets/app.js', '/logo.svg'])
  })
})
