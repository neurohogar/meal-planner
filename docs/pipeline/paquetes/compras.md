# compras

## Specs

## Decisions

- D1 (2026-12-18, analyst): es la feature 4 de 5 (entrar-y-grupos D2). Cubre la pestaña Compras: elegir un rango, ver la lista de lo que hay que comprar para las comidas de ese rango y tildar cada ítem. El uso sin conexión (también ver la última lista sin internet), la importación de `seed/` y la carga por el script de Claude son otras features. Porque así se dividió la app y el usuario respondió «si» a seguir con compras.
- D2 (2026-12-18, analyst): la lista y los tildes son del grupo. Todos los miembros ven la misma lista y tildan y destildan por igual; quien no es del grupo no los ve. No se muestra quién tildó un ítem ni cuándo. Porque el diseño pone los tildes en el grupo y es la misma regla que recetas y calendario (recetas D3, calendario D2).
- D3 (2026-12-18, analyst): la barra de navegación muestra Compras a la derecha de Recetas (Calendario, Recetas, Compras). Al abrir la app se sigue viendo Calendario (calendario D22). Porque es el orden del diseño.
- D4 (2026-12-18, analyst): el rango se elige entre «Esta semana», «Semana que viene», «Este mes» y «Elegir fechas» (desde y hasta). «Esta semana» es de domingo a sábado de la semana de hoy (calendario D24); «Semana que viene», de domingo a sábado de la siguiente; «Este mes», del 1 al último día del mes de hoy. «Hoy» es la fecha del dispositivo, como en el calendario (calendario D8). Porque son los rangos del diseño y la semana ya empieza el domingo.
- D5 (2026-12-18, analyst): al abrir la app, Compras muestra «Esta semana»; mientras la app sigue abierta, al volver a la pestaña se ve el rango que se había elegido. Porque es lo que más se usa y es la misma regla del mes que se estaba mirando (calendario D8).
- D6 (2026-12-18, analyst): «Elegir fechas» pide las dos fechas; un rango de un solo día se acepta y no hay largo máximo ni límite hacia atrás o adelante. Si la fecha de fin es anterior a la de inicio, se avisa «La fecha de fin no puede ser anterior a la de inicio.» y no se muestra lista. Porque la app no pone límites que no se pidieron y un rango al revés no tiene lista posible.
- D7 (2026-12-18, analyst): la lista muestra las fechas del rango elegido: «Del 13 al 19 de diciembre»; si cruza de mes, «Del 27 de diciembre al 2 de enero»; si cruza de año, también el año de cada fecha («Del 27 de diciembre de 2026 al 2 de enero de 2027»). Porque «Esta semana» o «Este mes» no dicen qué días son, y las fechas se escriben como en el detalle del día.
- D8 (2026-12-18, analyst): entran en la lista todas las recetas de todas las comidas (almuerzo y cena) de los días del rango. Una receta cuenta una vez por cada comida en la que está: si está en tres comidas, sus ingredientes se suman tres veces. Un ingrediente repetido dentro de una misma receta (§7 lo permite) cuenta cada vez que aparece. Una receta sin ingredientes no agrega nada. Porque el diseño suma «todas las recetas planificadas en el rango» y cada comida se cocina aparte.
- D9 (2026-12-18, analyst): «mismo nombre y misma unidad» se compara sin distinguir mayúsculas, acentos ni espacios de los bordes, igual que el nombre único de las recetas y las sugerencias (§7). No se juntan singulares con plurales ni sinónimos («Huevo» y «Huevos», «Morrón» y «Pimiento» son ítems distintos), y no se convierten unidades («g» y «kg», «ml» y «l» son unidades distintas). Ingrediente sin unidad es una unidad más: «Lechuga 1» y «Lechuga 1» suman 2. Porque es la regla del diseño, las sugerencias ya empujan a repetir la misma forma (recetas D26) y convertir o adivinar plurales es lógica que no se pidió.
- D10 (2026-12-18, analyst): el mismo ingrediente con unidades distintas son ítems distintos, cada uno con su tilde: «Cebolla 300 g» y «Cebolla 1» se ven como dos ítems. Porque el diseño suma solo con la misma unidad y la clave de los tildes es nombre + unidad.
- D11 (2026-12-18, analyst): cada ítem se muestra con su nombre y, si tiene, su cantidad sumada y su unidad, como en la receta (§7): cantidad con coma, sin separador de miles y con hasta 2 decimales («Pechuga de pollo 1100 g», «Lechuga 1,5», «Perejil atado»). Un ítem sin cantidad se muestra una sola vez, solo con su nombre (y su unidad, si tiene), aunque esté en varias recetas («Ajo»). El nombre y la unidad se muestran tal como están guardados en la primera aparición del rango (por fecha, almuerzo antes que cena y orden en la comida). Porque así se ve igual que en la receta y, con mayúsculas o acentos distintos, hace falta una forma fija de elegir cuál mostrar.
- D12 (2026-12-18, analyst): la lista usa los datos actuales: si se edita una receta, sus ingredientes nuevos cuentan en todas sus comidas; si se borra, deja de contar porque se quita de sus días (§7). Porque la comida guarda la receta, no una copia (calendario D17).
- D13 (2026-12-18, analyst): los tildes se guardan por grupo, rango (fecha de inicio y de fin) e ítem (nombre + unidad, comparados como en D9), como fija el diseño. Por eso un tilde vale solo para ese rango exacto: lo tildado en «Esta semana» no aparece tildado en «Este mes» ni en «Semana que viene»; «Elegir fechas» con las mismas fechas que «Esta semana» muestra los mismos tildes; y cuando empieza otra semana, «Esta semana» es otro rango y arranca sin tildes. Porque el diseño, ya aprobado, fija esa clave.
- D14 (2026-12-18, analyst): tildar y destildar se guarda al tocar, sin botón «Guardar». Si falla, se avisa y no cambia nada. Si dos miembros tildan o destildan a la vez el mismo ítem, queda el último que se guardó. Los tildes de otro miembro y los cambios del calendario y de las recetas que cambian la lista aparecen sin recargar. Porque es como Personas en el calendario (calendario D29 y D31), la regla general de fallas (§1) y el diseño pide ver los cambios del otro sin recargar.
- D15 (2026-12-18, analyst): si el rango no tiene ningún ítem (no hay comidas, o sus recetas no tienen ingredientes), se ve «No hay nada para comprar en estas fechas.». Porque hace falta distinguir una lista vacía de una que no cargó, y un solo texto cubre los dos casos.
- D16 (2026-12-18, analyst): no se agregan a mano ítems que no vienen de recetas, no se quitan ítems de la lista (para lo que ya hay en casa está el tilde), no hay «Destildar todo» y no se comparte ni se copia la lista. Porque no se pidieron y la app no tiene que crecer en opciones antes de usarse (anti-objetivo del diseño).
- D17 (2026-12-18, analyst): los tildes son parte de «todo lo cargado» del grupo: si el grupo se borra (§6), se borran con él; si una persona sale, quedan para los demás. Porque §6 ya lo dice para todo lo cargado (calendario D20).
- D18 (2026-12-18, usuario), a P1 «Las cantidades de la lista, ¿se ajustan según para cuántas personas es cada comida?»: «Sí, se ajustan (Recomendada)». Se multiplica por personas ÷ porciones cuando la comida tiene Personas y la receta tiene Porciones; si falta alguno, cuenta como está cargada.
- D19 (2026-12-18, usuario), a P2 «“Esta semana” y “Este mes”, ¿incluyen los días que ya pasaron?»: «Sí, completos (Recomendada)».
- D20 (2026-12-18, usuario), a P3 «Si un ítem tildado cambia de cantidad, ¿qué pasa con el tilde?»: «Se destilda solo (Recomendada)». Aparece sin tildar con la cantidad nueva.
- D21 (2026-12-18, usuario), a P4 «¿En qué orden se ve la lista y dónde quedan los tildados?»: «Alfabético, tildados al final (Recomendada)», tachados.
- D22 (2026-12-18, usuario), a P5 «¿Cada ítem de la lista muestra de qué recetas viene?»: «No, nombre y cantidad (Recomendada)».
- D23 (2026-12-18, usuario), a P6 «Si el mismo ingrediente viene con cantidad en una receta y sin cantidad en otra, ¿cómo se ve?»: «“Huevos 2 y más” (Recomendada)».

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## ui
Allowed edits:

## Log

- L1 (2026-12-18): «si», respondiendo a «¿Seguimos con compras?».
