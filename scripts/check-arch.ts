// Dependency direction: core is pure; adapters may use core; ui may use core and adapters.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const prohibido: Record<string, RegExp[]> = {
  'src/core': [/^\.\.\/(ui|adapters)\b/, /^svelte/, /^@supabase\//, /^\$app/],
  'src/adapters': [/^\.\.\/ui\b/],
}

function archivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? archivos(p) : /\.(ts|svelte)$/.test(n) ? [p] : []
  })
}

const errores: string[] = []
for (const [dir, reglas] of Object.entries(prohibido)) {
  for (const archivo of archivos(dir)) {
    const texto = readFileSync(archivo, 'utf8')
    for (const [, origen] of texto.matchAll(/(?:import|export)[^'"]*from\s+['"]([^'"]+)['"]/g)) {
      if (reglas.some((r) => r.test(origen))) errores.push(`${relative('.', archivo)}: no puede importar «${origen}»`)
    }
  }
}
if (errores.length) {
  console.error(errores.join('\n'))
  process.exit(1)
}
console.log('check:arch OK')
