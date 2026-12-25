# App de recetas y menú mensual: diseño

## Para qué

Reimon y Agus quieren planificar qué comen en el mes y saber qué comprar, desde el celular, sin editar archivos ni correr comandos. El planner actual (`planner.py`, TOML, validaciones, pipeline BDD) les resulta odioso: es demasiada máquina para «qué comemos y qué compramos».

## Objetivos

- Cargar recetas con sus ingredientes, desde la app o pidiéndoselo a Claude.
- Ver el mes como calendario y elegir, para cada almuerzo y cena, una o varias recetas.
- Sacar la lista de compras de una semana o del mes.
- La app se organiza en grupos: cualquiera entra con su cuenta de Google y ve y edita solo lo de su grupo. Reimon y Agus son un grupo, usan la app desde su celular sobre los mismos datos y ven los cambios del otro.

## No objetivos

- Ninguna regla ni aviso: nada de prohibidos, límites por semana, máximos de repetición ni control de carbohidratos. El usuario pidió borrarlas.
- Nada de nutrición calculada, precios, temporadas ni sugerencias automáticas.
- Sin pipeline BDD para esta app.

## Anti-objetivos

- Que haga falta abrir un archivo o una terminal para usarla.
- Que la app crezca en opciones antes de que la usen.

## Cómo se ve

Tres pestañas: **Calendario**, **Recetas**, **Compras** — en una barra fija abajo en pantallas angostas (`< 768px`) y en el encabezado fijo arriba en pantallas anchas (`>= 768px`), sin barra inferior en escritorio.

- **Aspecto e identidad.** Tema oscuro cálido (fondo `#161311`, superficies oscuras y alto contraste legible, sin fondo blanco), nombre visible **Menú**, logo vectorial de campana de cocina en el encabezado e íconos de favicon y PWA (`public/` y `manifest.webmanifest`).

- **Calendario.** El mes, navegable con ◀ ▶. Cada día muestra almuerzo y cena con los nombres de sus recetas. En pantallas angostas se ve como lista de días. Tocar un día abre su detalle: por cada comida, las recetas elegidas (agregar con buscador, quitar con una cruz, varias por comida).
- **Recetas.** Lista con buscador y botón «+». Una receta tiene: nombre (obligatorio), ingredientes (nombre obligatorio, cantidad y unidad opcionales), carbohidratos en gramos (opcional) y nota (opcional). Se edita y se borra; borrar pide confirmación y la quita de los días donde estaba.
- **Compras.** Se elige un rango: «esta semana», «semana que viene», «este mes» o un rango de fechas. Suma los ingredientes de todas las recetas planificadas en el rango: mismo nombre y misma unidad se suman; sin cantidad se lista una sola vez. Cada ítem se puede tildar.
- Todo el texto de la app en castellano rioplatense.

## Usuarios y acceso

- Se entra con «Entrar con Google». El registro está abierto: cualquier cuenta de Google puede entrar.
- **Grupos.** Recetas, calendario y tildes de compras pertenecen a un grupo. Cada persona está en un solo grupo y ve y edita solo lo de ese grupo. Dentro de un grupo no hay permisos distintos.
- **Sin grupo.** Quien entra y no tiene grupo ve dos opciones: «Crear un grupo» (pide un nombre) o, si llegó con un link de invitación, unirse a ese grupo.
- **Invitación.** Cada grupo tiene un link de invitación (`<url de la app>/?unirse=<código>`). Cualquier miembro lo copia o lo comparte desde la pantalla del grupo, y puede generar uno nuevo, lo que invalida el anterior. Quien abre el link sin sesión entra con Google y queda unido al volver.
- **Cambiar de grupo.** Si alguien que ya tiene grupo abre un link de otro, la app pregunta «Vas a dejar «X» y pasar a «Y». ¿Seguro?». Desde la pantalla del grupo también se puede «Salir del grupo». Los datos quedan en el grupo; si no queda nadie, quedan guardados sin acceso.
- Pantalla del grupo (desde el encabezado): nombre del grupo, miembros (nombre y foto de Google), «Copiar link de invitación», «Nuevo link», «Salir del grupo», «Cerrar sesión».
- Los cambios de otro miembro aparecen sin recargar (Supabase Realtime).

## Claude como usuario

Claude carga y edita recetas (y, si se le pide, el calendario) en el grupo de Reimon, con un script del repo (`scripts/`) que usa una clave de servicio guardada en un `.env` local que no se commitea. El grupo se indica en ese `.env` (`GRUPO_ID`).

## Sin conexión

La app se instala como PWA. Sin internet muestra lo último que cargó (calendario, recetas, lista de compras) en solo lectura, con un aviso de «sin conexión». Los cambios requieren conexión, salvo tildar en Compras: esos tildes se mandan cuando vuelve la conexión (decisión del 2026-12-25).

## Datos (Supabase, Postgres)

- `grupos`: `id`, `nombre`, `codigo_invitacion` (único, aleatorio), `creado`.
- `miembros`: `user_id` (clave primaria: un grupo por persona), `grupo_id`, `nombre`, `avatar_url`, `unido`.
- `recetas`: `id`, `grupo_id`, `nombre`, `ingredientes` (jsonb: lista de `{nombre, cantidad?, unidad?}`), `hc_g` (entero, opcional), `nota` (texto, opcional), `creado`, `actualizado`.
- `comidas`: `id`, `grupo_id`, `fecha`, `momento` (`almuerzo` | `cena`), `receta_id` (borrado en cascada), `orden`. Varias filas por fecha y momento = varias recetas en esa comida.
- `compras_tildes`: `grupo_id`, `desde`, `hasta`, `ingrediente` (nombre + unidad normalizados), `tildado`. Clave por grupo, rango e ingrediente.
- Row Level Security: cada fila de datos solo es visible y editable si su `grupo_id` es el grupo del usuario. Crear grupo, unirse con código, generar código nuevo y salir son funciones de la base (no escrituras directas), para que nadie pueda meterse en un grupo sin el código.

## Migración inicial

Un script importa una sola vez, en el grupo de Reimon (creado por él desde la app), `seed/recetas.json` (44 recetas con ingredientes, carbohidratos y nota) y `seed/comidas.json` (74 comidas del 14/12/2026 al 10/1/2027, con el orden dentro de cada comida). Se exportaron del sistema anterior sin los platos «no-va», y sin tipo, etiquetas, temporada ni títulos de fiestas.

## Enfoques considerados

1. **Datos en un archivo del repo de GitHub**, leído y escrito por la app con una clave por celular. Gratis y sin servidor, pero sin sincronización en vivo y con una clave de GitHub en cada teléfono.
2. **Supabase** (elegido por el usuario): base Postgres con login, sincronización en vivo y API para que Claude escriba. Requiere una cuenta y más piezas.
3. Servidor propio en la compu de Reimon: descartado, tendría que estar siempre prendida.

## Decisiones de construcción (de Claude, se pueden cambiar)

- Svelte 5 + Vite + TypeScript como app estática (sin SvelteKit), `vite-plugin-pwa`, `@supabase/supabase-js`. Tests con Vitest para la lógica (suma de la lista de compras, armado del mes). Elegido por Reimon frente a React (más código y más pesado para tres pantallas), Vue (sin ventaja clara) y JavaScript sin framework (se desordena con calendario, edición y sincronización).
- Hosting en Cloudflare Pages (gratis), conectado al repo. Crear el proyecto de Supabase y el de Cloudflare lo hace Reimon con su cuenta; Claude guía y pide las claves con el diálogo de secretos.
- La app vive en la raíz de este repo (`src/core` lógica pura, `src/ui` pantallas Svelte, `src/adapters` Supabase y navegador) y se construye con el pipeline BDD (`bdd-pipeline`). El sistema anterior (`planner.py`, TOML, `.md` generados, pipeline BDD) ya se borró a pedido de Reimon; sus datos quedaron en `seed/`.
- Grupos con link de invitación y un grupo por persona: elegido por Reimon frente a agregar miembros por mail.
- Login con Google: pedido por Reimon.
- Lista de compras con tildes, carbohidratos y nota como campos opcionales: propuestos por Claude.

## Queda para quien construya

Estructura de componentes, manejo de estado y estilos de detalle (respetando el tema oscuro cálido, la navegación adaptable, el logo y el nombre «Menú» ya definidos en `src/app.css`, `src/App.svelte` y `public/`).

## Hace falta de Reimon para arrancar

- Crear la cuenta y el proyecto de Supabase, y la cuenta de Cloudflare.
- Crear una credencial OAuth en Google Cloud para «Entrar con Google» (Claude guía).
- Crear su grupo desde la app e invitar a Agus.
