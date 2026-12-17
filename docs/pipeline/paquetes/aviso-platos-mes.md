# aviso-platos-mes

## Specs

## Decisions

- D1 (2026-12-16, analyst): es un aviso (`aviso: …`), no un error: se muestra en `check` y en `build`, pero no bloquea ni el commit ni la generación de archivos. Porqué: el usuario pidió un «aviso», y así funciona hoy el de HC.
- D2 (2026-12-16, analyst): solo se avisa por exceso: 3 veces está bien y desde la cuarta se avisa. No se avisa si un plato aparece menos de 2 veces. Porqué: el pedido es sobre platos repetidos y el criterio dice «2 o 3 veces por mes».
- D3 (2026-12-16, analyst): el sándwich de mortadela no tiene excepción, aunque su criterio propio permita hasta 2 veces por semana. Porqué: es el ejemplo de la propuesta que el usuario aceptó.
- D4 (2026-12-16, analyst): los acompañamientos no cuentan (la ensalada de hojas ya aparece 6 veces). Porqué: el spec ya los deja repetirse dentro de la semana.
- D5 (2026-12-16, analyst): el aviso sale solo por consola; `recetas.md` y `menus/*.md` no cambian por él. Porqué: igual que el aviso de HC.
- D6 (2026-12-16, analyst): el máximo (3) es una regla de la casa en `recetas.toml`; si no está cargado, no se avisa. Porqué: igual que el límite de HC.
- D7 (2026-12-16, analyst): cada plato excedido da un solo aviso, con su nombre, cuántas veces aparece, el máximo y las fechas. Si se excede en varios períodos, se muestra el más reciente. Porqué: las fechas dicen qué comida cambiar, y períodos superpuestos repetirían el mismo aviso.
- D8 (2026-12-16, analyst): se cuentan los menús cargados; una semana sin menú suma cero, y un menú sin `inicio` válido no se cuenta (ya da error). Porqué: sin fecha no se puede ubicar en el mes.

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## Log

- L1 (2026-12-16): «dale, arrancá con el aviso de platos repetidos en el mes»
- L2 (2026-12-16): propuesta del orquestador a la que responde L1: «avisar cuando un plato aparece demasiadas veces en el mes. Hoy la regla de "2 o 3 veces por mes" está escrita, pero nada la controla, y el sándwich de mortadela ya aparece 4 veces.»
