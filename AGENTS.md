# Menú

PWA con grupos para cargar recetas, armar el menú del mes y sacar la lista de compras. Diseño: `docs/superpowers/specs/2026-12-16-app-recetas-design.md`.

- Svelte 5 + Vite + TypeScript + Supabase. `src/core` lógica pura, `src/ui` pantallas, `src/adapters` Supabase y navegador.
- Tests: `npm test` (todo); por separado: `npm run test:unit`, `npm run acceptance`, `npm run test:props`, `npm run test:db` (necesita Docker). `npm ci` instala el pre-commit (`.githooks/`).
- Comportamiento nuevo va por BDD: reglas en `docs/spec.md`, escenarios en `features/`, steps en `acceptance/steps/`, con `bdd-pipeline` (`bdd-pipeline status`).
- `seed/` tiene las recetas y comidas del sistema anterior, para la importación inicial.
- Textos de la app, nombres de recetas y notas en castellano rioplatense.
- La app no tiene reglas ni avisos sobre las comidas.
- Diseño visual: tema oscuro cálido con las variables CSS de `src/app.css` (`--fondo: #161311`, `--superficie`, `--tinta`, `--marca`, etc.; alto contraste y `color-scheme: dark`, sin fondos blancos ni colores hardcodeados), logo vectorial `/logo.svg` e íconos PWA en `public/` (`manifest.webmanifest`, `theme-color: #161311`).
- Navegación adaptable: `<header class="encabezado">` agrupa la marca, `<nav class="barra" aria-label="Pestañas">` y el botón del grupo (`aria-current="page"` cuando está activo). En pantallas angostas (`< 768px`) `.barra` queda fija abajo; en pantalla ancha (`>= 768px`) el encabezado queda fijo arriba con las pestañas integradas, sin barra inferior. Mantener intactos los selectores accesibles (`role="navigation"` «Pestañas» y el botón del grupo dentro de `header`).
