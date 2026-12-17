import { defineConfig } from '@playwright/test'

// QA runs the built app (mode qa) against the local Supabase stack (`npx supabase start`).
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL: 'http://127.0.0.1:4173', locale: 'es-AR', timezoneId: 'America/Argentina/Buenos_Aires' },
  projects: [{ name: 'ui', use: { viewport: { width: 390, height: 844 } } }],
  webServer: { command: 'npm run build:qa --silent && npx vite preview --mode qa --host 127.0.0.1 --port 4173', port: 4173, reuseExistingServer: true },
})
