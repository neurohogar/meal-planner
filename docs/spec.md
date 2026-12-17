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
- `check` falla si hay un error o si un archivo generado está desactualizado; `build` no escribe nada si hay un error. Un aviso no es un error: no hace fallar a `check` ni impide que `build` escriba los archivos.

## Aviso de platos repetidos en 4 semanas seguidas

- El máximo de veces que un plato puede aparecer en 4 semanas seguidas es una regla de la casa en `recetas.toml`: `max_por_4_semanas` (hoy 3). Es un único máximo para todos los platos controlados. Si no está cargado, no se avisa.
- Un período es un tramo de 4 semanas seguidas de menú, de lunes a domingo: sus cuatro lunes son `L`, `L + 7`, `L + 14` y `L + 21` días, y termina el domingo de la cuarta semana. Los períodos pueden superponerse (cada lunes de un menú cargado es la última semana de un período).
- Solo se cuentan los menús cargados con `inicio` válido: una semana sin menú suma cero y un menú sin `inicio` válido no se cuenta (ya da error). La última semana del período tiene que tener un menú cargado; un período cuya última semana no tiene menú no se evalúa.
- Se cuentan las apariciones de los platos de tipo «frecuente», «especial» y «sugerencia»; cada aparición en una comida suma uno. No cuentan los acompañamientos, las sobras de fiestas (tipo «otro»), los platos «no-va» ni los desconocidos (los dos últimos ya dan error). El sándwich de mortadela no tiene excepción, aunque su límite semanal permita 2 veces por semana.
- Un plato está excedido en un período si aparece más veces que el máximo: con máximo 3, 3 veces está bien y desde la cuarta se avisa. Aparecer menos de 2 veces no avisa.
- El aviso sale solo mientras el período no haya terminado. Un período termina al cerrar su último domingo: ese domingo todavía se avisa y el lunes siguiente ya no. Se usa la fecha del día en que se corre el comando. Se avisa aunque las comidas repetidas ya hayan pasado, porque cuenta el período y no cada comida. Un período que todavía no empezó también se avisa.
- Cada plato excedido da un solo aviso. Primero se descartan los períodos terminados; entre los períodos que quedan donde el plato está excedido, se muestra el más reciente (el que termina más tarde), y la cantidad y las fechas del aviso son las de ese período. Si todos los períodos excedidos terminaron, no hay aviso.
- El aviso se imprime por consola con `check` y con `build`, después de los avisos de HC, con este formato, uno por plato y en el orden de `recetas.toml`: `aviso: <nombre> aparece <N> veces entre el <lunes>/<mes> y el <domingo>/<mes> (máximo <M>): <día>/<mes> <comida>, <día>/<mes> <comida>, ...`. Las fechas van en orden cronológico.
- El aviso no cambia `recetas.md` ni `menus/*.md`.
- Los criterios de `recetas.toml` conservan «Platos frecuentes: 2 o 3 veces por mes, sin repetir dentro de la misma semana.» y suman «Ningún plato más de 3 veces en 4 semanas seguidas, salvo acompañamientos y sobras de fiestas.»; `recetas.md` se regenera con ese criterio.

Ejemplo (máximo 3, menús cargados del 14/12/2026 al 10/1/2027, el sándwich de mortadela aparece el lunes 14/12 almuerzo, el jueves 17/12 cena, el martes 22/12 almuerzo y el lunes 4/1 almuerzo): el período del 14/12 al 10/1 lo excede con 4 apariciones. Corriendo el comando el 10/1/2027 se imprime `aviso: Sándwich de mortadela aparece 4 veces entre el 14/12 y el 10/1 (máximo 3): 14/12 almuerzo, 17/12 cena, 22/12 almuerzo, 4/1 almuerzo`; corriéndolo el 11/1/2027 ya no se avisa por ese período.
