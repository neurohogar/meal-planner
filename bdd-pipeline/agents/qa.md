<!-- slot: suiteTime -->
5 a 15 minutos
<!-- slot: qaSpec -->
e2e/<feature>.spec.ts
<!-- slot: qaSuiteCommand -->
npm run qa
<!-- slot: qaSingleRun -->
en primer plano con `npx playwright test e2e/<feature>.spec.ts`, con el Supabase local ya levantado (`npm run db:start`).
<!-- slot: qaScripts -->
**Scripts QA**: convertí cada `qa/<feature>.md` en un script Playwright en `e2e/<feature>.spec.ts` y mantenelos alineados: si cambia un procedimiento, cambia su script en el mismo trabajo.
   - Los scripts operan **solo por la interfaz**, como un usuario: toques, teclado y lo que se ve en pantalla, en un viewport de celular (y en pantalla ancha, `>= 768px`, cuando el procedimiento comprueba el diseño de escritorio).
   - Corren contra el Supabase local (`npx supabase start`, migraciones de `supabase/migrations/`), con datos limpios en cada escenario. El build `--mode qa` apunta a ese Supabase.
   - Google no se puede usar localmente: en modo qa la pantalla de entrada ofrece además entrar con mail y contraseña de usuarios de prueba. Es una facilidad de la interfaz, no una API privada.
   - El tiempo se controla con `page.clock`.

   Listo cuando cada paso de cada procedimiento tiene su acción y su aserción en el script.
