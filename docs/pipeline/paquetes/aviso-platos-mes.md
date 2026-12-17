# aviso-platos-mes

## Specs

- **S1** (Reglas del dominio): «`check` falla si hay un error o si un archivo generado está desactualizado; `build` no escribe nada si hay un error. Un aviso no es un error: no hace fallar a `check` ni impide que `build` escriba los archivos.»
- **S2** (Aviso de platos repetidos en 4 semanas seguidas): «El máximo de veces que un plato puede aparecer en 4 semanas seguidas es una regla de la casa en `recetas.toml`: `max_por_4_semanas` (hoy 3). Es un único máximo para todos los platos controlados. Si no está cargado, no se avisa.»
- **S3** (Aviso de platos repetidos en 4 semanas seguidas): «Un período es un tramo de 4 semanas seguidas de menú, de lunes a domingo: sus cuatro lunes son `L`, `L + 7`, `L + 14` y `L + 21` días, y termina el domingo de la cuarta semana. Los períodos pueden superponerse (cada lunes de un menú cargado es la última semana de un período).»
- **S4** (Aviso de platos repetidos en 4 semanas seguidas): «Solo se cuentan los menús cargados con `inicio` válido: una semana sin menú suma cero y un menú sin `inicio` válido no se cuenta (ya da error). La última semana del período tiene que tener un menú cargado; un período cuya última semana no tiene menú no se evalúa.»
- **S5** (Aviso de platos repetidos en 4 semanas seguidas): «Se cuentan las apariciones de los platos de tipo «frecuente», «especial» y «sugerencia»; cada aparición en una comida suma uno. No cuentan los acompañamientos, las sobras de fiestas (tipo «otro»), los platos «no-va» ni los desconocidos (los dos últimos ya dan error). El sándwich de mortadela no tiene excepción, aunque su límite semanal permita 2 veces por semana.»
- **S6** (Aviso de platos repetidos en 4 semanas seguidas): «Un plato está excedido en un período si aparece más veces que el máximo: con máximo 3, 3 veces está bien y desde la cuarta se avisa. Aparecer menos de 2 veces no avisa.»
- **S7** (Aviso de platos repetidos en 4 semanas seguidas): «El aviso sale solo mientras el período no haya terminado. Un período termina al cerrar su último domingo: ese domingo todavía se avisa y el lunes siguiente ya no. Se usa la fecha del día en que se corre el comando. Se avisa aunque las comidas repetidas ya hayan pasado, porque cuenta el período y no cada comida. Un período que todavía no empezó también se avisa.»
- **S8** (Aviso de platos repetidos en 4 semanas seguidas): «Cada plato excedido da un solo aviso. Primero se descartan los períodos terminados; entre los períodos que quedan donde el plato está excedido, se muestra el más reciente (el que termina más tarde), y la cantidad y las fechas del aviso son las de ese período. Si todos los períodos excedidos terminaron, no hay aviso.»
- **S9** (Aviso de platos repetidos en 4 semanas seguidas): «El aviso se imprime por consola con `check` y con `build`, después de los avisos de HC, con este formato, uno por plato y en el orden de `recetas.toml`: `aviso: <nombre> aparece <N> veces entre el <lunes>/<mes> y el <domingo>/<mes> (máximo <M>): <día>/<mes> <comida>, <día>/<mes> <comida>, ...`. Las fechas van en orden cronológico.»
- **S10** (Aviso de platos repetidos en 4 semanas seguidas): «El aviso no cambia `recetas.md` ni `menus/*.md`.»
- **S11** (Aviso de platos repetidos en 4 semanas seguidas): «Los criterios de `recetas.toml` conservan «Platos frecuentes: 2 o 3 veces por mes, sin repetir dentro de la misma semana.» y suman «Ningún plato más de 3 veces en 4 semanas seguidas, salvo acompañamientos y sobras de fiestas.»; `recetas.md` se regenera con ese criterio.»

## Decisions

- D1 (2026-12-16, analyst): es un aviso (`aviso: …`), no un error: se muestra en `check` y en `build`, pero no bloquea ni el commit ni la generación de archivos. Porqué: el usuario pidió un «aviso», y así funciona hoy el de HC.
- D2 (2026-12-16, analyst): solo se avisa por exceso: 3 veces está bien y desde la cuarta se avisa. No se avisa si un plato aparece menos de 2 veces. Porqué: el pedido es sobre platos repetidos y el criterio dice «2 o 3 veces por mes».
- D3 (2026-12-16, analyst): el sándwich de mortadela no tiene excepción, aunque su criterio propio permita hasta 2 veces por semana. Porqué: es el ejemplo de la propuesta que el usuario aceptó.
- D4 (2026-12-16, analyst): los acompañamientos no cuentan (la ensalada de hojas ya aparece 6 veces). Porqué: el spec ya los deja repetirse dentro de la semana.
- D5 (2026-12-16, analyst): el aviso sale solo por consola; `recetas.md` y `menus/*.md` no cambian por él. Porqué: igual que el aviso de HC.
- D6 (2026-12-16, analyst): el máximo (3) es una regla de la casa en `recetas.toml`; si no está cargado, no se avisa. Porqué: igual que el límite de HC.
- D7 (2026-12-16, analyst): cada plato excedido da un solo aviso, con su nombre, cuántas veces aparece, el máximo y las fechas. Si se excede en varios períodos, se muestra el más reciente. Porqué: las fechas dicen qué comida cambiar, y períodos superpuestos repetirían el mismo aviso.
- D8 (2026-12-16, analyst): se cuentan los menús cargados; una semana sin menú suma cero, y un menú sin `inicio` válido no se cuenta (ya da error). Porqué: sin fecha no se puede ubicar en el mes.
- D9 (2026-12-16, usuario): «4 semanas seguidas». «Un mes» es cualquier tramo de 4 semanas seguidas de menú, de lunes a domingo.
- D10 (2026-12-16, usuario): «Todos los platos». Se controlan frecuentes, especiales y sugerencias, con máximo 3.
- D11 (2026-12-16, usuario): «No, solo si se puede cambiar». El aviso sale solo mientras el período contado no haya terminado.
- D12 (2026-12-16, analyst): precisa D7 con D11: primero se descartan los períodos terminados y, entre los excedidos que quedan, se muestra el más reciente; la cantidad y las fechas son las de ese período. Porqué: si no, un período viejo o un conteo mezclado taparía lo que todavía se puede cambiar.
- D13 (2026-12-16, analyst): el período termina al cerrar su último domingo: ese domingo todavía se avisa y el lunes siguiente ya no (14/12 al 10/1: avisa hasta el 10/1 inclusive). Se usa la fecha del día en que se corre el comando. Porqué: el domingo todavía tiene comidas por cambiar.
- D14 (2026-12-16, analyst): mientras el período no termine se avisa aunque las comidas repetidas ya hayan pasado. Porqué: D11 se define por el período, no por cada comida.
- D15 (2026-12-16, analyst): la última semana del período tiene que tener un menú cargado; las semanas sin menú en el medio suman cero (D8). Porqué: un período que termina en semanas sin planificar prolongaría el aviso de comidas viejas.
- D16 (2026-12-16, analyst): precisa D10: las sobras de fiestas (tipo «otro») no cuentan, como los acompañamientos; un plato desconocido o «no-va» tampoco. Porqué: la opción elegida las dejaba afuera, y los otros dos ya dan error.
- D17 (2026-12-16, analyst): D6 no cambia: un único máximo (3) para todos los platos controlados. En `criterios` de `recetas.toml` se conserva «Platos frecuentes: 2 o 3 veces por mes, sin repetir dentro de la misma semana.» y se agrega «Ningún plato más de 3 veces en 4 semanas seguidas, salvo acompañamientos y sobras de fiestas.»; `recetas.md` se regenera con ese criterio (D5 habla solo de los avisos). Porqué: el criterio escrito solo alcanza a los frecuentes y D10 controla también especiales y sugerencias.
- D18 (2026-12-16, usuario): «si». Aprueba los 17 escenarios y confirma D14 tal como está: se avisa hasta que termina el período, aunque las comidas repetidas ya hayan pasado.

## Artifacts

- Gherkin: `features/aviso-platos-mes.feature` (S1, S2, S3, S4, S5, S6, S7, S8, S9, S10), `features/criterio-platos-mes.feature` (S2, S11)
- QA: no hay procedimiento, el proyecto no tiene los roles `ui` ni `qa`.
- Cada escenario fija la fecha de corrido en el paso «corro …». Que sin fecha fija se use la del día (S7) lo prueba un unit test de core.

### Traceability (@s ↔ test)

- S1: aviso-platos-mes «aviso-platos-mes 13, 14, 15»
- S2: aviso-platos-mes «aviso-platos-mes 2, 3»; criterio-platos-mes «criterio-platos-mes 2»
- S3: aviso-platos-mes «aviso-platos-mes 1, 7, 10»
- S4: aviso-platos-mes «aviso-platos-mes 7, 8, 9»
- S5: aviso-platos-mes «aviso-platos-mes 1, 4, 5»
- S6: aviso-platos-mes «aviso-platos-mes 2»
- S7: aviso-platos-mes «aviso-platos-mes 6, 8, 11»
- S8: aviso-platos-mes «aviso-platos-mes 10, 11»
- S9: aviso-platos-mes «aviso-platos-mes 1, 12, 13»
- S10: aviso-platos-mes «aviso-platos-mes 14»
- S11: criterio-platos-mes «criterio-platos-mes 1»

## core
**Allowed edits**: `planner.py`, `tests/test_planner.py`, `recetas.toml`, `recetas.md`

**Visible behavior**:
- `check` y `build` imprimen los avisos de S9 después de todos los avisos de HC, también cuando hay errores (aviso-platos-mes 15). El código de salida y los archivos escritos no dependen de los avisos.
- `recetas.toml`: `max_por_4_semanas = 3` en `[reglas]` y el criterio nuevo de S11 en `criterios`, sin cambiar el de «Platos frecuentes». `recetas.md` se regenera con `python3 planner.py build`, no a mano.

**Rules**:
- Fecha fijable: la aceptación necesita correr el comando con una fecha dada. `main` la recibe como parámetro opcional, `main(argv=None, hoy=None)` con `hoy` de tipo `datetime.date`; sin ella usa la fecha del día. No es una opción de la línea de comandos: el spec no la pide. Un unit test cubre el valor por defecto.
- «Inicio válido» (S4) es una fecha que cae lunes: un menú sin `inicio` o con `inicio` en otro día no se cuenta ni corta el comando (aviso-platos-mes 9). Un plato desconocido tampoco lo corta (aviso-platos-mes 5).
- Un menú con otros errores, pero con `inicio` válido, sí se cuenta (aviso-platos-mes 15).
- Los features siguen en `docs/pipeline/pendientes.txt`: los saca acceptance.

## acceptance
**Allowed edits**: `tests/acceptance/steps/`, `tests/acceptance/equivalence.py`

**Features to connect**: `features/aviso-platos-mes.feature`, `features/criterio-platos-mes.feature`

**Fecha del día**: nunca uses la fecha real. El paso «corro …» llama a `planner.main(["--root", <dir>, <comando>], hoy=<fecha>)` capturando stdout; devuelve el código de salida. Si `main` no acepta `hoy`, terminá con `STATUS: BLOCKED`: lo agrega core.

**Casa de prueba**: un directorio temporal con `recetas.toml` y `menus/<lunes>.toml`, escrito recién al correr el comando (los pasos Given solo acumulan datos). Los menús tienen temporada `verano` y las 14 comidas completas con un acompañamiento de relleno, que puede repetirse y no se cuenta. Todos los platos tienen ingredientes, temporada `todo` y HC bajo, para que no aparezcan otros errores ni avisos. «Sándwich de mortadela» lleva la etiqueta `mortadela` y la casa tiene `max_por_semana = { mortadela = 2 }` (S5: sin excepción). Los platos van en `recetas.toml` en el orden en que los nombran los pasos.

**New steps** (todas las formas son nuevas; lo que va entre comillas es una captura; anclá los patrones con `^` y `$`, porque el runtime usa `re.search`):
- `la casa tiene un máximo de "<n>" veces por plato en 4 semanas seguidas`: `max_por_4_semanas`; reemplaza el del Background. Entero de 1 o más.
- `la casa no tiene un máximo de veces por plato en 4 semanas seguidas`: saca la clave.
- `el plato "<nombre>" es de tipo "<tipo>"`: agrega el plato. El tipo es uno de los seis del escenario 4.
- `el plato "<nombre>" no está en recetas.toml`: las apariciones de ese nombre usan un id que no existe.
- `recetas.toml lista "<primero>" antes que "<segundo>"`: agrega los dos, de tipo frecuente, en ese orden.
- `hay menús para las semanas del "<lunes>, <lunes>"`: suma esas semanas a las que ya haya.
- `no hay menú para la semana del "<lunes>"`: saca una semana que estaba cargada.
- `"<plato>" aparece el "<fecha> <comida>, ..."`: agrega el plato a esas comidas.
- `"<plato>" aparece una vez en cada una de las primeras "<n>" semanas`: en el almuerzo del lunes de las primeras n semanas cargadas.
- `el menú de la semana del "<lunes>" tiene como inicio "<inicio>"`: cambia solo el campo `inicio`, no el nombre del archivo; `ninguno` lo saca.
- `la comida del "<fecha> <comida>" supera el máximo de HC`: la casa tiene `max_hc_por_comida` y esa comida suma un acompañamiento que lo supera.
- `los archivos generados están al día`: corre `build` antes del When, en el mismo directorio.
- `corro "<comando>" el "<fecha>"`: ver «Fecha del día».
- `la cantidad de avisos de platos repetidos es "<n>"`: cuenta las líneas que empiezan con `aviso: ` y no son de HC (las de HC contienen ` g de HC `).
- `el único aviso de platos repetidos es "<línea>"`: hay uno solo y la línea completa es igual.
- `los avisos de platos repetidos son, en orden, de "<primero>" y de "<segundo>"`: exactamente dos, y cada uno empieza con `aviso: <nombre> aparece `.
- `el aviso de HC sale antes que los de platos repetidos`: hay un aviso de HC y su línea está antes que todas las de platos repetidos.
- `el comando termina con código "<n>"`.
- `los archivos generados son iguales a los de la misma casa sin ese máximo`: corre `build` en otra copia de la casa sin `max_por_4_semanas` y compara `recetas.md` y todos los `menus/*.md`: mismos nombres y mismo contenido, y no están vacíos.
- `no se escribió ningún archivo generado`: no existe `recetas.md` ni ningún `menus/*.md`.
- `las reglas de la casa del repositorio`: lee `recetas.toml` y `recetas.md` de la raíz del repositorio, sin modificarlos.
- `los criterios de recetas.toml incluyen "<criterio>"`, `los criterios de recetas.md incluyen "<criterio>"`: igualdad exacta con un elemento de `criterios` y con una línea `- <criterio>`.
- `el máximo de veces por plato en 4 semanas seguidas es "<n>"`: `max_por_4_semanas` del repositorio.

**Handlers estrictos**: un valor mal formado tiene que fallar, no ignorarse, para que la mutación lo detecte: separá las listas por `, ` sin recortar espacios y rechazá una comida que no sea `almuerzo` o `cena`, una fecha fuera de las semanas cargadas, un tipo desconocido, un lunes que no está cargado o una cantidad de semanas mayor que las cargadas.

**Equivalentes** (`tests/acceptance/equivalence.py`; la justificación sale de la regla, recalculada desde el spec, nunca de lo que devuelve `planner.py`). Estas mutaciones pueden no cambiar el resultado:
- `maximo` y `semanas` del escenario 2: equivalente si `semanas > maximo` da lo mismo (S6).
- `hoy` de los escenarios 6, 8 y 11: equivalente si queda del mismo lado del último domingo de cada período excedido (S7).
- `semanas` del escenario 11: equivalente si sigue habiendo, o sigue sin haber, un período excedido sin terminar (S8).
- `inicio` del escenario 9: equivalente si la fecha nueva tampoco es lunes (S4), o si es un lunes pero ningún período sin terminar llega a 4 apariciones (S6).
- `apariciones` de la primera fila del escenario 10: equivalente si la fecha cambiada es una de las anteriores al 21/12 y sigue siéndolo (S8).

## Log

- L1 (2026-12-16): «dale, arrancá con el aviso de platos repetidos en el mes»
- L2 (2026-12-16): propuesta del orquestador a la que responde L1: «avisar cuando un plato aparece demasiadas veces en el mes. Hoy la regla de "2 o 3 veces por mes" está escrita, pero nada la controla, y el sándwich de mortadela ya aparece 4 veces.»
