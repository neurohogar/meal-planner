# App de recetas y menú mensual: plan de implementación

> Nota (2026-12-16): Reimon decidió construir la app con el pipeline BDD. Este plan queda como referencia de diseño; la app vive en la raíz del repo y no en `app/`, y el orden y el alcance de cada feature los fija su paquete en `docs/pipeline/paquetes/`.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Una PWA con grupos donde cada grupo carga recetas, arma el mes (almuerzo y cena, varias recetas por comida) y saca la lista de compras, sincronizada entre sus miembros con Supabase y login de Google.

**Architecture:** App estática Svelte 5 en `app/`. La lógica pura (mes, lista de compras, importación) vive en `app/src/lib/` sin dependencias de UI y con tests de Vitest. Una capa de datos (`datos.svelte.ts`) habla con Supabase, se suscribe a Realtime y guarda la última copia en `localStorage` para leer sin conexión. El esquema y la seguridad están en una migración SQL; dos scripts de Node importan `seed/` y permiten a Claude cargar recetas.

**Tech Stack:** Svelte 5 (runes) + Vite + TypeScript, `vite-plugin-pwa`, `@supabase/supabase-js`, Vitest, `tsx` para los scripts. Node 24.

**Spec:** `docs/superpowers/specs/2026-12-16-app-recetas-design.md`

## Global Constraints

- Sin reglas ni avisos sobre las comidas (no prohibidos, límites, máximos ni control de HC).
- Textos de la app en castellano rioplatense.
- Momentos: exactamente `almuerzo` y `cena`. Varias recetas por comida, ordenadas por `orden`.
- Receta: `nombre` obligatorio; ingrediente `{nombre, cantidad?, unidad?}`; `hc_g` y `nota` opcionales.
- Fechas como texto `YYYY-MM-DD` de punta a punta; nunca convertir con `new Date('YYYY-MM-DD')` (se corre un día en UTC-3).
- Semanas de lunes a domingo.
- Login solo con Google; registro abierto. Cada persona está en un solo grupo y solo ve y edita las filas de su grupo (RLS). Entrar, salir o cambiar de grupo solo por funciones RPC de la base.
- Link de invitación: `<origin>/?unirse=<código>`.
- Ninguna clave en el repo: `app/.env` (URL y anon key) y `scripts/.env` (service role key) están en `.gitignore`; se versionan `.env.example`.

## Review Focus

1. Ingredientes con mayúsculas, tildes o espacios distintos («Ajo», «ajo », «Limón»/«limon») tienen que sumarse en una sola línea de compras, mostrando el primer nombre visto. → test en Task 2.
2. Mismo ingrediente con unidades distintas («Leche 1 l» y «Leche 200 ml») va en líneas separadas, sin convertir. Cantidades decimales (0.5) se suman y se muestran sin ceros de más («1,5»). → test en Task 2.
3. Una fecha del mes cerca de medianoche o del cambio de mes no se corre de día. → test en Task 2 (`armarMes` con diciembre 2026 y enero 2027).
4. Alguien abre un link de invitación sin sesión: el código tiene que sobrevivir la ida y vuelta de Google y unirlo al volver; si ya tiene grupo, se le pregunta antes de cambiar. → test en Task 4 (`guardarCodigoPendiente`/`tomarCodigoPendiente`).
5. Sin conexión no se puede editar: los botones de guardar y agregar se deshabilitan con «Sin conexión» en vez de fallar en silencio. → test en Task 4 (`puedeEditar`).

---

### Task 1: Esqueleto de la app

**Files:**
- Create: `app/` con `npm create vite@latest app -- --template svelte-ts`, más `vitest`, `vite-plugin-pwa`, `@supabase/supabase-js`
- Create: `app/src/lib/ejemplo.test.ts` (se borra en Task 2)
- Modify: `.gitignore` (ya ignora `node_modules/`, `dist/`, `.env`)

- [ ] **Step 1:** Crear el proyecto, agregar `"test": "vitest run"` en `app/package.json`.
- [ ] **Step 2:** Test trivial `expect(1 + 1).toBe(2)`; `npm test` → PASS. `npm run build` → sin errores.
- [ ] **Step 3:** Commit `build(app): scaffold the Svelte PWA`.

### Task 2: Lógica pura (mes y lista de compras)

**Files:**
- Create: `app/src/lib/tipos.ts`, `app/src/lib/fechas.ts`, `app/src/lib/compras.ts`
- Test: `app/src/lib/fechas.test.ts`, `app/src/lib/compras.test.ts`

**Interfaces (Produces):**
```ts
// tipos.ts
export type Momento = 'almuerzo' | 'cena';
export interface Ingrediente { nombre: string; cantidad?: number; unidad?: string }
export interface Receta { id: string; nombre: string; ingredientes: Ingrediente[]; hc_g?: number | null; nota?: string | null }
export interface Comida { id: string; fecha: string; momento: Momento; receta_id: string; orden: number }
export interface LineaCompra { clave: string; nombre: string; cantidad?: number; unidad?: string }
// fechas.ts
export function armarMes(anio: number, mes: number): (string | null)[][]; // semanas lun..dom, null fuera del mes
export function sumarDias(fecha: string, dias: number): string;
export function lunesDe(fecha: string): string;
export function hoy(): string; // fecha local
// compras.ts
export function claveIngrediente(nombre: string, unidad?: string): string; // minúsculas, sin tildes, espacios colapsados + '|' + unidad normalizada
export function listaDeCompras(comidas: Comida[], recetas: Receta[], desde: string, hasta: string): LineaCompra[]; // inclusive, ordenada por nombre
export function formatoCantidad(n: number): string; // 1.5 -> "1,5", 2 -> "2"
```

- [ ] **Step 1: Tests de `fechas`.** `armarMes(2026, 12)`: 5 semanas; primera `[null, '2026-12-01', …, '2026-12-06']` (1/12/2026 es martes); última termina en `'2026-12-31'` seguido de 3 `null`. `armarMes(2027, 1)` primera semana empieza con 4 `null` y `'2027-01-01'` en viernes. `sumarDias('2026-12-31', 1) === '2027-01-01'`. `lunesDe('2027-01-10') === '2027-01-04'`.
- [ ] **Step 2: Tests de `compras`.** (a) dos recetas con «Ajo» y «ajo » sin cantidad → una línea «Ajo» sin cantidad. (b) «Limón» 1 + «limon» 2 → `{nombre:'Limón', cantidad:3}`. (c) «Leche» 1 `l` + «Leche» 200 `ml` → dos líneas. (d) misma receta en almuerzo y cena del mismo día → cantidades dobles. (e) comidas fuera de `desde..hasta` no cuentan; los bordes sí. (f) receta inexistente (borrada) se ignora. (g) ingrediente con cantidad en una receta y sin cantidad en otra: una línea con la cantidad sumada. (h) `formatoCantidad(0.5 + 1) === '1,5'`, `formatoCantidad(2) === '2'`.
- [ ] **Step 3:** Correr → FAIL. Implementar. Correr → PASS.
- [ ] **Step 4:** Commit `feat(app): add month grid and shopping list logic`.

### Task 3: Base de datos, importación y script para Claude

**Files:**
- Create: `supabase/migrations/0001_inicio.sql`
- Create: `scripts/package.json` (`tsx`, `@supabase/supabase-js`), `scripts/.env.example` (`SUPABASE_URL=`, `SUPABASE_SERVICE_ROLE_KEY=`)
- Create: `scripts/importar.ts`, `scripts/receta.ts`, `scripts/seed.ts`
- Test: `scripts/seed.test.ts` (Vitest)

**Esquema:** `grupos(id uuid pk default gen_random_uuid(), nombre text not null, codigo_invitacion text unique not null default <código aleatorio>, creado timestamptz default now())` (código aleatorio: `replace(replace(encode(gen_random_bytes(9),'base64'),'+','-'),'/','_')`). `miembros(user_id uuid pk references auth.users on delete cascade, grupo_id uuid not null references grupos on delete cascade, nombre text, avatar_url text, unido timestamptz default now())`. `recetas(id uuid pk default gen_random_uuid(), grupo_id uuid not null references grupos on delete cascade, nombre text not null, ingredientes jsonb not null default '[]', hc_g int, nota text, creado timestamptz default now(), actualizado timestamptz default now())`. `comidas(id uuid pk default gen_random_uuid(), grupo_id uuid not null references grupos on delete cascade, fecha date not null, momento text not null check (momento in ('almuerzo','cena')), receta_id uuid not null references recetas on delete cascade, orden int not null default 0)`. `compras_tildes(grupo_id uuid references grupos on delete cascade, desde date, hasta date, clave text, tildado boolean not null default true, primary key (grupo_id, desde, hasta, clave))`.

Función `mi_grupo()` (`security definer`, `stable`) = `select grupo_id from miembros where user_id = auth.uid()`. RLS en las cinco tablas:
- `recetas`, `comidas`, `compras_tildes`: `for all to authenticated using (grupo_id = mi_grupo()) with check (grupo_id = mi_grupo())`. Default de `grupo_id` = `mi_grupo()`, así la app no lo manda.
- `grupos`: `select` si `id = mi_grupo()`. Sin insert/update/delete directos.
- `miembros`: `select` si `grupo_id = mi_grupo()`. Sin escrituras directas.

RPC (`security definer`, todas fallan con `raise exception` si no hay `auth.uid()`):
- `crear_grupo(p_nombre text) returns uuid`: error `'ya_tenes_grupo'` si ya es miembro; crea grupo y miembro (nombre y avatar desde `auth.jwt()->'user_metadata'`).
- `ver_invitacion(p_codigo text) returns table(nombre text)`: nombre del grupo o vacío si el código no existe (para mostrar «Te invitaron a «X»»).
- `unirse(p_codigo text) returns uuid`: error `'codigo_invalido'` si no existe; si ya es miembro de otro grupo, lo mueve (upsert por `user_id`); si ya está en ese grupo, no hace nada.
- `nuevo_codigo() returns text`: regenera el código del grupo del usuario.
- `salir_del_grupo() returns void`: borra su fila de `miembros`.

Agregar `recetas`, `comidas`, `compras_tildes` y `miembros` a la publicación `supabase_realtime`.

**Interfaces (Produces):**
```ts
// seed.ts
export function filasDeSeed(recetas: SeedReceta[], comidas: SeedComida[]): { recetas: Omit<Receta,'id'>[]; comidas: { fecha: string; momento: Momento; receta: string; orden: number }[] };
```
`scripts/.env.example` suma `GRUPO_ID=`. Los scripts usan la service role key, así que filtran y escriben siempre con `grupo_id = GRUPO_ID` explícito; fallan si falta.
`importar.ts`: lee `seed/*.json`, inserta recetas en `GRUPO_ID`, mapea nombre → id, inserta comidas. Se niega a correr si el grupo ya tiene recetas.
`receta.ts`: `npx tsx receta.ts <archivo.json>` hace upsert por `nombre` dentro del grupo (si existe, la reemplaza) de una receta con el mismo formato que `seed/recetas.json`; `--borrar "<nombre>"` la borra.
`grupos.ts`: `npx tsx grupos.ts` lista grupos con sus miembros, para encontrar el `GRUPO_ID`.

- [ ] **Step 1: Test de `filasDeSeed`:** con `seed/recetas.json` y `seed/comidas.json` reales: 44 recetas, 74 comidas, toda comida referencia una receta existente, falla con un error que nombra la receta si una comida apunta a un nombre inexistente.
- [ ] **Step 2:** FAIL → implementar → PASS.
- [ ] **Step 3:** Commit `feat(db): add schema, seed import and recipe script`.
- [ ] **Step 4 (cuando Reimon cree el proyecto):** aplicar la migración en el SQL editor. Probar RLS en el SQL editor con dos usuarios simulados (`set local role authenticated; set local request.jwt.claims = '{"sub":"…"}'`): el usuario A no ve recetas del grupo B, no puede insertar con `grupo_id` de B, `unirse('malo')` falla con `codigo_invalido`, `unirse(<código de B>)` lo mueve a B.
- [ ] **Step 5 (después de que Reimon cree su grupo desde la app, Task 5):** `grupos.ts` para el id, `importar.ts`. Verificar en la app: 44 recetas, 74 comidas.

### Task 4: Capa de datos, sesión y conexión

**Files:**
- Create: `app/src/lib/supabase.ts` (cliente desde `import.meta.env.VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`), `app/.env.example`
- Create: `app/src/lib/datos.svelte.ts`
- Test: `app/src/lib/datos.test.ts`

**Interfaces (Produces):**
```ts
export const estado: { grupo: Grupo | null; miembros: Miembro[]; recetas: Receta[]; comidas: Comida[]; tildes: Set<string>; enLinea: boolean; cargado: boolean }; // $state
// tipos.ts suma: interface Grupo { id: string; nombre: string; codigo_invitacion: string }  interface Miembro { user_id: string; nombre: string | null; avatar_url: string | null }
export function linkDeInvitacion(origin: string, codigo: string): string; // `${origin}/?unirse=${codigo}`
export function guardarCodigoPendiente(url: string): void; // si la URL trae ?unirse=, lo guarda en localStorage 'menu-unirse'
export function tomarCodigoPendiente(): string | null; // lo devuelve y lo borra
export async function crearGrupo(nombre: string): Promise<void>;
export async function verInvitacion(codigo: string): Promise<string | null>; // nombre del grupo
export async function unirse(codigo: string): Promise<void>;
export async function nuevoCodigo(): Promise<void>;
export async function salirDelGrupo(): Promise<void>;
export function puedeEditar(enLinea: boolean): boolean;
export function guardarCache(e: Pick<typeof estado,'recetas'|'comidas'>): void; // localStorage 'menu-cache-v1'
export function leerCache(): Pick<typeof estado,'recetas'|'comidas'> | null;
export async function cargar(): Promise<void>; // trae todo, guarda cache; si falla, usa cache
export function suscribir(): () => void; // Realtime de las tres tablas, aplica cambios a estado
export async function guardarReceta(r: Omit<Receta,'id'> & { id?: string }): Promise<void>;
export async function borrarReceta(id: string): Promise<void>;
export async function agregarComida(fecha: string, momento: Momento, receta_id: string): Promise<void>; // orden = último + 1
export async function quitarComida(id: string): Promise<void>;
export async function tildar(desde: string, hasta: string, clave: string, tildado: boolean): Promise<void>;
export async function cargarTildes(desde: string, hasta: string): Promise<void>;
```

- [ ] **Step 1: Tests:** `puedeEditar(false) === false`; `guardarCache` + `leerCache` devuelven lo mismo; `leerCache` con JSON roto o versión vieja devuelve `null`. `linkDeInvitacion('https://x.dev','abc') === 'https://x.dev/?unirse=abc'`. `guardarCodigoPendiente('https://x.dev/?unirse=abc')` y después `tomarCodigoPendiente() === 'abc'` y una segunda llamada `=== null`; una URL sin `unirse` no guarda nada. La cache se guarda por grupo: `leerCache` de otro `grupo.id` devuelve `null`.
- [ ] **Step 2:** FAIL → implementar → PASS. `enLinea` sigue `navigator.onLine` y los eventos `online`/`offline`.
- [ ] **Step 3:** Commit `feat(app): add data layer with realtime and offline cache`.

### Task 5: Entrada, grupos y estructura de pantallas

**Files:**
- Create: `app/src/App.svelte` (sesión, grupo, pestañas, banner), `app/src/pantallas/Entrar.svelte`, `app/src/pantallas/SinGrupo.svelte`, `app/src/pantallas/Grupo.svelte`

- [ ] **Step 1:** Al arrancar, `guardarCodigoPendiente(location.href)` y limpiar `?unirse=` de la URL. `Entrar`: botón «Entrar con Google» → `signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin } })`.
- [ ] **Step 2:** Con sesión, si hay código pendiente: `verInvitacion`. Inválido → «Ese link de invitación no anda más. Pedile uno nuevo a quien te invitó.» Válido y sin grupo → «Te invitaron a «X»» con botón «Unirme». Válido y ya en otro grupo → «Vas a dejar «Y» y pasar a «X». ¿Seguro?» con «Sí, cambiarme» / «No». Mismo grupo → nada.
- [ ] **Step 3:** Sin grupo y sin invitación → `SinGrupo`: campo «Nombre del grupo» y «Crear grupo», más el texto «¿Te invitaron? Abrí el link que te mandaron».
- [ ] **Step 4:** Con grupo → `cargar()`, `suscribir()`, pestañas fijas abajo **Calendario · Recetas · Compras**, banner «Sin conexión: solo lectura» cuando `!estado.enLinea`, y en el encabezado el nombre del grupo, que abre `Grupo`: miembros con foto y nombre, «Copiar link de invitación» (portapapeles, y `navigator.share` si existe), «Nuevo link» (confirma «El link anterior deja de andar»), «Salir del grupo» (confirma), «Cerrar sesión».
- [ ] **Step 5:** `npm run build` sin errores; `npm test` PASS. Commit `feat(app): add Google sign-in, groups and tab layout`.

### Task 6: Recetas

**Files:**
- Create: `app/src/pantallas/Recetas.svelte`, `app/src/componentes/FormReceta.svelte`

- [ ] **Step 1:** Lista ordenada por nombre con buscador (sin distinguir mayúsculas ni tildes, reutilizando la normalización de `claveIngrediente`) y botón «+». Cada fila muestra nombre y, si hay, «N g HC».
- [ ] **Step 2:** `FormReceta`: nombre (obligatorio, no guarda si está vacío), filas de ingrediente (nombre, cantidad, unidad; «+ ingrediente», quitar fila; filas con nombre vacío se descartan al guardar), HC (número opcional), nota. «Guardar», «Cancelar» y, si edita, «Borrar» con confirmación «¿Borrar «X»? También se saca de los días donde está.». Deshabilitado si `!puedeEditar`.
- [ ] **Step 3:** build + test. Commit `feat(app): add recipes screen`.

### Task 7: Calendario

**Files:**
- Create: `app/src/pantallas/Calendario.svelte`, `app/src/componentes/Dia.svelte`, `app/src/componentes/ElegirReceta.svelte`

- [ ] **Step 1:** Encabezado «◀ Enero 2027 ▶» (nombres de mes en castellano, arranca en el mes de `hoy()`). Grilla de `armarMes`; cada celda: número de día, y debajo «A:» y «C:» con los nombres de recetas (truncados). Hoy resaltado. Ancho < 600 px: lista de días del mes en vez de grilla.
- [ ] **Step 2:** Tocar un día abre `Dia`: título «Lunes 4 de enero», secciones Almuerzo y Cena con sus recetas (en `orden`), «×» para quitar y «+ Agregar» que abre `ElegirReceta` (buscador sobre recetas; tocar una la agrega). Se puede agregar la misma receta otra vez. Edición deshabilitada sin conexión.
- [ ] **Step 3:** build + test. Commit `feat(app): add month calendar with multi-recipe meals`.

### Task 8: Compras

**Files:**
- Create: `app/src/pantallas/Compras.svelte`

- [ ] **Step 1:** Selector: «Esta semana», «Semana que viene», «Este mes», «Elegir fechas» (dos `<input type="date">`). Rango calculado con `lunesDe`/`sumarDias`.
- [ ] **Step 2:** `listaDeCompras(...)` con casillas; cada línea «Nombre — 1,5 kg» (`formatoCantidad`), o solo el nombre si no hay cantidad. Tildar llama `tildar(desde, hasta, clave, …)`; las tildadas van al final, tachadas. Vacío: «No hay comidas planificadas en estas fechas.»
- [ ] **Step 3:** build + test. Commit `feat(app): add shopping list`.

### Task 9: PWA y publicación

**Files:**
- Modify: `app/vite.config.ts` (`VitePWA({ registerType: 'autoUpdate', manifest: { name: 'Menú', short_name: 'Menú', lang: 'es-AR', display: 'standalone', start_url: '/', theme_color, background_color, icons } })`)
- Create: `app/public/icono.svg`, `app/public/icono-192.png`, `app/public/icono-512.png`
- Create: `README.md` (cómo usarla, cómo instalarla en el celular, cómo crear un grupo e invitar, cómo pedirle recetas a Claude, cómo correr los scripts)
- Modify: `AGENTS.md` (cómo cargar recetas con `scripts/receta.ts`)

- [ ] **Step 1:** `npm run build` genera `dist/manifest.webmanifest` y `dist/sw.js`. `npm run preview`: Lighthouse/DevTools marca la app como instalable y, con la red cortada, la recarga muestra el calendario desde caché.
- [ ] **Step 2 (con Reimon):** Cloudflare Pages conectado a `reimonlp/meal-planner`, directorio `app`, comando `npm run build`, salida `dist`, variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`. Google Cloud: cliente OAuth «Web» con la URL de callback de Supabase; cargar client id y secret en Supabase → Auth → Providers → Google. Agregar la URL publicada (y `http://localhost:5173` para desarrollo) en Supabase → Auth → URL Configuration.
- [ ] **Step 3:** Commit `feat(app): make it installable and document setup`.
