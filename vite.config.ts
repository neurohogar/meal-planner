import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [svelte()],
  test: {
    coverage: { provider: 'v8', reporter: ['text-summary', 'lcov'], reportsDirectory: 'target/coverage', include: ['src/**/*.ts'] },
    projects: [
      { extends: true, test: { name: 'unit', include: ['src/**/*.test.ts', 'tests/hardening/**/*.test.ts'] } },
      { extends: true, test: { name: 'acceptance', include: ['acceptance/generated/**/*.acceptance.test.ts'], passWithNoTests: true } },
      { extends: true, test: { name: 'props', include: ['tests/props/**/*.props.test.ts'], passWithNoTests: true } },
    ],
  },
})
