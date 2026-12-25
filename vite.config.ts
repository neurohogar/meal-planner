import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

/** Lo que el service worker no guarda: no es parte de la app (el servicio mismo, la configuración del hosting, fotos de prueba, la imagen para compartir). */
const NO_SE_GUARDA = [/^sw\.js$/, /^_headers$/, /^avatars\//, /^vista-previa\.png$/, /\.map$/, /^index\.html$/]

function archivosDe(carpeta: string, base = carpeta): string[] {
  return readdirSync(carpeta, { withFileTypes: true }).flatMap((entrada) =>
    entrada.isDirectory() ? archivosDe(join(carpeta, entrada.name), base) : [relative(base, join(carpeta, entrada.name)).split(sep).join('/')],
  )
}

/**
 * S2, S7, S30: el service worker guarda solo los archivos de la app (el build, los íconos y el manifest) para abrirla sin
 * conexión. Nunca guarda respuestas de Supabase ni fotos. La versión nueva se baja sola y espera a que se cierren todas
 * las pestañas: no usa `skipWaiting` ni `clients.claim`, así que nunca cambia la página que está abierta.
 */
function servicioDeArchivos(): Plugin {
  let salida = ''
  let base = '/'
  return {
    name: 'menu-service-worker',
    apply: 'build',
    configResolved(config) {
      salida = resolve(config.root, config.build.outDir)
      base = config.base
    },
    closeBundle() {
      const archivos = archivosDe(salida).filter((archivo) => !NO_SE_GUARDA.some((patron) => patron.test(archivo))).sort()
      const hash = createHash('sha256')
      for (const archivo of [...archivos, 'index.html']) hash.update(archivo).update(readFileSync(join(salida, archivo)))
      const direcciones = [base, ...archivos.map((archivo) => `${base}${archivo}`)]
      writeFileSync(join(salida, 'sw.js'), codigoDelServicio(hash.digest('hex').slice(0, 16), direcciones))
    },
  }
}

export function codigoDelServicio(version: string, direcciones: string[]): string {
  return `// Generado por vite.config.ts: no se edita a mano.
const CACHE = 'menu-${version}'
const RAIZ = ${JSON.stringify(direcciones[0])}
const ARCHIVOS = ${JSON.stringify(direcciones)}

self.addEventListener('install', (evento) => {
  // Sin skipWaiting: la versión nueva espera a que no quede ninguna pestaña de la app abierta.
  evento.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ARCHIVOS.map((direccion) => new Request(direccion, { cache: 'reload' })))),
  )
})

self.addEventListener('activate', (evento) => {
  // Sin clients.claim: la página que está abierta sigue como estaba. Se van los archivos de las versiones anteriores.
  evento.waitUntil(
    caches.keys().then((claves) => Promise.all(claves.filter((clave) => clave.startsWith('menu-') && clave !== CACHE).map((clave) => caches.delete(clave)))),
  )
})

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request
  if (pedido.method !== 'GET') return
  const url = new URL(pedido.url)
  // Supabase, las fotos de Google y todo lo que no es de la app pasan derecho: no se guarda nada de eso.
  if (url.origin !== self.location.origin) return
  if (pedido.mode === 'navigate') {
    // La vuelta de Google y los links de invitación traen parámetros en la dirección: la app los lee de ahí.
    evento.respondWith(caches.match(RAIZ, { cacheName: CACHE }).then((guardado) => guardado ?? fetch(pedido)))
    return
  }
  if (ARCHIVOS.includes(url.pathname)) {
    evento.respondWith(caches.match(url.pathname, { cacheName: CACHE }).then((guardado) => guardado ?? fetch(pedido)))
  }
})
`
}

export default defineConfig({
  plugins: [svelte(), servicioDeArchivos()],
  test: {
    coverage: { provider: 'v8', reporter: ['text-summary', 'lcov'], reportsDirectory: 'target/coverage', include: ['src/**/*.ts'] },
    projects: [
      { extends: true, test: { name: 'unit', include: ['src/**/*.test.ts', 'tests/hardening/**/*.test.ts'] } },
      { extends: true, test: { name: 'acceptance', include: ['acceptance/generated/**/*.acceptance.test.ts'], passWithNoTests: true } },
      { extends: true, test: { name: 'props', include: ['tests/props/**/*.props.test.ts'], passWithNoTests: true } },
    ],
  },
})
