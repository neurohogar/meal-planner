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

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## Log

- L1 (2026-12-16): «dale, arrancá con el aviso de platos repetidos en el mes»
- L2 (2026-12-16): propuesta del orquestador a la que responde L1: «avisar cuando un plato aparece demasiadas veces en el mes. Hoy la regla de "2 o 3 veces por mes" está escrita, pero nada la controla, y el sándwich de mortadela ya aparece 4 veces.»
