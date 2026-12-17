import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const createClient = vi.fn((url: string, clave: string) => ({ url, clave }))
vi.mock('@supabase/supabase-js', () => ({ createClient }))

const LOCAL_URL = 'http://127.0.0.1:54321'
const LOCAL_CLAVE = 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'

async function cargar(env: { mode: string; prod: boolean; url?: string; clave?: string }) {
  vi.resetModules()
  createClient.mockClear()
  vi.stubEnv('MODE', env.mode)
  vi.stubEnv('PROD', env.prod)
  vi.stubEnv('VITE_SUPABASE_URL', env.url as string)
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', env.clave as string)
  if (env.url === undefined) delete (import.meta.env as Record<string, unknown>).VITE_SUPABASE_URL
  if (env.clave === undefined) delete (import.meta.env as Record<string, unknown>).VITE_SUPABASE_PUBLISHABLE_KEY
  return import('../../src/adapters/supabase')
}

describe('adapters/supabase', () => {
  beforeEach(() => vi.resetModules())
  afterEach(() => vi.unstubAllEnvs())

  it('usa las variables de entorno cuando están', async () => {
    const m = await cargar({ mode: 'production', prod: true, url: 'https://x.test', clave: 'k' })
    expect(createClient).toHaveBeenCalledWith('https://x.test', 'k')
    expect(m.MODO_QA).toBe(false)
  })

  it('en desarrollo cae al Supabase local', async () => {
    await cargar({ mode: 'development', prod: false })
    expect(createClient).toHaveBeenCalledWith(LOCAL_URL, LOCAL_CLAVE)
  })

  it('en modo qa de producción cae al Supabase local y MODO_QA es true', async () => {
    const m = await cargar({ mode: 'qa', prod: true })
    expect(createClient).toHaveBeenCalledWith(LOCAL_URL, LOCAL_CLAVE)
    expect(m.MODO_QA).toBe(true)
  })

  it('en modo qa sin ser producción usa el local', async () => {
    await cargar({ mode: 'qa', prod: false })
    expect(createClient).toHaveBeenCalledWith(LOCAL_URL, LOCAL_CLAVE)
  })

  it('en producción sin variables no arranca', async () => {
    await expect(cargar({ mode: 'production', prod: true })).rejects.toThrow('Faltan VITE_SUPABASE_URL')
  })

  it('en producción con solo la url no arranca', async () => {
    await expect(cargar({ mode: 'production', prod: true, url: 'https://x.test' })).rejects.toThrow('Faltan')
  })

  it('en producción con solo la clave no arranca', async () => {
    await expect(cargar({ mode: 'production', prod: true, clave: 'k' })).rejects.toThrow('Faltan')
  })

  it('con url de entorno y sin clave en desarrollo usa la clave local', async () => {
    await cargar({ mode: 'development', prod: false, url: 'https://x.test' })
    expect(createClient).toHaveBeenCalledWith('https://x.test', LOCAL_CLAVE)
  })
})
