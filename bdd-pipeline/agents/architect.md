<!-- slot: archCheck -->
**Checks automáticos**: mantené `npm run check:arch` (`scripts/check-arch.ts`): `src/core` no importa de `src/ui`, `src/adapters`, Svelte ni Supabase; `src/adapters` no importa de `src/ui`. Si la corrección correcta es una dependencia nueva hacia adentro, actualizá la lista del script.
<!-- slot: propertyTests -->
**Property tests** con fast-check en `tests/props/<tema>.props.test.ts` (`npm run test:props`): invariantes, rangos amplios de entrada, idempotencia, orden. Candidatos naturales: la suma de la lista de compras, el armado del mes, la normalización de ingredientes. Listo cuando cada regla del core con una propiedad expresable tiene la suya.
<!-- slot: architectGreen -->
`npm run test:unit`, `npm run acceptance`, `npm run test:props` y `npm run check:arch`
