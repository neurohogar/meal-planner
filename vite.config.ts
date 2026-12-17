import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [svelte()],
  test: {
    projects: [
      { extends: true, test: { name: 'unit', include: ['src/**/*.test.ts', 'tests/**/*.test.ts'] } },
      { extends: true, test: { name: 'acceptance', include: ['acceptance/generated/**/*.acceptance.test.ts'], passWithNoTests: true } },
    ],
  },
})
