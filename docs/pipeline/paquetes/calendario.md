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

- Gherkin: `features/mes.feature` (S1, S5, S6, S13, S14, S15, S16, S17, S18, S19), `features/dia.feature` (S3, S5, S6, S7, S8, S10, S12, S20, S21, S22), `features/agregar-a-una-comida.feature` (S6, S7, S8, S23, S24, S25, S26), `features/crear-desde-el-buscador.feature` (S25, S27, S28, S29, S30), `features/personas.feature` (S8, S31, S32, S33, S34, S35), `features/calendario-del-grupo.feature` (S2, S3, S4, S8, S9, S10, S11, S30, S33, S35, S36, S37). Cambian por S1: `features/recetas-del-grupo.feature`, `features/entrar.feature`, `features/invitacion.feature` y `features/lista-de-recetas.feature`.
- QA: `qa/calendario.md` (14 flujos). `qa/recetas.md` (Preparación, flujos 1, 10 y 11) y `qa/entrar-y-grupos.md` (Preparación, flujo 2 paso 9, flujo 8 pasos 1 y 6, flujo 9 paso 5) pasan a abrir en la pestaña Calendario.

Cambios en features de otras features, por S1 (con grupo, al abrir la app se ve la pestaña Calendario en el mes actual):

- `recetas-del-grupo 1`: al abrir se ve la pestaña Calendario en el mes actual, la barra de navegación muestra Calendario y Recetas, en ese orden, y la pestaña Recetas se abre tocándola.
- `entrar 3`, `entrar 4` e `invitacion 2`: después de volver a abrir, de volver a entrar o de abrir el link del propio grupo se ve `la pestaña Calendario en el mes actual`.
- `lista-de-recetas 1` a `5`: después de `Ana abre la app` se agrega `Ana toca la pestaña Recetas`.
- Los cuatro vuelven a `docs/pipeline/pendientes.txt` hasta que `acceptance` conecte sus pasos nuevos. Los scripts de `e2e/` de entrar-y-grupos y recetas que recargan o vuelven a entrar y esperan la pestaña Recetas se ajustan a los QA nuevos: lo hace `qa`.

Solo en QA, porque en Gherkin no aporta:

- S4: que no se muestre quién agregó o quitó una receta (flujo 5, paso 12; flujo 11, paso 10).
- S23: que el buscador filtre mientras se escribe, letra por letra (flujo 5, paso 3). Qué encuentra sí está en Gherkin.
- S35 y S37: que el cambio llegue solo, sin recargar (flujo 11). Qué ve cada persona después sí está en Gherkin.
- S9 y S30: la falla real, sin conexión (flujo 14).
- S1: dónde va la barra de navegación según el ancho (flujo 1, paso 10; D39). En Gherkin se prueba el orden de las pestañas.
- S17: que los nombres se vean completos, sin cortar, en la grilla (flujo 5, paso 11). En Gherkin se prueba con un nombre de 80 caracteres que el texto es el nombre entero (`mes 7`).

Sin verificar en esta feature:

- S34: que la importación de `seed/` deje Personas vacío. Lo verifica la feature de la importación.
- S11: que al borrarse el grupo se borren sus días. En Gherkin, `no queda ningún día de "G"` lo prueba en memoria; en la base lo prueba el pgTAP de `ui`. Por la pantalla solo se ve que un grupo nuevo empieza vacío (flujo 13, paso 7).
- S26: la carrera real de dos miembros agregando la misma receta a la vez y la de elegir una receta que otro acaba de borrar. En Gherkin están (`agregar-a-una-comida 6` y `7`); en la base las garantiza `ui`. QA no las puede provocar a mano.

Cómo se leyó el spec donde no era literal:

- Los meses se escriben «Enero» … «Diciembre», con «Septiembre» (no «Setiembre»). Los días, «Domingo» … «Sábado», con mayúscula al empezar el título; en la fecha completa el mes va en minúscula («Jueves 17 de diciembre»).
- En un mes que no es el actual no hay ningún día marcado. «La lista arranca mostrando hoy» vale solo para el mes actual; en otros meses no se prueba dónde arranca.
- Lo que muestra un día se anota con las comidas que tienen recetas: una comida sin recetas no se anota, porque en el mes no muestra nada. En el detalle las dos comidas están siempre, con su buscador y su campo Personas (`dia 1`), aunque no tengan recetas.
- «Hoy» es una sola fecha para todas las personas del escenario. `hoy es F` también sirve en el medio de un escenario: la fecha del dispositivo cambia, y al volver a abrir la app se ve el mes nuevo (`mes 4`).
- Si el grupo no tiene recetas y el buscador tiene texto, se ve «Todavía no hay recetas.» (como la lista de Recetas, que no cambia) y también «Crear «texto»», porque el buscador tiene texto y no muestra ningún resultado (`crear-desde-el-buscador 3`).
- El spec no fija qué dice el buscador vacío cuando todas las recetas del grupo ya están en esa comida: no se prueba.
- «Crear «texto»» y el mensaje usan el texto tal como se escribió, con mayúsculas, acentos y espacios. La regla de nombre único lo compara sin mayúsculas, acentos ni espacios de los bordes (`crear-desde-el-buscador 1`).
- «Ese nombre no cuenta como cambio» (S28): cambiar el nombre que puso la app sí cuenta (`crear-desde-el-buscador 7`, fila `nombre`).
- Con un error en Personas no se prueba qué queda escrito en el campo, solo que sale el error y lo guardado no cambia. Con una falla de cualquier acción no se prueba qué pantalla queda, solo el aviso y que no cambió nada.
- La receta abierta desde el día, con «Editar» y «Guardar», vuelve a la receta (§7), y desde ahí volver lleva al detalle del día (`dia 4`).
- «Si una persona sale» (S11) incluye pasarse a otro grupo (`calendario-del-grupo 5`); «si el grupo se borra» se prueba con la última persona que sale o se pasa a otro grupo (`calendario-del-grupo 6`).
- Pantalla ancha y angosta son las de D39: desde 768 px de ancho, ancha.

### Traceability (@s ↔ test)

- S1: recetas-del-grupo «recetas-del-grupo 1»; entrar «entrar 3, entrar 4»; invitacion «invitacion 1, invitacion 2»; mes «mes 1»; QA calendario flujo 1
- S2: calendario-del-grupo «calendario-del-grupo 10, calendario-del-grupo 11»; recetas-del-grupo «recetas-del-grupo 7»
- S3: calendario-del-grupo «calendario-del-grupo 4»; dia «dia 5»; QA calendario flujo 12
- S4: calendario-del-grupo «calendario-del-grupo 1, calendario-del-grupo 2»; QA calendario flujos 5, 11 y 13
- S5: mes «mes 7»; dia «dia 1, dia 2»
- S6: mes «mes 7»; dia «dia 2»; agregar-a-una-comida «agregar-a-una-comida 1»
- S7: agregar-a-una-comida «agregar-a-una-comida 1, agregar-a-una-comida 3, agregar-a-una-comida 7»; dia «dia 6»
- S8: dia «dia 2, dia 6»; agregar-a-una-comida «agregar-a-una-comida 1»; personas «personas 1»; calendario-del-grupo «calendario-del-grupo 4»
- S9: calendario-del-grupo «calendario-del-grupo 7»; QA calendario flujo 14
- S10: calendario-del-grupo «calendario-del-grupo 3, calendario-del-grupo 4, calendario-del-grupo 8»; dia «dia 4»
- S11: calendario-del-grupo «calendario-del-grupo 5, calendario-del-grupo 6»; pgTAP de `ui`
- S12: dia «dia 3»
- S13: mes «mes 1, mes 3, mes 4»
- S14: mes «mes 2»
- S15: mes «mes 1, mes 2»
- S16: mes «mes 5»
- S17: mes «mes 5, mes 7»; QA calendario flujo 5
- S18: mes «mes 6»
- S19: mes «mes 7»
- S20: dia «dia 1, dia 2»
- S21: dia «dia 3, dia 4, dia 5»
- S22: dia «dia 6»
- S23: agregar-a-una-comida «agregar-a-una-comida 1, agregar-a-una-comida 2»; QA calendario flujo 5
- S24: agregar-a-una-comida «agregar-a-una-comida 1, agregar-a-una-comida 3»
- S25: agregar-a-una-comida «agregar-a-una-comida 4, agregar-a-una-comida 5»; crear-desde-el-buscador «crear-desde-el-buscador 3»
- S26: agregar-a-una-comida «agregar-a-una-comida 1, agregar-a-una-comida 6, agregar-a-una-comida 7»
- S27: crear-desde-el-buscador «crear-desde-el-buscador 1, crear-desde-el-buscador 2, crear-desde-el-buscador 3»
- S28: crear-desde-el-buscador «crear-desde-el-buscador 4, crear-desde-el-buscador 6, crear-desde-el-buscador 7»
- S29: crear-desde-el-buscador «crear-desde-el-buscador 4, crear-desde-el-buscador 5, crear-desde-el-buscador 6, crear-desde-el-buscador 7»
- S30: crear-desde-el-buscador «crear-desde-el-buscador 8, crear-desde-el-buscador 9»; calendario-del-grupo «calendario-del-grupo 7»
- S31: personas «personas 1, personas 3»
- S32: personas «personas 1, personas 2»
- S33: personas «personas 4»; calendario-del-grupo «calendario-del-grupo 9»
- S34: personas «personas 5»
- S35: calendario-del-grupo «calendario-del-grupo 8, calendario-del-grupo 9»; personas «personas 5»; QA calendario flujo 11
- S36: calendario-del-grupo «calendario-del-grupo 10»
- S37: calendario-del-grupo «calendario-del-grupo 8, calendario-del-grupo 9»; QA calendario flujo 11

## core
**Allowed edits**: `src/core/`, `src/App.svelte` (solo el nombre de la pestaña Calendario, autorizado por el orquestador)

Decisiones puras y textos, sincrónicas, sin Supabase, navegador ni Svelte: las usan por igual el repositorio en memoria de `acceptance` y las pantallas de `ui`. Una fecha es un día del calendario (año, mes, día), sin hora; «hoy» lo recibe de afuera.

**Rules**:
- Pantalla (S1): con grupo, al abrir la app, al volver a entrar o al abrir el link del propio grupo, la pestaña Calendario; después de crear un grupo o unirse, la pantalla del grupo. Las pestañas que existen son Calendario y Recetas, en ese orden (cambian `PESTANAS` y `pantallaAlAbrir` de `src/core/pantalla.ts`).
- El mes (S13 a S19): el mes actual sale de hoy; ◀ y ▶ restan y suman un mes, sin límite, cruzando años. Título «Mes AAAA» con el nombre en castellano («Septiembre»). Día marcado: hoy, solo si es de ese mes.
- Grilla (S16, S17): las semanas del mes de domingo a sábado, con lugares vacíos antes del 1 y después del último día; 4, 5 o 6 semanas.
- Lista (S18): todos los días del mes con «Díasemana N» («Jueves 17») y el día donde arranca, que es hoy en el mes actual.
- Fecha completa del detalle (S20): «Jueves 17 de diciembre».
- Un día (S5, S6, S7): almuerzo y cena, en ese orden, cada uno con sus recetas en el orden en que se agregaron. Agregar va al final y no repite una receta que ya está en esa comida (si ya está, queda una sola vez, sin error: S26). Quitar saca solo de esa comida.
- Buscador de una comida (S23 a S25): las recetas de la lista de §7 (`recetasDeLaLista`) sin las que ya están en esa comida; el mensaje: sin recetas en el grupo, «Todavía no hay recetas.»; con texto y sin resultados, «No hay recetas con «texto».».
- «Crear «texto»» (S27): aparece si el texto no está vacío, no hay resultados y ninguna receta del grupo choca con el texto por la regla de nombre único.
- Formulario abierto desde «Crear» (S28): el nombre empieza con el texto tal como se escribió y el formulario se compara con eso para «¿Descartar los cambios?».
- Personas (S31): vacío o un entero de 1 a 50, con las mismas reglas que Porciones; «0», «51», «1,5», «1.5», «-4» y «muchas» son un error.
- Textos literales del spec: «Todavía no hay recetas.», «No hay recetas con «texto».», «Crear «texto»», «Esta receta se borró.», «¿Borrar «X»? También se quita de los días del calendario donde está. No se puede deshacer.», «¿Descartar los cambios?», «Diciembre 2026», «Jueves 17», «Jueves 17 de diciembre». El error de Personas lo escribe `core`.

## acceptance
**Allowed edits**: `acceptance/steps/`, `acceptance/equivalence.ts`

**Features to connect**: `features/mes.feature`, `features/dia.feature`, `features/agregar-a-una-comida.feature`, `features/crear-desde-el-buscador.feature`, `features/personas.feature`, `features/calendario-del-grupo.feature`, `features/recetas-del-grupo.feature`, `features/entrar.feature`, `features/invitacion.feature`, `features/lista-de-recetas.feature`

El repositorio en memoria suma «hoy» (una fecha para todo el escenario; sin `hoy es`, una fija), el calendario de cada grupo (por fecha, el almuerzo y la cena con sus recetas por id, en orden, y Personas) y, por persona, la pestaña Calendario con el mes que mira y el ancho de pantalla, el detalle del día abierto con el buscador abierto y su texto, y de dónde se abrió la receta o el formulario (la lista o un día). Toda decisión y todo texto salen de `core`; los pasos no repiten reglas. Lo que cambia una persona llega en el momento a lo que ven las demás del grupo (S35): el mes, el detalle abierto, Personas y la receta abierta desde un día (si se borra, vuelve al detalle con «Esta receta se borró.»). Los pasos son sincrónicos.

**New steps** (`P` es una persona, `G` un grupo, `R` una receta, `F` una fecha «17 de diciembre de 2026»; cualquier valor puede venir de `Examples`; «·» es un espacio). `N` es la notación de un día: «Almuerzo: R, R / Cena: R», sin las comidas que no tienen recetas, o «nada».

Estado inicial.
- `hoy es F`: la fecha del dispositivo; también como acción en el medio del escenario.
- `"G" tiene el F: N`: carga esas recetas, que ya están en el grupo, en ese orden.
- `"G" tiene Personas del almuerzo del F: n` y `"G" tiene Personas de la cena del F: n`.
- `P usa una pantalla ancha | angosta`.

Acciones.
- `P toca la pestaña Calendario | Recetas`.
- `P toca "◀" n veces` y `P toca "▶" n veces`.
- `P abre el día F`: en la pestaña Calendario, va al mes de F y toca F.
- `P vuelve atrás`: del detalle al mes que miraba; de la receta abierta desde un día, al detalle.
- `P toca "Editar"` y `P toca "Borrar"`: en la receta que está abierta. No son `P toca "Editar" en "R"`, que la abre desde la lista.
- Se reusa `P toca la receta "R"`: con el detalle del día abierto, abre R desde el día.
- `P toca la cruz de "R" en el almuerzo | en la cena` (en `dia 6` la comida viene de la columna `<comida>`: «el almuerzo» o «la cena»).
- `P busca "T" en el almuerzo | en la cena`: abre el buscador de esa comida del detalle abierto y escribe T. No es `P busca "T"`, que es la lista de Recetas.
- `P toca el resultado "R"`; `P toca el resultado "R" cuando Q ya la borró`: Q borra R justo antes y P la elige igual.
- `P y Q agregan a la vez "R" en el almuerzo del F`.
- `P toca "Crear «T»"`: abre el formulario de receta nueva desde esa comida. Después se reusan `P escribe … en el campo C`, `P toca "Guardar"`, `P toca "Cancelar"` y `P confirma`; «Guardar» y «Cancelar» vuelven al detalle del día.
- `P escribe "T" en Personas del almuerzo | de la cena`: escribe y deja el campo; se guarda solo.
- `P agrega "R" en el almuerzo | en la cena del F` y `P quita "R" del almuerzo | de la cena del F`: la acción completa; P queda en el detalle de F.
- `P quiere V y la acción falla` (paso existente) con V nuevo, con el detalle abierto: `agregar "R" en el almuerzo`, `quitar "R" del almuerzo`, `escribir "n" en Personas del almuerzo`, `crear "T" desde el buscador del almuerzo` (crear y agregar, como una sola acción).
- Se reusan `P abre la app`, `P cierra la app y la vuelve a abrir`, `P abre el grupo desde el encabezado`, `P edita "R" y escribe "T" en el campo C`, `P borra la receta "R"`, `P toca "Borrar" en "R"` y `P <se_va>` (`sale del grupo`, `se pasa a "G"`).

Resultados.
- `P ve la pestaña Calendario en el mes actual`: la pestaña Calendario, mirando el mes de hoy.
- `P ve en la barra de navegación las pestañas: A, B`: en orden. Reemplaza a `P ve en la barra de abajo solo la pestaña Recetas`, que ya no se usa.
- `P ve el mes "T"`: el título del mes que mira.
- `P ve marcado como hoy: d | ningún día`.
- `P no ve ningún botón para volver al mes actual`: según las acciones del mes de `core`.
- `P ve en la grilla n semanas`; `P ve en la grilla la primera semana: d, d…` y `… la última semana: …`, de domingo a sábado, con «-» para un lugar vacío.
- `P ve en la lista n días, de "A" a "B"`: todos los días del mes, seguidos; `P ve la lista arrancando en "T"`.
- `P ve en el mes el F: N`: lo que muestra F en el mes que mira P. `P no ve Personas en el mes`.
- `P ve el detalle del día "T"`: la pantalla del detalle, con esa fecha completa. `P ve en el detalle el almuerzo y después la cena`. `P no puede pasar al día anterior ni al siguiente`.
- `P ve en el detalle: N`: las recetas del detalle abierto.
- `P no ve en qué días está la receta`: la receta abierta no trae días.
- `P ve el buscador cerrado`; `P ve los resultados: R, R… | ninguno`, en orden; `P ve la opción para crear: Crear «T» | ninguna`.
- `P ve Personas del almuerzo: n | vacío` (y de la cena); `P ve un error en Personas del almuerzo` (y de la cena).
- `en "G", el F tiene: N`; `en "G", Personas del almuerzo del F es: n | vacío` (y de la cena): lo guardado en el grupo.
- `P no ve ningún día de "G"`: nada de lo que recibe P trae días de G. `no queda ningún día de "G"`: el grupo borrado no dejó días guardados.
- Se reusan `P ve el mensaje "…"` («Todavía no hay recetas.», «No hay recetas con «texto».», «Ya hay una receta «X».», «Esta receta se borró.»), `P ve la pregunta "…"`, `P no ve ninguna pregunta ni aviso`, `P ve un aviso de que la acción falló`, `P ve la receta "R"`, `P ve los botones "Editar" y "Borrar"`, `P ve "T" en el campo C`, `P ve un error en el campo C`, `las recetas de "G" son: …`, `la receta "R" sigue como estaba`, `P ve la pestaña Recetas`, `P ve la pantalla del grupo "G"` y `el grupo "G" ya no existe`.

**Notes**:
- No escribir patrones `P <algo>` sueltos: `^(\S+) (<columna>|sale del grupo|se pasa a "…")$` ya existe y los capturaría; `P <se_va>` en `calendario-del-grupo 5` y `6` lo usa a propósito.
- `P busca "T" en el almuerzo` no tiene que caer en `^(\S+) busca "(.*)"$`, ni `P escribe "T" en Personas …` en `… en el campo (.+)`. `P ve el mes "T"` no es `P ve el mensaje "…"`.
- El runtime solo reemplaza una captura que sea entera un `<columna>`: `"Crear «<texto>»"`, `en <comida>` y `toca "<ida>" <veces> veces` necesitan patrones que acepten la columna en esa captura.
- Al conectarlos, sacar de `docs/pipeline/pendientes.txt` los seis nuevos y `recetas-del-grupo`, `entrar`, `invitacion` y `lista-de-recetas`.
- Mutaciones equivalentes para `acceptance/equivalence.ts`: las celdas que entran en el estado inicial y en el resultado a la vez (`dia 2` `<comidas>`, la fecha en `dia 6`, `agregar-a-una-comida 1`, `personas 1`) se matan solo si cruzan una regla (otro mes, otra fecha que no existe); en `personas 3`, las que siguen siendo inválidas; en `crear-desde-el-buscador 8`, las que siguen siendo inválidas en el mismo campo; en `mes 2`, `<veces>` cambia también la vuelta.

## ui
**Allowed edits**: `src/ui/`, `src/App.svelte`, `src/app.css`, `src/adapters/`, `supabase/migrations/`, `supabase/tests/`, `tests/hardening/estado.test.ts`, `tests/hardening/recetas.test.ts`

**Visible behavior**: las pantallas «Pestaña Calendario» y «Detalle del día» de `docs/spec.md`, los cambios a «Receta» y «Agregar o editar receta» cuando se abren desde un día, la barra de navegación con Calendario y Recetas, y los recorridos de `qa/calendario.md`. Respeta el tema y la navegación de D39 y `AGENTS.md` (`<header class="encabezado">`, `<nav class="barra" aria-label="Pestañas">`). Las decisiones y los textos salen de `core`.

**Rules**:
- Navegación (S1): con grupo, al abrir la app, al volver a entrar o al abrir el link del propio grupo, la pestaña Calendario en el mes actual; después de crear un grupo o unirse, la pantalla del grupo. `tests/hardening/estado.test.ts` espera hoy la pestaña Recetas al iniciar con grupo: se actualiza a S1.
- «Hoy» es la fecha del dispositivo, leída en un adaptador del navegador para que el reloj simulado de QA la cambie. El mes que se mira se recuerda mientras la app sigue abierta, también al pasar por Recetas o por la pantalla del grupo; al abrir de nuevo, el mes actual (S13).
- Grilla desde 768 px de ancho y lista por debajo (S17 a S19, D39). En la lista, en el mes actual, hoy queda a la vista al abrir, con los días anteriores arriba.
- La base garantiza las reglas; la pantalla sola no alcanza:
  - Las comidas de cada día cuelgan del grupo con borrado en cascada (S11); las recetas de cada comida, de la comida y de la receta, también en cascada, para que borrar una receta la quite de todos sus días (S3, S10). Con Row Level Security, solo los miembros del grupo leen y cambian su calendario (S4).
  - Una receta no puede estar dos veces en la misma comida: si dos miembros la agregan a la vez queda una sola, sin error (S26). Agregar una receta que ya no existe falla (S26). El orden de las recetas de una comida es el de llegada (S6).
  - Personas es vacío o un entero de 1 a 50, también como restricción de la base (S31). Queda el último que se guardó (S34).
  - Crear desde el buscador es una sola operación: crea la receta y la agrega al final de esa comida, o no hace nada (S30). Si el nombre se repite, el error de nombre único de §7.
- Pruebas pgTAP en `supabase/tests/` para cada garantía: que alguien de otro grupo, alguien sin grupo y alguien sin sesión no lean ni cambien días; borrar una receta la quita de todos sus días; borrar el grupo borra sus días; la misma receta dos veces en una comida queda una; límites de Personas; crear y agregar a medias no deja nada.
- Sincronización (S35 a S37): el mes, el detalle del día abierto y Personas se actualizan sin recargar con los cambios de los días y de las recetas. Si la receta abierta desde un día se borra, se vuelve a ese detalle con «Esta receta se borró.» y el formulario se descarta. Al recuperar la conexión o volver a la app se lee todo de nuevo.
- Receta abierta desde un día (S21): volver, borrar y el formulario de «Crear» vuelven al detalle de ese día; `tests/hardening/recetas.test.ts` se ajusta solo donde la vuelta deja de ser siempre la lista.
- Si una acción falla, la pantalla muestra el aviso de `core` y no muestra el cambio antes de que la base lo confirme (S9).
- Personas se guarda al dejar el campo, sin botón (S32). El buscador filtra con cada letra (S23). El mes no muestra Personas (S19).

## Log

- L1 (2026-12-18): «calendario»
- L2 (2026-12-18): «si», a «¿Aprobás los escenarios y la prueba a mano para que arranque a programar?». Aprueba los 45 escenarios, los cambios a los existentes y `qa/calendario.md` (14 flujos), con las tres lecturas del gherkin-writer tal como están.
