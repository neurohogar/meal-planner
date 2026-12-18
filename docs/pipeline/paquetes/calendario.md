# calendario

## Specs

## Decisions

- D1 (2026-12-18, analyst): es la feature 3 de 5 (entrar-y-grupos D2). Cubre la pestaña Calendario: el mes navegable, los días con sus comidas y el detalle del día para agregar y quitar recetas. La importación de `seed/comidas.json`, la carga del calendario por el script de Claude, las compras y el uso sin conexión son otras features. Porque así se dividió la app y el orquestador lo confirma para este pedido.
- D2 (2026-12-18, analyst): el calendario es del grupo. Todos los miembros lo ven y lo cambian por igual; quien no es del grupo no lo ve. No se muestra quién agregó o quitó una receta de un día. Porque es la misma regla que las recetas (§7, recetas D3 y D20).
- D3 (2026-12-18, analyst): cada día tiene dos comidas, almuerzo y cena, siempre en ese orden. No hay otras comidas (desayuno, merienda). Porque el diseño y `seed/comidas.json` solo tienen almuerzo y cena.
- D4 (2026-12-18, analyst): una comida puede tener cero, una o varias recetas. Una comida sin recetas no muestra nada en el mes. Porque el diseño pide varias por comida y la app no tiene reglas sobre las comidas.
- D5 (2026-12-18, analyst): las recetas de una comida se muestran en el orden en que se agregaron; la nueva va al final. No se reordenan. Porque reordenar no se pidió y se puede agregar después sin romper nada, igual que los ingredientes (recetas D11).
- D6 (2026-12-18, analyst): la misma receta puede estar en cualquier cantidad de días y comidas, sin avisos ni límites. Porque la app no tiene reglas ni avisos sobre las comidas (recetas D1).
- D7 (2026-12-18, analyst): los días pasados se ven y se cambian igual que los futuros. Porque no hay reglas sobre las comidas y borrar una receta ya los toca (recetas D33).
- D8 (2026-12-18, analyst): el mes se navega con ◀ ▶ sin límite hacia atrás ni hacia adelante. Al abrir la app se ve el mes actual; mientras la app sigue abierta, al volver a la pestaña se ve el mes que se estaba mirando. «Hoy» es la fecha del dispositivo. No hay botón para volver al mes actual. Porque el diseño solo pide ◀ ▶ y la app no debe crecer en opciones antes de usarse.
- D9 (2026-12-18, analyst): el título del mes es el nombre del mes y el año, en castellano («Diciembre 2026»). El día de hoy se marca. Porque hace falta saber qué mes se mira y ubicar hoy sin buscarlo.
- D10 (2026-12-18, analyst): en pantalla ancha se ve una grilla de semanas con los días del mes; los lugares de días de otros meses quedan vacíos. Cada día muestra su número, y debajo el almuerzo y la cena con los nombres de sus recetas, completos. Porque el diseño pide «el mes» y mezclar días de otro mes confunde qué se está mirando.
- D11 (2026-12-18, analyst): en pantalla angosta se ve la lista de todos los días del mes, con los vacíos incluidos, cada uno con el nombre del día de la semana y el número («Jueves 17») y sus comidas. En el mes actual la lista arranca mostrando hoy; los días anteriores quedan arriba. Porque para agregar a un día vacío hay que poder tocarlo, y lo que más se mira es lo que viene.
- D12 (2026-12-18, analyst): la grilla y la lista muestran lo mismo; cuál se ve depende solo del ancho de la pantalla. Porque el diseño las presenta como dos formas de ver el mismo mes.
- D13 (2026-12-18, analyst): tocar un día abre su detalle: la fecha completa («Jueves 17 de diciembre»), el almuerzo y la cena, cada uno con sus recetas, una cruz para quitar cada una y un buscador para agregar. Desde el detalle se vuelve al mes que se estaba mirando. No se pasa al día anterior o siguiente desde el detalle. Porque es lo que fija el diseño y pasar de día no se pidió.
- D14 (2026-12-18, analyst): el buscador para agregar a una comida sigue las reglas del buscador de Recetas (§7): filtra mientras se escribe, sin distinguir mayúsculas ni acentos, en cualquier parte del nombre, de los ingredientes o de la nota, y muestra los nombres en orden alfabético; vacío muestra todas. Sin recetas muestra «Todavía no hay recetas.» y sin resultados «No hay recetas con «texto».». Tocar un resultado agrega esa receta al final de esa comida y cierra el buscador. Porque un mismo buscador con dos comportamientos confunde, y esos textos ya existen.
- D15 (2026-12-18, analyst): la cruz quita la receta de esa comida sin pedir confirmación; la receta sigue en el grupo y en los demás días. Porque volver a agregarla es un toque y el diseño dice «quitar con una cruz».
- D16 (2026-12-18, analyst): si falla agregar o quitar, se avisa y no cambia nada. Porque es la regla general (§1).
- D17 (2026-12-18, analyst): el calendario muestra el nombre actual de cada receta: si se edita, el nuevo nombre aparece en todos sus días. Si se borra, se quita de todos sus días, pasados y futuros (§7, recetas D33). Porque el día guarda la receta, no una copia de su nombre.
- D18 (2026-12-18, analyst): los cambios de otro miembro (agregar o quitar recetas de un día, editar o borrar una receta) aparecen sin recargar en el mes y en el detalle del día abierto. Si al elegir una receta en el buscador esa receta ya se borró, no se agrega y se avisa como cualquier falla (D16). Porque el diseño pide ver los cambios del otro sin recargar.
- D19 (2026-12-18, analyst): la barra de abajo muestra Calendario a la izquierda de Recetas. Porque es el orden del diseño (Calendario, Recetas, Compras).
- D20 (2026-12-18, analyst): el calendario es parte de «todo lo cargado» del grupo: si el grupo se borra (§6), sus días se borran con él; si una persona sale, los días quedan para los demás. Porque §6 ya lo dice para todo lo cargado.
- D21 (2026-12-18, analyst): la receta abierta no muestra en qué días está. Porque no se pidió y la app no tiene que crecer en opciones antes de usarse.
- D22 (2026-12-18, usuario), a P1 «Cuando alguien con grupo abre la app, ¿qué pestaña ve primero?»: «Calendario (Recomendada)». Abre en el mes actual; cambia la regla anterior de abrir en Recetas (§7, S2).
- D23 (2026-12-18, usuario), a P2 «¿Cada comida guarda para cuántas personas es?»: «Sí, un número por comida». Vacío de entrada; más adelante Compras podría usarlo para ajustar cantidades.
- D24 (2026-12-18, usuario), a P3 «¿Qué día empieza la semana?»: «Domingo». «Esta semana» en Compras será domingo a sábado.
- D25 (2026-12-18, usuario), a P4 «¿Se puede poner la misma receta dos veces en la misma comida?»: «No (Recomendada)». Si ya está en esa comida, el buscador no la ofrece.
- D26 (2026-12-18, usuario), a P5 «Si en el buscador de un día no aparece la receta, ¿se puede crear ahí mismo?»: «Sí». Ofrece «Crear «texto»»: abre el formulario de receta nueva con ese nombre y, al guardar, la agrega a esa comida.
- D27 (2026-12-18, usuario), a P6 «En el detalle de un día, ¿qué muestra cada receta?»: «Nombre, tocable (Recomendada)». Tocarla abre la receta.

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## ui
Allowed edits:

## Log

- L1 (2026-12-18): «calendario»
