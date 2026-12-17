# Especificación del planificador de menús

## Resumen

`planner.py` valida los menús semanales (`menus/<lunes>.toml`) contra las reglas de la casa y los platos de `recetas.toml`, y genera `recetas.md` y `menus/<lunes>.md` con la lista de compras.

## Reglas del dominio

- El inicio de un menú es un lunes y da nombre al archivo.
- Cada día tiene almuerzo y cena.
- Un plato no se repite dentro de la misma semana, salvo los acompañamientos.
- Un menú solo usa platos conocidos, con ingredientes cargados, de su temporada, de todo el año o de fiestas.
- Un plato marcado «no-va» no entra en ningún menú.
- Un plato no lleva ingredientes ni etiquetas prohibidos.
- Cada etiqueta con límite semanal aparece como máximo esa cantidad de veces.
- La lista de compras suma los ingredientes de la semana y el extra semanal; lo de la despensa se lista una vez, sin cantidad.
- `check` falla si hay un error o si un archivo generado está desactualizado; `build` no escribe nada si hay un error.
