# Contexto de producto: Menú

Las reglas de la app viven en [docs/spec.md](../docs/spec.md) y las palabras en [GLOSSARY.md](../GLOSSARY.md). Este documento dice para quién es y qué va primero; si se contradicen en una regla, manda el spec.

## Producto

«Menú» es una app web instalable para que un grupo cargue sus recetas, elija qué come cada día del mes y saque la lista de compras. Está publicada en https://menu.reimon.dev.

## Personas y tareas

Confirmado por Reimon el 2026-12-25:

- La usan Reimon y Agus, y **también tiene que servirle a gente que no la conoce**: alguien que entra con Google, crea su grupo o llega por un link de invitación tiene que entenderla sin ayuda.
- Se usa sobre todo en tres momentos:
  - **Armar el mes:** sentarse a elegir las comidas de varios días.
  - **Comprar en el súper:** con el celular en la mano, tildando la lista. Puede no haber señal.
  - **Ver qué se come hoy:** abrir la app un segundo y mirar el almuerzo o la cena.
- Cocinar con la receta abierta no se eligió como momento principal.

## Plataforma

- PWA en Svelte 5, Vite y TypeScript, con Supabase; se publica en Cloudflare Pages. No es una app nativa.
- Celular y escritorio. La navegación cambia a los 768 px: barra de pestañas abajo en pantallas angostas, dentro del encabezado en las anchas.

## Qué hace hoy

- Entrar con Google. Cada persona está en un solo grupo, o en ninguno. Se invita por link.
- Tres pestañas: **Calendario**, **Recetas** y **Compras**, más la pantalla del grupo.
- Los cambios de otra persona del grupo aparecen sin recargar.
- Sin conexión se puede ver lo guardado (el calendario, de este mes y el que viene) y tildar en Compras; los tildes se mandan al volver la conexión. Los botones que cambian otras cosas quedan apagados.

## Límites

- **Ninguna regla ni aviso sobre las comidas.** Porciones, carbohidratos por porción y personas son datos opcionales, sin límites ni juicios.
- No hay nutrición calculada, precios, temporadas ni sugerencias automáticas de comidas.
- No sumar opciones que nadie pidió, ni inventar funciones, testimonios o cifras.
- Usarla nunca requiere abrir un archivo o una terminal.
- Textos en castellano rioplatense, con las palabras del glosario.
- Los selectores accesibles que usan los tests se mantienen: ver «Navegación adaptable» en [AGENTS.md](../AGENTS.md).
- Un cambio de comportamiento pasa por BDD: `docs/spec.md`, `features/` y `qa/`.

## Identidad que se mantiene

Confirmado por Reimon el 2026-12-25: se conservan el **tema oscuro cálido**, el **logo** (`public/logo.svg`) y el **nombre «Menú»**. La distribución, los tamaños y los detalles se pueden cambiar. Los colores salen de las variables de `src/app.css`.

## Preguntas abiertas

- Cuál de los tres momentos manda cuando compiten por el mismo espacio.
- Si hace falta una presentación antes de entrar con Google, para quien llega sin invitación.
- Si hay necesidades de accesibilidad concretas, además del alto contraste que ya pide el proyecto.

## Fuentes

- [docs/spec.md](../docs/spec.md): reglas vigentes.
- [Diseño inicial](../docs/superpowers/specs/2026-12-16-app-recetas-design.md): propósito y objetivos. Algunos detalles quedaron viejos frente al spec.
- [README.md](../README.md): su tabla de estado está atrasada; Calendario, Compras y Sin conexión ya están publicados.
