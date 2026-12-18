<p align="center">
  <img src="public/logo.svg" alt="Logo de Menú" width="88" />
</p>

<h1 align="center">Menú</h1>

<p align="center">
  App web instalable (PWA) para que un grupo cargue sus recetas, arme el menú del mes y saque la lista de compras desde el celular o la computadora, en tiempo real y sin vueltas.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-AGPL--3.0-c86a3a" alt="License: AGPL-3.0" /></a>
  <img src="https://img.shields.io/badge/PWA-instalable-c86a3a" alt="PWA" />
  <img src="https://img.shields.io/badge/Svelte-5-c86a3a" alt="Svelte 5" />
  <img src="https://img.shields.io/badge/Supabase-Realtime-c86a3a" alt="Supabase Realtime" />
</p>

<p align="center">
  <img src="docs/screenshots/recetas.png" alt="Lista de recetas con buscador y barra de navegación en celular" width="240" />
  &nbsp;
  <img src="docs/screenshots/receta.png" alt="Receta abierta con ingredientes, porciones, carbohidratos por porción y nota" width="240" />
  &nbsp;
  <img src="docs/screenshots/grupo.png" alt="Pantalla del grupo con miembros y link de invitación" width="240" />
</p>

---

## Por qué existe

Organizar *«qué comemos y qué compramos»* entre varias personas no debería requerir planillas, archivos ni reglas rígidas. **Menú** está pensada para el uso diario: cada persona entra con su cuenta de Google, comparte un espacio con su grupo y ve al instante lo que agrega o cambia el resto.

- **Sin reglas ni avisos sobre las comidas**: los carbohidratos por porción y las porciones son solo datos informativos.
- **Colaboración en vivo**: miembros, recetas y calendario se actualizan sin recargar vía Supabase Realtime — incluso al editar la misma receta a la vez, combinando cambios campo por campo y fila por fila.
- **Pensada para usar todos los días**: tema oscuro cálido (`#161311`, alto contraste) que no encandila, instalable como PWA y con navegación adaptable (barra inferior en celular y encabezado fijo arriba en escritorio).

---

## Funcionalidades y estado

El proyecto se construye de forma incremental con especificaciones ejecutables (BDD).

| Módulo | Estado | Qué incluye |
|---|---|---|
| **Entrar y grupos** | Implementado | Login con Google, un grupo por persona, invitación por link renovable, cambio de grupo, permiso de sacar y borrado automático al irse la última persona. |
| **Recetas** | Implementado | CRUD completo con ingredientes (cantidad, unidad, orden), porciones opcionales, carbohidratos por porción, notas, nombre único, buscador instantáneo, sugerencias del grupo y merge en vivo si dos miembros editan la misma receta. |
| **Calendario** | En especificación | Vista mensual navegable (grilla semanal en pantalla ancha y lista de días en celular), detalle del día con almuerzo y cena, varias recetas por comida, creación rápida desde el buscador y cantidad de personas por comida. |
| **Compras** | Próximamente | Lista de compras por rango de fechas (semana o mes) agrupando ingredientes y con tildes compartidos. |
| **Modo sin conexión e importación** | Próximamente | Lectura offline en PWA e importación inicial desde `seed/`. |

---

## Stack y arquitectura

| Capa | Tecnología | Responsabilidad |
|---|---|---|
| **UI** | Svelte 5 + Vite + TypeScript | Pantallas, tema oscuro cálido (`src/app.css`) y navegación adaptable (`< 768px` barra inferior / `>= 768px` barra superior fija). |
| **Core** | TypeScript puro (`src/core/`) | Reglas de dominio, validaciones, normalización y merge de formularios. Sin dependencias de Svelte, Supabase ni el navegador (verificado con `npm run check:arch`). |
| **Adapters** | `@supabase/supabase-js` (`src/adapters/`) | Cáscaras finas entre el core, Supabase, Realtime y APIs del navegador. |
| **Base de datos** | Supabase / Postgres (`supabase/`) | Migraciones SQL, funciones RPC, Row Level Security por grupo y tests pgTAP. |
| **Calidad y BDD** | Vitest, fast-check, Playwright, `bdd-pipeline` | Tests unitarios, de propiedades, de aceptación desde Gherkin, mutación y E2E sobre la UI real. |

```text
.
├── docs/                  # Especificación viva (docs/spec.md), diseño y paquetes BDD
├── features/              # Escenarios Gherkin (fuente de los tests de aceptación)
├── qa/                    # Procedimientos de prueba manual/E2E por feature
├── src/
│   ├── core/              # Lógica de dominio pura + unit tests
│   ├── adapters/          # Integración con Supabase y navegador
│   └── ui/                # Componentes Svelte 5 y estado de pantalla
├── supabase/
│   ├── migrations/        # Esquema, RLS y funciones Postgres
│   └── tests/             # Pruebas pgTAP de permisos y funciones
├── acceptance/            # Pasos y repositorio en memoria para Gherkin
├── tests/                 # Property tests (fast-check) y tests de hardening
├── e2e/                   # Suite Playwright contra Supabase local
└── public/                # Logo SVG, favicon, íconos PWA y manifest.webmanifest
```

---

## Cómo correrlo localmente

### Requisitos

- **Node.js** (con `npm`)
- **Docker** (necesario solo para levantar Supabase local, correr `test:db` o la suite E2E `qa`)

### Arranque rápido

1. **Clonar e instalar dependencias** (también configura el hook `pre-commit` en `.githooks/`):

   ```bash
   git clone https://github.com/neurohogar/meal-planner.git
   cd meal-planner
   npm ci
   ```

2. **Configurar variables de entorno** a partir de `.env.example`:

   ```bash
   cp .env.example .env
   ```

   Completá `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` con las credenciales de tu proyecto (o las que imprime `npm run db:start` en local). Nunca uses la clave `service_role` en el frontend.

3. **Levantar Supabase local** (opcional si apuntás a una instancia remota):

   ```bash
   npm run db:start
   ```

4. **Iniciar la app en desarrollo**:

   ```bash
   npm run dev
   ```

---

## Scripts y verificación

| Comando | Qué verifica |
|---|---|
| `npm run test:unit` | Tests unitarios de `src/core/` y `tests/hardening/` |
| `npm run test:props` | Property tests con `fast-check` (`tests/props/`) |
| `npm run acceptance` | Genera y corre los tests de aceptación a partir de `features/` |
| `npm run check` | Chequeo de tipos y templates Svelte (`svelte-check`) |
| `npm run check:arch` | Verifica que `src/core/` no importe de `ui`, `adapters`, Svelte ni Supabase |
| `npm run test:db` | Resetea la base local y corre los tests pgTAP en `supabase/tests/` (requiere Docker) |
| `npm run qa` | Corre la suite E2E de Playwright contra Supabase local (requiere Docker) |
| `npm run build` | Compila el bundle de producción en `dist/` |
| `npm test` | Corre unit, acceptance, props y `svelte-check` juntos |

---

## Documentación del proyecto

- [Especificación de dominio (`docs/spec.md`)](docs/spec.md) — fuente de verdad de reglas, pantallas, sincronización y aspecto.
- [Glosario (`GLOSSARY.md`)](GLOSSARY.md) — lenguaje ubicuo del dominio (*Grupo*, *Receta*, *Ingrediente*, *Porciones*, *Carbohidratos por porción*, *Comida*, *Día*, *Personas*).
- [Diseño inicial (`docs/superpowers/specs/2026-12-16-app-recetas-design.md`)](docs/superpowers/specs/2026-12-16-app-recetas-design.md) — contexto, objetivos y decisiones de arquitectura.
- [Guía para agentes y convenciones (`AGENTS.md`)](AGENTS.md) — reglas técnicas, diseño visual y flujo BDD.
