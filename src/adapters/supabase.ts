import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Supabase local: clave pública fija de desarrollo (no es un secreto). Solo vale en modo qa y en desarrollo.
const LOCAL_URL = 'http://127.0.0.1:54321'
const LOCAL_CLAVE = 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'

export const MODO_QA = import.meta.env.MODE === 'qa'

const url = import.meta.env.VITE_SUPABASE_URL ?? (import.meta.env.PROD && !MODO_QA ? undefined : LOCAL_URL)
const clave = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? (import.meta.env.PROD && !MODO_QA ? undefined : LOCAL_CLAVE)

if (!url || !clave) throw new Error('Faltan VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY')

export const supabase: SupabaseClient = createClient(url, clave)
