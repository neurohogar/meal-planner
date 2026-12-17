import { defineConfig } from '@playwright/test'

// QA runs the built app (mode qa) against the local Supabase stack (`npx supabase start`).
// Un solo worker: todos los specs comparten la misma base local y la dejan limpia antes de empezar.
export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  fullyParallel: false,
  timeout: 120_000,
  expect: { timeout: 10_000 },
  use: { baseURL: 'http://127.0.0.1:4173', locale: 'es-AR', timezoneId: 'America/Argentina/Buenos_Aires' },
  projects: [{ name: 'ui', use: { viewport: { width: 390, height: 844 } } }],
  webServer: { command: 'npm run build:qa --silent && npx vite preview --mode qa --host 127.0.0.1 --port 4173', port: 4173, reuseExistingServer: true, timeout: 180_000 },
})
