# recetas

## Specs

- **S1** (§7 Recetas): «Todos los miembros ven, agregan, editan y borran las recetas por igual. Quien no es del grupo no las ve. No se muestra quién cargó una receta ni cuándo se cambió.»
- **S2** (§7 Recetas): «Quien tiene grupo, al abrir la app, ve la pestaña Recetas. La pantalla del grupo se abre desde el encabezado. Después de crear un grupo o unirse se sigue viendo la pantalla del grupo (sección 2). La barra de abajo muestra solo las pestañas que ya existen.»
- **S3** (§7 Recetas): «Los textos (nombre de la receta, nombre del ingrediente, unidad, nota) se guardan sin los espacios del principio y del final.»
- **S4** (§7 Recetas): «Pasarse de un largo, dejar vacío un nombre obligatorio, una cantidad que es cero, negativa o no es un número, unas porciones que no son un número entero de 1 a 50, o unos carbohidratos por porción que no son un número entero de cero o más, es un error al guardar y no cambia nada.»
- **S5** (§7 Recetas): «La unidad es independiente de la cantidad: un ingrediente puede tener cantidad sin unidad, las dos, ninguna o solo unidad.»
- **S6** (§7 Recetas): «Una fila de ingrediente completamente vacía se ignora al guardar. Una con cantidad o unidad pero sin nombre es un error. Un mismo ingrediente puede aparecer dos veces en una receta.»
- **S7** (§7 Recetas): «Los ingredientes se muestran en el orden en que se cargaron. Al editar se pueden agregar, cambiar y quitar, pero no reordenar.»
- **S8** (§7 Recetas): «No puede haber dos recetas con el mismo nombre en un grupo. Se comparan sin distinguir mayúsculas, acentos ni espacios de los bordes. Si ya existe, al guardar sale «Ya hay una receta «X».», donde X es el nombre de la receta que ya existe, tal como está guardado.»
- **S9** (§7 Recetas): «El control se hace al guardar, contra las demás recetas del grupo. Una receta no choca consigo misma: al editar, cambiar solo mayúsculas, acentos o espacios de los bordes de su propio nombre se acepta.»
- **S10** (§7 Recetas): «Si dos personas guardan a la vez recetas con el mismo nombre, la primera se guarda y la segunda recibe ese error sin que cambie nada.»
- **S11** (§7 Recetas): «Esta regla vale para toda forma de cargar recetas, también el script de Claude y la importación de `seed/`, que son otras features.»
- **S12** (§7 Recetas): «La lista muestra solo el nombre de cada receta, en orden alfabético sin distinguir mayúsculas ni acentos. Tocar una receta la abre con todos sus datos y los botones «Editar» y «Borrar».»
- **S13** (§7 Recetas): «El buscador filtra mientras se escribe, sin distinguir mayúsculas ni acentos, y encuentra el texto en cualquier parte, no solo al principio. Con el buscador vacío se ven todas.»
- **S14** (§7 Recetas): «Busca en el nombre de la receta, en los nombres de sus ingredientes y en la nota; no busca en cantidades, unidades, porciones ni carbohidratos por porción. Los resultados siguen el orden de la lista y muestran solo el nombre, aunque el texto esté en un ingrediente o en la nota.»
- **S15** (§7 Recetas): «Sin recetas, la lista muestra «Todavía no hay recetas.» junto al botón «+». Si la búsqueda no encuentra nada, muestra «No hay recetas con «texto».», donde texto es lo escrito en el buscador.»
- **S16** (§7 Recetas): «Al escribir el nombre de un ingrediente o una unidad, la app sugiere los que ya se usan en las recetas del grupo, pero se puede escribir cualquier cosa.»
- **S17** (§7 Recetas): «Las sugerencias salen de los nombres de ingredientes y de las unidades que hay en ese momento en las recetas del grupo. Cada una aparece una vez, sin distinguir mayúsculas ni acentos, y se muestra tal como está guardada en alguna receta. Encuentran el texto en cualquier parte, como el buscador. Elegir una sugerencia completa el campo con ese texto. Lo que solo estaba en recetas borradas deja de sugerirse.»
- **S18** (§7 Recetas): ««Guardar» guarda y vuelve a la receta. «Cancelar» vuelve sin guardar y, si se cambió algo, pide confirmación: «¿Descartar los cambios?».»
- **S19** (§7 Recetas): ««Borrar» pide confirmación: «¿Borrar «X»? También se quita de los días del calendario donde está. No se puede deshacer.» Si confirma, la receta desaparece del grupo y se quita de todos los días del calendario donde estaba, pasados y futuros. Mientras no exista el calendario no hay días que quitar.»
- **S20** (§7 Recetas): «Si falla agregar, editar o borrar, se avisa y no cambia nada.»
- **S21** (§7 Recetas): «Los cambios de recetas de otro miembro aparecen sin recargar en la lista y en la receta abierta. Una receta abierta sin editar se actualiza entera.»
- **S22** (§7 Recetas): «Si otro miembro borra una receta mientras alguien la ve o la edita, se vuelve a la lista con el aviso «Esta receta se borró.» y lo que se estaba editando no se guarda.»
- **S23** (Pantallas): «| Pantalla del grupo | Miembros del grupo | Nombre del grupo, lista de miembros con nombre y foto o inicial, link de invitación para copiar, «Nuevo link», «Salir del grupo», «Cerrar sesión», y «Sacar» junto a cada otro miembro solo para quien tiene el permiso; se abre desde el encabezado |»
- **S24** (Pantallas): «| Pestaña Recetas | Miembros del grupo | Buscador y lista de nombres de recetas, botón «+»; «Todavía no hay recetas.» si no hay; «No hay recetas con «texto».» si la búsqueda no encuentra nada |»
- **S25** (Pantallas): «| Receta | Miembros del grupo | Nombre, ingredientes en orden de carga (cantidad con coma, unidad), «Rinde N porciones» si tiene porciones, carbohidratos por porción y nota si tienen; botones «Editar» y «Borrar»; aviso «Esta receta se borró.» al volver a la lista si la borró otro miembro |»
- **S26** (Pantallas): «| Agregar o editar receta | Miembros del grupo | Campos de la receta y filas de ingredientes con sugerencias, «Guardar», «Cancelar»; errores de las reglas de la sección 7, «¿Descartar los cambios?» y «Otro miembro cambió esta receta.» arriba del formulario cuando otro miembro guarda la misma receta y algo de lo que se ve cambia |»
- **S27** (Sincronización): «Las recetas se actualizan sin recargar cuando otro miembro las agrega, edita o borra, en la lista, en la receta abierta y en el formulario de edición abierto (sección 7).»
- **S28** (§7 Recetas (tabla de datos)): «| Nombre de la receta | Sí | Hasta 80 caracteres, sin contar espacios al principio y al final |»
- **S29** (§7 Recetas (tabla de datos)): «| Ingredientes | No | Cero o más; una receta sin ingredientes se acepta |»
- **S30** (§7 Recetas (tabla de datos)): «| Carbohidratos por porción (g) | No | Número entero de gramos, cero o más; son los de lo que come una persona en una comida |»
- **S31** (§7 Recetas (tabla de datos)): «| Nota | No | Hasta 1000 caracteres |»
- **S32** (§7 Recetas (tabla de datos)): «| Nombre | Sí | Hasta 60 caracteres, sin contar espacios al principio y al final |»
- **S33** (§7 Recetas (tabla de datos)): «| Cantidad | No | Número mayor que cero, con decimales si hace falta; se acepta coma o punto y se muestra con coma |»
- **S34** (§7 Recetas (tabla de datos)): «| Unidad | No | Hasta 20 caracteres |»
- **S35** (§7 Recetas (tabla de datos)): «| Porciones | No | Número entero de 1 a 50; puede quedar vacío. Cuántas porciones rinde la receta con los ingredientes tal como están cargados |»
- **S36** (§7 Recetas): «Porciones es un dato opcional: vacío se acepta; «0», «1,5» o «60» no. La receta muestra «Rinde N porciones» solo si Porciones está cargado (con 1 porción, «Rinde 1 porción», en singular); si está vacío no se muestra nada. La app solo guarda y muestra Porciones: no lo usa para calcular nada. La importación de `seed/` (otra feature) deja Porciones vacío.»
- **S37** (§7 Recetas): «Los carbohidratos por porción son solo un dato: la app no pone límites ni avisos sobre ellos.»
- **S38** (§7 Recetas (formulario abierto)): «Si otro miembro guarda la misma receta mientras alguien tiene abierto el formulario para editarla, el formulario se actualiza sin perder lo que esa persona escribió. Un campo está tocado si quien edita lo dejó con un valor distinto del que tenía la receta cuando abrió el formulario (o la última vez que el formulario se actualizó). Lo que tocó quien edita se queda; lo que cambió solo el otro miembro se actualiza. Si los dos cambiaron el mismo campo, queda lo de quien edita.»
- **S39** (§7 Recetas (formulario abierto)): «Los campos son: nombre, porciones, carbohidratos por porción y nota. Los ingredientes no son un solo campo: cada fila (nombre, cantidad y unidad juntos) se trata como una unidad, así:»
- **S40** (§7 Recetas (formulario abierto, ingredientes)): «| El otro la cambió y quien edita no la tocó | La fila del otro |»
- **S41** (§7 Recetas (formulario abierto, ingredientes)): «| Los dos la cambiaron | La fila de quien edita |»
- **S42** (§7 Recetas (formulario abierto, ingredientes)): «| El otro agregó una fila | La fila aparece después de las filas que ya tenía la receta y antes de las que agregó quien edita |»
- **S43** (§7 Recetas (formulario abierto, ingredientes)): «| El otro la borró y quien edita no la tocó | La fila desaparece |»
- **S44** (§7 Recetas (formulario abierto, ingredientes)): «| El otro la borró y quien edita la cambió | La fila de quien edita |»
- **S45** (§7 Recetas (formulario abierto, ingredientes)): «| Quien edita la borró y el otro la cambió | Sigue borrada |»
- **S46** (§7 Recetas (formulario abierto)): «Al guardar queda lo que muestra el formulario, no lo último que guardó cada uno por separado.»
- **S47** (§7 Recetas (formulario abierto)): «Si con esa actualización cambia algo de lo que se ve en el formulario, arriba del formulario sale el aviso «Otro miembro cambió esta receta.». Si lo que guardó el otro no cambia nada de lo que se ve (por ejemplo, solo cambió campos que quien edita también tocó), no sale ningún aviso.»
- **S48** (§7 Recetas (formulario abierto)): «Si los dos agregan filas a la vez, las del otro miembro quedan después de las filas que ya tenía la receta, y las nuevas de quien edita al final. Ejemplo: la receta tenía «Cebolla» y «Ajo»; quien edita agrega «Sal» y el otro guarda «Limón»: el formulario queda Cebolla, Ajo, Limón, Sal.»
- **S49** (§7 Recetas (formulario abierto)): «Si el formulario se actualizó con lo que guardó otro miembro, «Cancelar» pide «¿Descartar los cambios?» solo si quien edita cambió algo; lo que trajo la actualización no cuenta como cambio de quien edita.»

## Decisions

- D1 (2026-12-16, usuario): «lo q necesito poder hacer es cargar recetas con sus ingredientes o q lo hagas vos y organizarlo en una vista mensual» y «borra esas reglas, no es posible hacer una app simple complicandola de entrada». La app no tiene reglas ni avisos sobre las comidas: los carbohidratos son un dato informativo, sin límites ni controles.
- D2 (2026-12-18, usuario): «dale, arrancá con recetas». Es la feature 2 de 5. Cubre la pestaña Recetas: lista con buscador, agregar, ver, editar y borrar. El calendario, las compras, la carga por script de Claude, la importación de `seed/` y el modo sin conexión son otras features.
- D3 (2026-12-18, analyst): las recetas pertenecen al grupo. Todos los miembros las ven, las agregan, las editan y las borran por igual; quien no es del grupo no las ve. Porque S6 y S12 dicen que los datos son del grupo y que la única diferencia entre miembros es el permiso de sacar.
- D4 (2026-12-18, analyst): una receta tiene nombre (obligatorio), ingredientes (cero o más), carbohidratos en gramos (opcional) y nota (opcional). Cada ingrediente tiene nombre (obligatorio), cantidad (opcional) y unidad (opcional). Una receta sin ingredientes se acepta. Porque es el alcance del diseño y `seed/` tiene seis recetas sin ingredientes.
- D5 (2026-12-18, analyst): los textos (nombre de la receta, nombre del ingrediente, unidad, nota) se guardan sin los espacios del principio y del final. El nombre de la receta y el del ingrediente son obligatorios sin contar esos espacios. Porque es la misma regla que el nombre del grupo (S8).
- D6 (2026-12-18, analyst): límites de largo: nombre de la receta hasta 80 caracteres, nombre del ingrediente hasta 60, unidad hasta 20, nota hasta 1000. Pasarse es un error al guardar, como en el nombre del grupo. Porque hace falta un tope y estos cubren con margen lo que hay en `seed/` (nombre más largo 65, nota más larga 110).
- D7 (2026-12-18, analyst): la cantidad es un número mayor que cero, con decimales si hace falta; se acepta coma o punto y se muestra con coma. Cero, negativos o texto que no es un número son un error al guardar. Porque `seed/` tiene cantidades con decimales y en castellano rioplatense el decimal se escribe con coma.
- D8 (2026-12-18, analyst): la unidad es independiente de la cantidad: un ingrediente puede tener cantidad sin unidad («Lechuga 1»), las dos, ninguna o solo unidad. Porque `seed/` tiene cantidades sin unidad y no pedir más reglas mantiene la carga simple; cómo se suman en compras lo decide la feature compras.
- D9 (2026-12-18, analyst): los carbohidratos son un número entero de gramos, cero o más. Porque la columna es entera (`hc_g`) y sin reglas sobre comidas no hace falta más precisión.
- D10 (2026-12-18, analyst): una fila de ingrediente completamente vacía se ignora al guardar; una con cantidad o unidad pero sin nombre es un error. Un mismo ingrediente puede aparecer dos veces en una receta. Porque una fila vacía es un descuido, no un dato, y prohibir repetidos sería una regla más sin necesidad.
- D11 (2026-12-18, analyst): los ingredientes se muestran en el orden en que se cargaron. Al editar se pueden agregar, cambiar y quitar, pero no reordenar. Porque reordenar no se pidió y se puede agregar después sin romper nada.
- D12 (2026-12-18, analyst): la lista muestra solo el nombre de cada receta, en orden alfabético sin distinguir mayúsculas ni acentos. Tocar una receta la abre con todos sus datos y los botones «Editar» y «Borrar». Porque en el celular la lista tiene que ser corta y la receta se consulta mientras se cocina o se compra.
- D13 (2026-12-18, analyst, ajustada por D22): el buscador filtra mientras se escribe, sin distinguir mayúsculas ni acentos, y encuentra el texto en cualquier parte, no solo al principio. Con el buscador vacío se ven todas. Busca en el nombre de la receta, en los nombres de sus ingredientes y en la nota (D22), no en cantidades, unidades ni carbohidratos. Los resultados siguen el orden de la lista (D12) y muestran solo el nombre, aunque el texto esté en un ingrediente o en la nota. Porque es lo esperable de un buscador y escribir «limon» tiene que encontrar «Limón».
- D14 (2026-12-18, analyst): sin recetas, la lista muestra «Todavía no hay recetas.» junto al botón «+». Si la búsqueda no encuentra nada, muestra «No hay recetas con «texto».». Porque una lista vacía sin explicación parece un error.
- D15 (2026-12-18, analyst): al agregar o editar, «Guardar» guarda y vuelve a la receta; «Cancelar» vuelve sin guardar y, si se cambió algo, pide confirmación: «¿Descartar los cambios?». Porque perder lo escrito por un toque sin querer molesta.
- D16 (2026-12-18, analyst): «Borrar» pide confirmación: «¿Borrar «X»? También se quita de los días del calendario donde está. No se puede deshacer.». Si confirma, la receta desaparece del grupo y se quita de todos los días del calendario donde estaba, pasados y futuros. Porque el diseño lo fija así; mientras no exista el calendario no hay días que quitar, y quitarla de los días lo verifica la feature calendario.
- D17 (2026-12-18, analyst): si falla agregar, editar o borrar, se avisa y no cambia nada. Porque es S4.
- D18 (2026-12-18, analyst): los cambios de recetas de otro miembro aparecen sin recargar en la lista y en la receta abierta. Si dos personas editan la misma receta, queda lo último que se guardó. Si otro miembro borra una receta mientras alguien la ve o la edita, se vuelve a la lista con el aviso «Esta receta se borró.» y lo que se estaba editando no se guarda. Porque el diseño pide ver los cambios del otro sin recargar y nadie tiene que guardar algo que ya no existe.
- D19 (2026-12-18, analyst): quien tiene grupo, al abrir la app, ve la pestaña Recetas. La pantalla del grupo se abre desde el encabezado. Después de crear un grupo o unirse se sigue viendo la pantalla del grupo (S11). La barra de abajo muestra solo las pestañas que ya existen. Porque el diseño pone la pantalla del grupo en el encabezado y Recetas es la primera pestaña que llega.
- D20 (2026-12-18, analyst): no se muestra quién cargó ni cuándo se cambió una receta. Porque nadie lo pidió y dentro del grupo no hay permisos distintos.
- D21 (2026-12-18, usuario), a P1 «¿Puede haber dos recetas con el mismo nombre en un grupo?»: «No (Recomendada)». Se comparan sin mayúsculas, acentos ni espacios de los bordes; si ya existe, al guardar sale «Ya hay una receta «X».».
- D22 (2026-12-18, usuario), a P2 «¿En qué busca el buscador de la pestaña Recetas?»: «Nombre, ingredientes y nota».
- D23 (2026-12-18, usuario), a P3 «Al escribir un ingrediente o una unidad, ¿la app sugiere los que ya se usan en otras recetas del grupo?»: «Sí, sugiere (Recomendada)». Se sugieren mientras se escribe, pero se puede escribir cualquier cosa.
- D24 (2026-12-18, analyst): el nombre único (D21) se controla al guardar, contra las demás recetas del grupo. Editar una receta y cambiar solo mayúsculas, acentos o espacios de los bordes de su propio nombre se acepta. En el error «Ya hay una receta «X».», X es el nombre de la receta que ya existe, tal como está guardado. Si dos personas guardan a la vez recetas con el mismo nombre, la primera se guarda y la segunda recibe ese error sin que cambie nada. Porque una receta no choca consigo misma y el control al guardar es el único que ve lo que cargó otro miembro.
- D25 (2026-12-18, analyst): el nombre único vale para toda forma de cargar recetas, también para el script de Claude y la importación de `seed/`, que son otras features. Porque la regla es del grupo, no de la pantalla, y `seed/` no tiene nombres repetidos.
- D26 (2026-12-18, analyst): las sugerencias (D23) salen de los nombres de ingredientes y de las unidades que hay en ese momento en las recetas del grupo. Cada una aparece una vez, sin distinguir mayúsculas ni acentos, y se muestra tal como está guardada en alguna receta. Encuentran el texto en cualquier parte, como el buscador (D13). Elegir una sugerencia completa el campo con ese texto. Lo que solo estaba en recetas borradas deja de sugerirse. Porque así se repite la forma ya usada, que es lo que permite sumar en compras, y no hace falta una lista aparte que mantener.
- D27 (2026-12-18, usuario), en la ronda de preguntas sobre los escenarios, a «Carbohidratos: ¿de la receta entera o por porción?»: «A» (por porción). El campo se llama «Carbohidratos por porción (g)». Reemplaza lo que D4 y D9 dicen de «carbohidratos en gramos». En `seed/` ya están por porción (ingredientes para dos).
- D28 (2026-12-18, usuario), a «¿Las recetas llevan cantidad de porciones?»: «con porciones»; a «¿obligatorio, con 2 por defecto?»: «b» (opcional, puede quedar vacío); a «¿es un número entero de 1 a 50, y solo se muestra «Rinde N porciones» si está cargado?»: «sí»; a «Porciones, en esta feature: ¿solo se carga y se muestra?»: «si». Vacío se acepta; «0», «1,5» o «60» no. El buscador no busca en porciones (como en cantidades). Cómo usan las porciones el calendario o las compras se decide en esas features.
- D29 (2026-12-18, usuario), a «¿Las 44 recetas viejas se importan con 2 porciones?»: «no le cargues porciones si no sabes». La importación de `seed/` (otra feature) deja porciones vacío.
- D30 (2026-12-18, usuario), a «Si Agus cambia la receta mientras vos la estás editando, ¿qué pasa con lo que escribiste?»: «B» (el formulario se actualiza con lo guardado); a «¿qué pasa con los campos que vos tocaste y Agus no?»: «B» (solo se actualizan los campos que cambió el otro); a «Si los dos cambiaron el mismo campo, ¿gana lo que guardó Agus?»: «b» (gana lo tuyo). Regla: en el formulario abierto, lo que tocó quien edita se queda y lo que cambió solo el otro miembro se actualiza. Campos: nombre, porciones, carbohidratos, nota; los ingredientes van fila por fila (D31). Al guardar queda lo del formulario. Reemplaza, para el formulario abierto, el «queda lo último que se guardó» de D18 en lo que se pise; la receta abierta sin editar se sigue actualizando entera.
- D31 (2026-12-18, usuario), a «Q10 ¿los ingredientes cuentan como un solo campo?»: «no»; a «Q12 Ingredientes fila por fila: ¿cada fila (nombre, cantidad y unidad) se trata como una unidad, con la misma regla?»: «sí». Fila cambiada por el otro y no tocada: se actualiza. Los dos cambiaron la fila: queda la de quien edita. Fila agregada por el otro: aparece en el lugar donde la puso. Fila borrada por el otro y no tocada: desaparece. Fila borrada por el otro y cambiada por quien edita: queda. Fila borrada por quien edita y cambiada por el otro: sigue borrada.
- D32 (2026-12-18, usuario), a «Q6 ¿te avisa?»: «A»; a «Q13 ¿el aviso aparece solo si algo cambió en tu formulario?»: «sí». El aviso es «Otro miembro cambió esta receta.», arriba del formulario, solo cuando algo de lo que se ve cambió.
- D33 (2026-12-18, usuario), a «Q4 Borrar una receta, ¿la quita también de los días que ya pasaron?»: «A» (sí, de todos los días). Confirma D16.
- D34 (2026-12-18, usuario), a «Q5 Palabras de la app»: «si». Glosario en `GLOSSARY.md`: Grupo, Receta, Ingrediente, Porciones, Carbohidratos por porción, Comida; «plato» y «menú» no se usan para cosas de la app.
- D35 (2026-12-18, usuario), a «Q16 Con 1 porción, ¿dice «Rinde 1 porción», en singular?»: «si a todo». Con 1 se muestra «Rinde 1 porción».
- D36 (2026-12-18, usuario), a «Q17 Si vos y Agus agregan una fila de ingrediente a la vez, ¿cómo quedan ordenadas?» (propuesta: la del otro miembro después de las filas que ya tenía la receta, y las nuevas de quien edita al final): «si a todo». Ejemplo: la receta tenía «Cebolla» y «Ajo»; quien edita agrega «Sal» y el otro guarda «Limón»: el formulario queda Cebolla, Ajo, Limón, Sal.
- D37 (2026-12-18, usuario), a «Q18 «Cancelar» después de que se actualizó tu formulario, ¿pide «¿Descartar los cambios?» solo si cambiaste algo vos?»: «si a todo». Lo que trajo la actualización no cuenta como cambio de quien edita.

## Artifacts

- Gherkin: `features/receta-nueva.feature` (S3, S4, S5, S6, S7, S18, S25, S26, S28, S29, S30, S31, S32, S33, S34, S35, S36, S37), `features/nombre-unico.feature` (S8, S9, S10, S11), `features/lista-de-recetas.feature` (S12, S13, S14, S15, S24, S25), `features/sugerencias.feature` (S16, S17, S26), `features/editar-receta.feature` (S3, S4, S6, S7, S18, S25, S30, S33, S35, S36), `features/borrar-receta.feature` (S19), `features/recetas-del-grupo.feature` (S1, S2, S20, S21, S22, S23, S25, S27), `features/formulario-abierto.feature` (S18, S26, S27, S38, S39, S40, S41, S42, S43, S44, S45, S46, S47, S48, S49), `features/entrar.feature` (S2), `features/invitacion.feature` (S2)
- QA: `qa/recetas.md` (un procedimiento para los ocho features nuevos; el flujo 12 es el formulario abierto). `qa/entrar-y-grupos.md` suma una línea en «Preparación» por S2 y el flujo 4, paso 3, dice «Sigue en «Casa»».

Cambios en features de la feature anterior, por S2 (con grupo, al abrir la app se ve la pestaña Recetas):

- `entrar 3` y `entrar 4`: después de volver a abrir o de volver a entrar se ve la pestaña Recetas, no la pantalla del grupo.
- `invitacion 2`: abrir el link del propio grupo «entra normalmente», o sea a la pestaña Recetas.
- `invitacion 6` y `invitacion 8`: en vez de la pantalla, se comprueba que la persona `queda en` su grupo (la columna `actual` ahora lleva las comillas, como en `invitacion 4`). El spec no fija qué pantalla se ve después de cancelar o de un cambio que falla.
- `entrar` e `invitacion` vuelven a `docs/pipeline/pendientes.txt` hasta que `acceptance` conecte el paso nuevo `P ve la pestaña Recetas`. Los scripts de `e2e/` de entrar-y-grupos que recargan o vuelven a entrar y miran la pantalla del grupo tienen que abrirla desde el encabezado: lo ajusta `qa`.

Solo en QA, porque en Gherkin no aporta:

- S1: que no se muestre quién cargó una receta ni cuándo se cambió (flujo 2, paso 7).
- S13: que filtre mientras se escribe, letra por letra (flujo 5, paso 4). Qué encuentra sí está en Gherkin.
- S21 y S27: que el cambio llegue solo, sin recargar, a la lista, a la receta abierta (flujo 9) y al formulario abierto (flujo 12). Qué ve cada persona después del cambio sí está en Gherkin.
- S26 y S47: que el aviso «Otro miembro cambió esta receta.» salga arriba del formulario (flujo 12). Que salga o no, y con qué texto, sí está en Gherkin.
- S20: la falla real, sin conexión (flujo 11).

Sin verificar en esta feature:

- S19: quitar la receta de los días del calendario. Todavía no hay calendario; lo verifica la feature calendario.
- S11: el nombre único en el script de Claude y en la importación de `seed/`. Acá lo garantiza la base (ver `ui`) y lo prueban sus pgTAP; cada una de esas features lo verifica en su forma de cargar.
- S36: que la importación de `seed/` deje Porciones vacío. Lo verifica la feature de la importación.

Cómo se leyó el spec donde no era literal:

- Después de borrar una receta propia se vuelve a la pestaña Recetas (`borrar-receta 1`): la receta ya no existe, como en S22. «Cancelar» desde «+» vuelve a la pestaña Recetas; desde «Editar», a la receta.
- El spec no fija el orden de las sugerencias ni cuál de dos formas guardadas («Limón» y «limon») se muestra: los escenarios aceptan cualquier orden y cualquiera de las dos.
- Las sugerencias del nombre del ingrediente salen de los nombres de ingredientes, y las de la unidad, de las unidades. Un texto que solo es unidad no se sugiere como nombre, ni al revés.
- «Si se cambió algo» (S18) se decide comparando el formulario con lo que tenía al abrirse. No se prueba cambiar algo y dejarlo como estaba.
- Una nota de solo espacios se guarda vacía, así que la receta queda sin nota (`editar-receta 3`). Las porciones y los carbohidratos por porción vacíos no se muestran.
- Con 1 porción la receta dice «Rinde 1 porción» (`receta-nueva 12`); «Rinde N porciones» se prueba con 2 o más.
- «No lo usa para calcular nada» (S36) se prueba con que cambiar las porciones no cambia las cantidades ni los carbohidratos por porción (`editar-receta 8`). «Sin límites ni avisos» (S37) se prueba con 450 y 3000, que se guardan sin aviso (`receta-nueva 13`).
- El buscador tampoco encuentra el texto «Rinde N porciones» (`lista-de-recetas 5`, fila «porciones»).
- Los largos de la unidad y de la nota no se prueban con espacios en los bordes: el spec dice «sin contar espacios» solo para los nombres.
- S10 en memoria: las dos personas abren el formulario, la primera guarda y después la segunda. La carrera real la resuelve la base.
- `recetas-del-grupo 6` ya no existe: probaba «queda lo último que se guardó», que S38 a S46 reemplazan. Su índice no se reusa. «Una receta abierta sin editar se actualiza entera» (S21) se prueba cambiando todos los datos a la vez (`recetas-del-grupo 5`).
- Formulario abierto: Ana edita y Beto es el otro miembro. Una fila es la misma aunque el otro le cambie el nombre, la cantidad o la unidad: no se reconoce por el nombre (puede haber dos «Cebolla»). Una fila nueva que cargó quien edita se queda (`formulario-abierto 11`), como todo lo que tocó.
- «La última vez que el formulario se actualizó» (S38): en `formulario-abierto 4` la primera actualización cambia algo que se ve (las porciones), para que no haya duda de que el formulario se actualizó.
- «Ningún aviso» (S47) quiere decir que no sale «Otro miembro cambió esta receta.».
- S48 se prueba con la receta del Background (Zapallo, Cebolla, Sal) en vez de «Cebolla» y «Ajo»: Ana agrega «Sal» y Beto «Limón», y el formulario queda Zapallo, Cebolla, Sal, Limón, Sal (`formulario-abierto 12`). La segunda fila de `Examples` invierte el orden alfabético para que no se confunda con ordenar por nombre. El ejemplo literal está en QA, flujo 12, paso 15.
- S49: «Cancelar» después de una actualización se prueba sin cambios de quien edita (`formulario-abierto 13`, no pregunta y la receta muestra lo que guardó el otro) y con un campo cambiado por quien edita que el otro no tocó (`formulario-abierto 14`, pregunta y, si se contesta que no, el formulario sigue con lo escrito). No se prueba que quien edita escriba justo el valor que después trae la actualización.
- El spec no fija los textos de los errores de cada campo: los escribe `core`, en castellano rioplatense. Los textos literales son los de S8, S15, S18, S19, S22, S25 («Rinde N porciones») y S47.

### Traceability (@s ↔ test)

- S1: recetas-del-grupo «recetas-del-grupo 2, recetas-del-grupo 3»; QA flujos 2 y 10
- S2: recetas-del-grupo «recetas-del-grupo 1»; entrar «entrar 3, entrar 4»; invitacion «invitacion 2»; QA flujo 1
- S3: receta-nueva «receta-nueva 3, receta-nueva 5»; editar-receta «editar-receta 3»
- S4: receta-nueva «receta-nueva 6, receta-nueva 7»; editar-receta «editar-receta 4»
- S5: receta-nueva «receta-nueva 1»
- S6: receta-nueva «receta-nueva 1, receta-nueva 8, receta-nueva 9»; editar-receta «editar-receta 1»
- S7: receta-nueva «receta-nueva 1»; editar-receta «editar-receta 1, editar-receta 2»
- S8: nombre-unico «nombre-unico 1, nombre-unico 2, nombre-unico 4»
- S9: nombre-unico «nombre-unico 3, nombre-unico 4»
- S10: nombre-unico «nombre-unico 5»
- S11: nombre-unico «nombre-unico 1»; pgTAP de `ui`
- S12: lista-de-recetas «lista-de-recetas 2, lista-de-recetas 3»
- S13: lista-de-recetas «lista-de-recetas 4»; QA flujo 5
- S14: lista-de-recetas «lista-de-recetas 4, lista-de-recetas 5»
- S15: lista-de-recetas «lista-de-recetas 1, lista-de-recetas 5»
- S16: sugerencias «sugerencias 1, sugerencias 4»
- S17: sugerencias «sugerencias 1, sugerencias 2, sugerencias 3, sugerencias 5, sugerencias 6»
- S18: receta-nueva «receta-nueva 1, receta-nueva 10»; editar-receta «editar-receta 5, editar-receta 6, editar-receta 7»; formulario-abierto «formulario-abierto 14»
- S19: borrar-receta «borrar-receta 1, borrar-receta 2»
- S20: recetas-del-grupo «recetas-del-grupo 8»; QA flujo 11
- S21: recetas-del-grupo «recetas-del-grupo 4, recetas-del-grupo 5»; QA flujo 9
- S22: recetas-del-grupo «recetas-del-grupo 7»
- S23: recetas-del-grupo «recetas-del-grupo 1»
- S24: lista-de-recetas «lista-de-recetas 1, lista-de-recetas 2, lista-de-recetas 5»
- S25: lista-de-recetas «lista-de-recetas 3»; receta-nueva «receta-nueva 1, receta-nueva 2, receta-nueva 4, receta-nueva 11»; editar-receta «editar-receta 3»; recetas-del-grupo «recetas-del-grupo 5, recetas-del-grupo 7»
- S26: receta-nueva «receta-nueva 6, receta-nueva 10»; sugerencias «sugerencias 1, sugerencias 3»; formulario-abierto «formulario-abierto 1, formulario-abierto 2, formulario-abierto 5»; QA flujo 12
- S27: recetas-del-grupo «recetas-del-grupo 4, recetas-del-grupo 5»; formulario-abierto «formulario-abierto 1, formulario-abierto 2»; QA flujos 9 y 12
- S28: receta-nueva «receta-nueva 5, receta-nueva 6»
- S29: receta-nueva «receta-nueva 2»
- S30: receta-nueva «receta-nueva 1, receta-nueva 6, receta-nueva 13»; editar-receta «editar-receta 3, editar-receta 4»
- S31: receta-nueva «receta-nueva 5, receta-nueva 7»
- S32: receta-nueva «receta-nueva 5, receta-nueva 6, receta-nueva 9»
- S33: receta-nueva «receta-nueva 4, receta-nueva 6»; editar-receta «editar-receta 2»
- S34: receta-nueva «receta-nueva 5, receta-nueva 6»
- S35: receta-nueva «receta-nueva 6, receta-nueva 11, receta-nueva 12»; editar-receta «editar-receta 3, editar-receta 4»
- S36: receta-nueva «receta-nueva 2, receta-nueva 6, receta-nueva 11, receta-nueva 12»; editar-receta «editar-receta 3, editar-receta 8»; QA flujo 2
- S37: receta-nueva «receta-nueva 13»
- S38: formulario-abierto «formulario-abierto 1, formulario-abierto 2, formulario-abierto 3, formulario-abierto 4, formulario-abierto 11»; QA flujo 12
- S39: formulario-abierto «formulario-abierto 2, formulario-abierto 5, formulario-abierto 6»
- S40: formulario-abierto «formulario-abierto 5»
- S41: formulario-abierto «formulario-abierto 6»
- S42: formulario-abierto «formulario-abierto 7, formulario-abierto 12»
- S43: formulario-abierto «formulario-abierto 8»
- S44: formulario-abierto «formulario-abierto 9»
- S45: formulario-abierto «formulario-abierto 10»
- S46: formulario-abierto «formulario-abierto 1, formulario-abierto 9, formulario-abierto 10, formulario-abierto 12»; QA flujo 12
- S47: formulario-abierto «formulario-abierto 1, formulario-abierto 2, formulario-abierto 5, formulario-abierto 6, formulario-abierto 7, formulario-abierto 8, formulario-abierto 9, formulario-abierto 10, formulario-abierto 11, formulario-abierto 12»; QA flujo 12
- S48: formulario-abierto «formulario-abierto 12»; QA flujo 12
- S49: formulario-abierto «formulario-abierto 13, formulario-abierto 14»; QA flujo 12

## core
**Allowed edits**: `src/core/`

Decisiones puras y textos, sincrónicas, sin Supabase, navegador ni Svelte: las usan por igual el repositorio en memoria de `acceptance` y las pantallas de `ui`.

**Rules**:
- Pantalla (S2): sin sesión, entrada; con sesión y sin grupo, sin grupo; con grupo, al abrir la app (también por el link del propio grupo), la pestaña Recetas. Después de crear un grupo o unirse, la pantalla del grupo. La pantalla del grupo se abre desde el encabezado. Las pestañas que existen son solo Recetas.
- Comparar textos (S8, S12, S13, S17): una sola clave para el nombre único, el orden de la lista, el buscador y las sugerencias: sin espacios de los bordes, sin mayúsculas y sin acentos.
- Validar una receta al guardar (S3 a S6, S28 a S35). Recibe lo escrito en cada campo y en cada fila, en orden, y devuelve la receta recortada o los errores por campo:

| Dato | Se acepta | Error |
|---|---|---|
| Nombre de la receta | 1 a 80 caracteres después de recortar | vacío, solo espacios o más de 80 |
| Nombre del ingrediente | 1 a 60 caracteres después de recortar | vacío en una fila con cantidad o unidad, o más de 60 |
| Cantidad | vacía, o un número mayor que cero con coma o punto decimal | cero, negativa o que no es un número |
| Unidad | vacía o hasta 20 caracteres | más de 20 |
| Porciones | vacías, o un entero de 1 a 50 | cero, más de 50, negativo, con decimales o que no es un número |
| Carbohidratos por porción | vacíos, o un entero de cero o más, sin tope | negativo, con decimales o que no es un número |
| Nota | vacía o hasta 1000 caracteres | más de 1000 |

  Una fila completamente vacía se ignora. Las filas quedan en el orden en que se cargaron, con repetidos. La cantidad se muestra con coma (`1.5` → `1,5`).
- Nombre único (S8, S9): se busca contra las demás recetas del grupo, sin contar la que se edita. Devuelve «Ya hay una receta «X».» con X tal como está guardado.
- Lista (S12, S15): solo nombres, en orden alfabético con la clave de comparación. Buscador (S13, S14): con la clave, en cualquier parte del nombre, de los nombres de ingredientes o de la nota; nunca en cantidades, unidades, porciones ni carbohidratos por porción; vacío devuelve todas.
- Sugerencias (S17): para el nombre del ingrediente, los nombres de ingredientes de las recetas del grupo; para la unidad, las unidades. Una por clave, con una forma guardada, filtradas con la clave en cualquier parte.
- Receta (S25, S36): con porciones, «Rinde N porciones», y con 1, «Rinde 1 porción»; sin porciones, nada. Las porciones no cambian ningún otro dato.
- Formulario (S7, S18): sus acciones permiten agregar, cambiar y quitar filas, no reordenar. «Cancelar» pregunta solo si quien edita cambió algo: si el formulario es distinto de como se abrió o, si se actualizó con lo que guardó otro miembro, de como lo dejó la última actualización (S49). Lo que trajo la actualización no cuenta.
- Formulario abierto cuando otro miembro guarda la misma receta (S38 a S48). Con la receta como estaba la última vez que el formulario se abrió o se actualizó, lo que muestra el formulario y la receta que guardó el otro, da el formulario actualizado y si sale el aviso:
  - Nombre, porciones, carbohidratos por porción y nota, cada uno por separado: tocado es distinto de esa receta. Tocado se queda; sin tocar toma lo del otro.
  - Cada fila de ingrediente es una unidad (nombre, cantidad y unidad juntos) y sabe de qué fila guardada viene, o que es nueva. Es la misma fila aunque cambie su nombre.

| Qué pasó con la fila | Qué queda en el formulario |
|---|---|
| El otro la cambió y quien edita no la tocó | La fila del otro |
| Los dos la cambiaron | La fila de quien edita |
| El otro agregó una fila | La fila, después de las filas que ya tenía la receta y antes de las que agregó quien edita |
| El otro la borró y quien edita no la tocó | Nada |
| El otro la borró y quien edita la cambió | La fila de quien edita |
| Quien edita la borró y el otro la cambió | Nada |
| Quien edita la agregó | La fila de quien edita, al final |

  - Después, la receta del otro pasa a ser la de comparación. El aviso «Otro miembro cambió esta receta.» sale solo si cambió algo de lo que muestra el formulario. Guardar guarda lo que muestra el formulario.
- Textos literales del spec: «Todavía no hay recetas.», «No hay recetas con «texto».», «Ya hay una receta «X».», «¿Descartar los cambios?», «¿Borrar «X»? También se quita de los días del calendario donde está. No se puede deshacer.», «Esta receta se borró.», «Rinde N porciones», «Rinde 1 porción» y «Otro miembro cambió esta receta.». Los errores de cada campo los escribe `core`.

## acceptance
**Allowed edits**: `acceptance/steps/`, `acceptance/equivalence.ts`

**Features to connect**: `features/receta-nueva.feature`, `features/nombre-unico.feature`, `features/lista-de-recetas.feature`, `features/sugerencias.feature`, `features/editar-receta.feature`, `features/borrar-receta.feature`, `features/recetas-del-grupo.feature`, `features/formulario-abierto.feature`, `features/entrar.feature`, `features/invitacion.feature`

El repositorio en memoria suma las recetas de cada grupo y, por persona, la pantalla (pestaña Recetas, receta, formulario), el texto del buscador y el formulario abierto con sus filas. Toda decisión y todo texto salen de `core`; los pasos no repiten reglas. Lo que guarda o borra una persona llega en el momento a lo que ven las demás del grupo (S21, S27): la lista, la receta abierta entera y el formulario abierto con la regla de `core` (S38 a S49), aviso incluido. Los pasos son sincrónicos.

**New steps** (`P` es una persona, `G` un grupo, `R` una receta; cualquier valor puede venir de `Examples`; «·» es un espacio):

Estado inicial.
- `"G" tiene las recetas: R, R…`: las agrega, solo con el nombre.
- `la receta "R" tiene los ingredientes: I; I…`, con la notación de los features: `nombre (cantidad unidad)`, `nombre (cantidad)`, `nombre (unidad)` o `nombre`. Dentro del paréntesis, si lo primero es un número es la cantidad.
- `la receta "R" tiene N porciones`; `la receta "R" tiene N g de carbohidratos por porción`; `la receta "R" tiene la nota "T"`.
- `P tiene abierta la pestaña Recetas | la receta "R" | la edición de "R" | la edición de "R" con cambios sin guardar`. `la edición de "R"` es el formulario de R recién abierto, sin cambios.

Acciones.
- `P abre el grupo desde el encabezado`; `P toca la receta "R"`; `P busca "T"`.
- `P toca "+"`, `P toca "Guardar"`, `P toca "Cancelar"`; `P toca "Editar" en "R"` y `P toca "Borrar" en "R"` (abre R y toca el botón). Los patrones de `toca` tienen que ser específicos: uno genérico choca con `toca "Nuevo link"` y los demás.
- `P escribe "T" en el campo C`, con C en `nombre`, `porciones`, `carbohidratos por porción`, `nota`, `nombre del ingrediente`, `cantidad` o `unidad`. Escribir reemplaza lo que había en el campo. Los tres últimos son de la última fila de ingrediente: el formulario abre con una fila vacía. `P escribe una nota de N caracteres`.
- `P carga el ingrediente "N" con cantidad "C" y unidad "U"`: llena la fila vacía del final o agrega una. `P deja una fila de ingrediente vacía`. `P quita el ingrediente "N"`. `P cambia el ingrediente "N" a "N2" con cantidad "C" y unidad "U"`: cambia la fila entera, que sigue siendo la misma fila. Con dos filas de nombre N, la primera.
- `P elige la sugerencia "S"`.
- `P agrega la receta "R"`; `P edita "R" y escribe "T" en el campo C`; `P borra la receta "R"`: la acción completa, con «Guardar» o con la confirmación.
- `P quiere V y la acción falla` (paso existente) con V nuevo: `agregar la receta "R"`, `cambiar el nombre de "R" a "N"`, `borrar la receta "R"`.
- Se reusan `P abre la app`, `P confirma` y `P cancela` (contestan la pregunta en pantalla).

Resultados.
- `P ve la pestaña Recetas`; `P ve en la barra de abajo solo la pestaña Recetas`.
- `P ve la receta "R"`: la pantalla de la receta, con ese nombre exacto.
- `P ve los ingredientes: I; I… | ninguno`, en orden y con la notación de los features; `P ve el ingrediente "N" con cantidad "C" y unidad "U"`: está entre los ingredientes, con la cantidad como se muestra.
- `P ve las porciones: T | ninguna`, con T el texto que se ve («Rinde 4 porciones»); `P ve los carbohidratos por porción: N | ninguno`; `P ve la nota: T | ninguna`; `P ve una nota de N caracteres`.
- `P ve los botones "Editar" y "Borrar"`; `P ve el botón "+"`.
- `P ve las recetas: R, R…`: la lista de P con el buscador como está, en orden.
- `las recetas de "G" son: R, R… | ninguna`: lo guardado en el grupo, en el orden de la lista. `la receta "R" sigue como estaba`: igual que al empezar el escenario.
- `P no ve ninguna receta de "G"`: nada de lo que recibe P trae recetas de G.
- `P ve un error en el campo C`: sigue en el formulario con el error de `core` en C. No es `P ve un error en el nombre`, que es del nombre del grupo.
- `P ve "T" en el campo C`: el formulario sigue abierto con ese texto.
- `P ve en el formulario los ingredientes: I; I… | ninguno`: las filas del formulario abierto, en orden, sin las vacías, con la notación de los features y la cantidad como se muestra. No es `P ve los ingredientes:`, que es la pantalla de la receta.
- `P ve arriba del formulario: T | ningún aviso`: el aviso del formulario abierto, o que no hay ninguno.
- `P ve las sugerencias: S, S… | ninguna`: en cualquier orden. `P ve una sola sugerencia, que es una de: S, S…`.
- `P no puede cambiar el orden de los ingredientes`: según las acciones del formulario de `core`.
- Se reusan `P ve el mensaje "…"` (textos de la lista, «Ya hay una receta…» y «Esta receta se borró.»), `P ve la pregunta "…"`, `P no ve ninguna pregunta ni aviso`, `P ve un aviso de que la acción falló`, `P ve la pantalla del grupo "G"` y `P queda en …`.

**Notes**:
- El runtime solo reemplaza una captura que sea entera un `<columna>`. Ojo con `<persona> queda en <actual>` en `invitacion 6`: la celda trae las comillas (`"Casa"`).
- No escribir patrones de la forma `P <algo>` sueltos: `^(\S+) (<columna>|sale del grupo|se pasa a "…")$` ya existe y los capturaría.
- Al conectar `entrar` e `invitacion`, sacarlos de `docs/pipeline/pendientes.txt` junto con los siete nuevos.
- Mutaciones equivalentes para `acceptance/equivalence.ts`: en `receta-nueva 3`, las que recortadas dan lo mismo; en `receta-nueva 5`, las que siguen dentro del largo; en `receta-nueva 6`, `receta-nueva 7`, `receta-nueva 9` y `editar-receta 4`, las que siguen siendo inválidas en el mismo campo; en `nombre-unico 1` y `nombre-unico 4`, las que siguen chocando con «Tarta de zapallo»; en `formulario-abierto 14`, las que cambian el campo de quien edita por otro campo del formulario. Las celdas que entran en el paso y en el resultado a la vez se matan solo si cruzan una regla.
- `recetas-del-grupo 6` se quitó: si ya tenía test, se borra. Los pasos `la receta "R" tiene N g de carbohidratos` y `P ve los carbohidratos:` ya no se usan; los reemplazan los de carbohidratos por porción.

## ui
**Allowed edits**: `src/ui/`, `src/App.svelte`, `src/app.css`, `src/adapters/`, `supabase/migrations/`, `supabase/tests/`, `tests/hardening/estado.test.ts`

**Visible behavior**: las pantallas «Pestaña Recetas», «Receta» y «Agregar o editar receta» de `docs/spec.md`, el encabezado y la barra de abajo, y los recorridos de `qa/recetas.md`. Las decisiones y los textos salen de `core`.

**Rules**:
- Navegación (S2, S23): con grupo, al abrir la app se ve la pestaña Recetas; después de crear un grupo o unirse, la pantalla del grupo. La pantalla del grupo se abre desde el encabezado. La barra de abajo muestra solo Recetas. `tests/hardening/estado.test.ts` espera hoy la pantalla del grupo al iniciar con grupo: se actualiza a S2.
- La base garantiza las reglas; la pantalla sola no alcanza:
  - Las recetas cuelgan del grupo con borrado en cascada; los ingredientes, de la receta, con su posición. Con Row Level Security, solo los miembros del grupo leen, agregan, editan y borran sus recetas (S1).
  - Nombre único por grupo con un índice sobre la clave de comparación (sin espacios de los bordes, sin mayúsculas, sin acentos), para que dos guardados a la vez no pasen los dos (S8, S10, S11). El error le devuelve a la app el nombre guardado de la receta que ya existe.
  - Los límites de S28 a S35 también son restricciones de la base: porciones vacías o de 1 a 50, carbohidratos por porción vacíos o de cero o más.
  - Cada fila de ingrediente conserva su identidad entre guardados, para que el formulario abierto de otro miembro sepa si es la misma fila cambiada, una borrada o una nueva (S40 a S45).
  - Guardar una receta con sus ingredientes es una sola operación: si falla, no queda nada a medias (S20). Guardar desde el formulario guarda lo que muestra el formulario (S46).
  - Borrar una receta borra sus ingredientes. Cuando exista el calendario, borrará también sus días (S19).
- Pruebas pgTAP en `supabase/tests/` para cada garantía: que alguien de otro grupo, alguien sin grupo y alguien sin sesión no lean ni cambien recetas; nombre repetido con mayúsculas, acentos y espacios, también editando; la propia receta no choca consigo misma; límites, también de porciones y carbohidratos por porción; guardar a medias no deja nada.
- La receta muestra «Rinde N porciones» («Rinde 1 porción» con 1) solo si tiene porciones, y los carbohidratos por porción si tiene (S25). Sin límites ni avisos sobre los carbohidratos por porción (S37).
- Sincronización (S21, S22, S27, S38 a S49): la lista y la receta abierta se actualizan sin recargar; la receta abierta, entera. El formulario de edición abierto también se actualiza sin recargar, con la regla de `core`, y el aviso «Otro miembro cambió esta receta.» sale arriba del formulario. Si la receta que se ve o se edita desaparece, se vuelve a la lista con «Esta receta se borró.» y el formulario se descarta. Al recuperar la conexión o volver a la app se lee todo de nuevo.
- Si una acción falla, la pantalla muestra el aviso de `core` y queda como estaba (S20). No se muestra un cambio antes de que la base lo confirme.
- El buscador filtra con cada letra, sin botón (S13). Las sugerencias aparecen mientras se escribe en el nombre del ingrediente y en la unidad, y no completan nada solas (S16).

## Log

- L1 (2026-12-18): «dale, arrancá con recetas»
- L2 (2026-12-18, usuario): «sí, apruebo los escenarios, arrancá con core» (aprueba los 60 escenarios y el procedimiento de QA).
