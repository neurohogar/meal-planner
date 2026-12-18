# calendario

## Specs

- **S1** (§7 Recetas): «Quien tiene grupo, al abrir la app, al volver a entrar o al abrir el link de su propio grupo, ve la pestaña Calendario en el mes actual (sección 8). La pantalla del grupo se abre desde el encabezado. Después de crear un grupo o unirse se sigue viendo la pantalla del grupo (sección 2). La barra de navegación muestra solo las pestañas que ya existen, con Calendario a la izquierda de Recetas: en pantalla angosta queda fija abajo y en pantalla ancha va en el encabezado fijo arriba.»
- **S2** (§7 Recetas): «Si otro miembro borra una receta mientras alguien la ve o la edita, se vuelve a la lista con el aviso «Esta receta se borró.» y lo que se estaba editando no se guarda. Si la receta se había abierto desde el detalle de un día (sección 8), se vuelve a ese detalle con el mismo aviso.»
- **S3** (§7 Recetas): ««Borrar» pide confirmación: «¿Borrar «X»? También se quita de los días del calendario donde está. No se puede deshacer.» Si confirma, la receta desaparece del grupo y se quita de todos los días del calendario donde estaba, pasados y futuros.»
- **S4** (§8 Calendario): «Todos los miembros ven y cambian el calendario por igual. Quien no es del grupo no lo ve. No se muestra quién agregó o quitó una receta de un día.»
- **S5** (§8 Calendario): «Cada día tiene dos comidas, almuerzo y cena, siempre en ese orden. No hay otras comidas. Una comida puede tener cero, una o varias recetas, y una comida sin recetas no muestra nada en el mes.»
- **S6** (§8 Calendario): «Las recetas de una comida se muestran en el orden en que se agregaron; la nueva va al final. No se reordenan.»
- **S7** (§8 Calendario): «La misma receta puede estar en cualquier cantidad de días y comidas, sin avisos ni límites, pero no dos veces en la misma comida.»
- **S8** (§8 Calendario): «Los días pasados se ven y se cambian igual que los futuros.»
- **S9** (§8 Calendario): «Si falla agregar, quitar o cambiar las personas, se avisa y no cambia nada.»
- **S10** (§8 Calendario): «El calendario muestra el nombre actual de cada receta: si se edita, el nuevo nombre aparece en todos sus días. Si se borra, se quita de todos sus días (sección 7).»
- **S11** (§8 Calendario): «Si el grupo se borra (sección 6), sus días se borran con él. Si una persona sale, los días quedan para los demás.»
- **S12** (§8 Calendario): «La receta abierta no muestra en qué días está.»
- **S13** (§8 El mes): «Al abrir la app se ve el mes actual; mientras la app sigue abierta, al volver a la pestaña se ve el mes que se estaba mirando. «Hoy» es la fecha del dispositivo.»
- **S14** (§8 El mes): «El mes se navega con ◀ y ▶, sin límite hacia atrás ni hacia adelante. No hay botón para volver al mes actual.»
- **S15** (§8 El mes): «El título es el nombre del mes y el año, en castellano: «Diciembre 2026». El día de hoy se marca.»
- **S16** (§8 El mes): «La semana empieza el domingo.»
- **S17** (§8 El mes): «En pantalla ancha se ve una grilla de semanas, con las columnas de domingo a sábado; los lugares de días de otros meses quedan vacíos. Cada día muestra su número y debajo el almuerzo y la cena con los nombres completos de sus recetas.»
- **S18** (§8 El mes): «En pantalla angosta se ve la lista de todos los días del mes, con los vacíos incluidos, cada uno con el nombre del día de la semana y el número («Jueves 17») y sus comidas. En el mes actual la lista arranca mostrando hoy; los días anteriores quedan arriba.»
- **S19** (§8 El mes): «La grilla y la lista muestran lo mismo; cuál se ve depende solo del ancho de la pantalla. En el mes no se muestra el número de personas de las comidas.»
- **S20** (§8 El día): «Tocar un día abre su detalle: la fecha completa («Jueves 17 de diciembre»), el almuerzo y la cena, cada uno con sus recetas, una cruz para quitar cada una, un buscador para agregar y el campo «Personas». Desde el detalle se vuelve al mes que se estaba mirando. No se pasa al día anterior o siguiente desde el detalle.»
- **S21** (§8 El día): «Cada receta del detalle muestra su nombre y se puede tocar. Tocarla abre la misma pantalla de receta de la sección 7, con «Editar» y «Borrar». Volver lleva al detalle del día. Si se borra desde ahí, se vuelve al detalle del día, donde ya no está.»
- **S22** (§8 El día): «La cruz quita la receta de esa comida sin pedir confirmación; la receta sigue en el grupo y en los demás días.»
- **S23** (§8 Agregar): «El buscador de una comida sigue las reglas del buscador de Recetas (sección 7): filtra mientras se escribe, sin distinguir mayúsculas ni acentos, en cualquier parte del nombre, de los ingredientes o de la nota, y muestra los nombres en orden alfabético; vacío muestra todas.»
- **S24** (§8 Agregar): «No muestra las recetas que ya están en esa comida. Una receta que está en el almuerzo sí aparece en el buscador de la cena.»
- **S25** (§8 Agregar): «Si el grupo no tiene recetas muestra «Todavía no hay recetas.»; si la búsqueda no encuentra nada, «No hay recetas con «texto».».»
- **S26** (§8 Agregar): «Tocar un resultado agrega esa receta al final de esa comida y cierra el buscador. Si esa receta ya se borró, no se agrega y se avisa como cualquier falla. Si dos miembros la agregan a la vez a la misma comida, queda una sola vez, sin aviso.»
- **S27** (§8 Crear): «Cuando el buscador tiene texto y no muestra ningún resultado, junto a «No hay recetas con «texto».» aparece «Crear «texto»». No aparece si en el grupo ya hay una receta con ese nombre según la regla de nombre único (sección 7), porque esa receta ya está en esa comida.»
- **S28** (§8 Crear): «Tocarlo abre el formulario de receta nueva (sección 7) con el nombre completo con el texto tal como se escribió en el buscador; se puede cambiar. Ese nombre no cuenta como cambio de quien edita: «Cancelar» pide «¿Descartar los cambios?» solo si se cambió algo más.»
- **S29** (§8 Crear): ««Guardar» crea la receta, la agrega al final de esa comida y vuelve al detalle del día, no a la receta. «Cancelar» vuelve al detalle del día sin crear ni agregar nada.»
- **S30** (§8 Crear): «Si el guardado tiene un error (nombre repetido, largos, etc.), se muestra en el formulario como siempre y no se crea ni se agrega nada. Si falla, se avisa y no cambia nada: nunca queda la receta creada sin agregar a la comida.»
- **S31** (§8 Personas): «Cada comida guarda para cuántas personas es. Es un número entero de 1 a 50 y puede quedar vacío, igual que Porciones. «0», «1,5» o «60» son un error y no cambian nada. Una comida nueva lo tiene vacío.»
- **S32** (§8 Personas): «Se ve y se cambia en el detalle del día, uno para el almuerzo y otro para la cena. Se guarda al cambiarlo, sin botón «Guardar»; borrarlo lo deja vacío.»
- **S33** (§8 Personas): «Es independiente de las recetas: una comida puede tenerlo sin recetas y quitar todas las recetas no lo borra. La app solo lo guarda y lo muestra: no lo compara con las Porciones ni calcula nada con él. Cómo lo usa Compras se decide en esa feature.»
- **S34** (§8 Personas): «Si dos miembros cambian a la vez el de la misma comida, queda el último que se guardó. La importación de `seed/` (otra feature) lo deja vacío.»
- **S35** (§8 Cambios): «Los cambios de otro miembro (agregar o quitar recetas de un día, cambiar las personas, editar o borrar una receta) aparecen sin recargar en el mes y en el detalle del día abierto.»
- **S36** (§8 Cambios): «Si otro miembro borra la receta mientras está abierta desde el detalle del día, se vuelve al detalle del día con el aviso «Esta receta se borró.».»
- **S37** (Sincronización): «El calendario se actualiza sin recargar cuando otro miembro agrega o quita recetas de un día, cambia las personas de una comida, o edita o borra una receta, en el mes y en el detalle del día abierto (sección 8).»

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
- D19 (2026-12-18, analyst; ajustada por D39): la barra de navegación muestra Calendario a la izquierda de Recetas: fija abajo en pantalla angosta y en el encabezado fijo arriba en pantalla ancha. Porque es el orden del diseño (Calendario, Recetas, Compras) y en escritorio no hay barra inferior.
- D20 (2026-12-18, analyst): el calendario es parte de «todo lo cargado» del grupo: si el grupo se borra (§6), sus días se borran con él; si una persona sale, los días quedan para los demás. Porque §6 ya lo dice para todo lo cargado.
- D21 (2026-12-18, analyst): la receta abierta no muestra en qué días está. Porque no se pidió y la app no tiene que crecer en opciones antes de usarse.
- D22 (2026-12-18, usuario), a P1 «Cuando alguien con grupo abre la app, ¿qué pestaña ve primero?»: «Calendario (Recomendada)». Abre en el mes actual; cambia la regla anterior de abrir en Recetas (§7, S2).
- D23 (2026-12-18, usuario), a P2 «¿Cada comida guarda para cuántas personas es?»: «Sí, un número por comida». Vacío de entrada; más adelante Compras podría usarlo para ajustar cantidades.
- D24 (2026-12-18, usuario), a P3 «¿Qué día empieza la semana?»: «Domingo». «Esta semana» en Compras será domingo a sábado.
- D25 (2026-12-18, usuario), a P4 «¿Se puede poner la misma receta dos veces en la misma comida?»: «No (Recomendada)». Si ya está en esa comida, el buscador no la ofrece.
- D26 (2026-12-18, usuario), a P5 «Si en el buscador de un día no aparece la receta, ¿se puede crear ahí mismo?»: «Sí». Ofrece «Crear «texto»»: abre el formulario de receta nueva con ese nombre y, al guardar, la agrega a esa comida.
- D27 (2026-12-18, usuario), a P6 «En el detalle de un día, ¿qué muestra cada receta?»: «Nombre, tocable (Recomendada)». Tocarla abre la receta.
- D28 (2026-12-18, analyst): el número de personas de una comida (D23) es un número entero de 1 a 50 y puede quedar vacío, como Porciones (§7). «0», «1,5» o «60» son un error y no cambian nada. La pantalla lo llama «Personas». Porque son las mismas reglas de un número de personas que ya tiene la app, y el glosario evita «comensales».
- D29 (2026-12-18, analyst): el número de personas se ve y se cambia en el detalle del día, uno para el almuerzo y otro para la cena. Se guarda al cambiarlo, sin botón «Guardar», como agregar y quitar recetas; borrarlo lo deja vacío. En el mes no se muestra. Porque el detalle del día no tiene «Guardar» y la grilla tiene que quedar corta.
- D30 (2026-12-18, analyst): el número de personas es independiente de las recetas: una comida puede tenerlo sin recetas, y quitar todas las recetas no lo borra. La app solo lo guarda y lo muestra; no lo compara con las Porciones ni calcula nada con él en esta feature. Cómo lo usa Compras se decide en esa feature. Porque la app no tiene reglas sobre las comidas (recetas D1) y D23 lo deja para Compras.
- D31 (2026-12-18, analyst): si dos miembros cambian a la vez el número de personas de la misma comida, queda el último que se guardó, y el detalle abierto del otro se actualiza sin recargar. La importación de `seed/` (otra feature) lo deja vacío. Porque es un solo número, sin nada que combinar, y `seed/` no lo tiene (como Porciones, recetas D29).
- D32 (2026-12-18, analyst): la semana empieza el domingo (D24): las columnas de la grilla van de domingo a sábado. Porque lo eligió el usuario.
- D33 (2026-12-18, analyst): como la misma receta no puede estar dos veces en una comida (D25), si dos miembros la agregan a la vez a la misma comida queda una sola vez, sin aviso. El buscador de esa comida no muestra las recetas que ya están en ella; una receta que está en el almuerzo sí aparece en el buscador de la cena. Porque el resultado es el que los dos querían y la consecuencia se presentó así en la pregunta.
- D34 (2026-12-18, analyst): «Crear «texto»» (D26) aparece cuando el buscador de una comida tiene texto y no muestra ningún resultado, junto a «No hay recetas con «texto».». No aparece si ya hay en el grupo una receta con ese nombre según la regla de nombre único (§7), porque entonces esa receta ya está en esa comida (D33). Porque así se ofrece crear solo lo que no existe y el formulario no termina en «Ya hay una receta «X».».
- D35 (2026-12-18, analyst): el formulario que abre «Crear «texto»» es el mismo de receta nueva (§7), con el nombre completo con el texto tal como se escribió en el buscador; se puede cambiar. Ese nombre no cuenta como cambio de quien edita: «Cancelar» pide «¿Descartar los cambios?» solo si se cambió algo más que eso. Porque el nombre lo puso la app, como la actualización de otro miembro no cuenta (recetas D37).
- D36 (2026-12-18, analyst): en el formulario que se abrió desde un día, «Guardar» crea la receta, la agrega al final de esa comida y vuelve al detalle del día, no a la receta. «Cancelar» vuelve al detalle del día sin crear nada ni agregar nada. Si el guardado tiene un error (nombre repetido, largos, etc.), se muestra en el formulario como siempre y no se crea ni se agrega nada. Si falla, se avisa y no cambia nada: nunca queda la receta creada sin agregar a la comida. Porque se llegó ahí planificando ese día, y la regla general de fallas es que no cambia nada (§1).
- D37 (2026-12-18, analyst): tocar una receta en el detalle del día (D27) abre la misma pantalla de receta de §7, con «Editar» y «Borrar». Volver lleva al detalle del día. Si se borra desde ahí, se vuelve al detalle del día, donde ya no está. Si otro miembro la borra mientras está abierta, se vuelve al detalle del día con el aviso «Esta receta se borró.». Porque así se vuelve a donde se estaba, con las mismas reglas de la receta abierta.
- D38 (2026-12-18, analyst): abrir en Calendario (D22) no cambia lo que se ve después de crear un grupo o unirse: se sigue viendo la pantalla del grupo (§2). Al abrir la app, al volver a entrar o al abrir el link del propio grupo se ve la pestaña Calendario en el mes actual. Porque D22 solo cambia la pestaña de entrada; los escenarios y scripts de QA de entrar-y-grupos y recetas que esperan la pestaña Recetas se tienen que ajustar.
- D39 (2026-12-18, usuario): se adopta tema oscuro cálido (`#161311`, variables CSS en `src/app.css`, sin fondo blanco), logo vectorial de campana de cocina (`/logo.svg` e íconos PWA en `public/`), y navegación adaptable: en pantalla angosta (`< 768px`) la barra de pestañas queda fija abajo, y en pantalla ancha (`>= 768px`) queda integrada en el encabezado fijo arriba, sin barra inferior. La UI de `calendario` debe respetar este tema y esta estructura de navegación.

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
