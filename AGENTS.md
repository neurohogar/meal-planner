# Menú

PWA con grupos para cargar recetas, armar el menú del mes y sacar la lista de compras. Diseño: `docs/superpowers/specs/2026-12-16-app-recetas-design.md`.

- Svelte 5 + Vite + TypeScript + Supabase. `src/core` lógica pura, `src/ui` pantallas, `src/adapters` Supabase y navegador.
- Tests: `npm test` (todo); por separado: `npm run test:unit`, `npm run acceptance`, `npm run test:props`, `npm run test:db` (necesita Docker). `npm ci` instala el pre-commit (`.githooks/`).
- Comportamiento nuevo va por BDD: reglas en `docs/spec.md`, escenarios en `features/`, steps en `acceptance/steps/`, con `bdd-pipeline` (`bdd-pipeline status`).
- `seed/` tiene las recetas y comidas del sistema anterior, para la importación inicial.
- Textos de la app, nombres de recetas y notas en castellano rioplatense.
- La app no tiene reglas ni avisos sobre las comidas.
