# recetas

## Specs

- **S1** (§7 Recetas): «Todos los miembros ven, agregan, editan y borran las recetas por igual. Quien no es del grupo no las ve. No se muestra quién cargó una receta ni cuándo se cambió.»
- **S2** (§7 Recetas): «Quien tiene grupo, al abrir la app, ve la pestaña Recetas. La pantalla del grupo se abre desde el encabezado. Después de crear un grupo o unirse se sigue viendo la pantalla del grupo (sección 2). La barra de abajo muestra solo las pestañas que ya existen.»
- **S3** (§7 Recetas): «Los textos (nombre de la receta, nombre del ingrediente, unidad, nota) se guardan sin los espacios del principio y del final.»
- **S4** (§7 Recetas): «Pasarse de un largo, dejar vacío un nombre obligatorio, una cantidad que es cero, negativa o no es un número, o unos carbohidratos que no son un número entero de cero o más, es un error al guardar y no cambia nada.»
- **S5** (§7 Recetas): «La unidad es independiente de la cantidad: un ingrediente puede tener cantidad sin unidad, las dos, ninguna o solo unidad.»
- **S6** (§7 Recetas): «Una fila de ingrediente completamente vacía se ignora al guardar. Una con cantidad o unidad pero sin nombre es un error. Un mismo ingrediente puede aparecer dos veces en una receta.»
- **S7** (§7 Recetas): «Los ingredientes se muestran en el orden en que se cargaron. Al editar se pueden agregar, cambiar y quitar, pero no reordenar.»
- **S8** (§7 Recetas): «No puede haber dos recetas con el mismo nombre en un grupo. Se comparan sin distinguir mayúsculas, acentos ni espacios de los bordes. Si ya existe, al guardar sale «Ya hay una receta «X».», donde X es el nombre de la receta que ya existe, tal como está guardado.»
- **S9** (§7 Recetas): «El control se hace al guardar, contra las demás recetas del grupo. Una receta no choca consigo misma: al editar, cambiar solo mayúsculas, acentos o espacios de los bordes de su propio nombre se acepta.»
- **S10** (§7 Recetas): «Si dos personas guardan a la vez recetas con el mismo nombre, la primera se guarda y la segunda recibe ese error sin que cambie nada.»
- **S11** (§7 Recetas): «Esta regla vale para toda forma de cargar recetas, también el script de Claude y la importación de `seed/`, que son otras features.»
- **S12** (§7 Recetas): «La lista muestra solo el nombre de cada receta, en orden alfabético sin distinguir mayúsculas ni acentos. Tocar una receta la abre con todos sus datos y los botones «Editar» y «Borrar».»
- **S13** (§7 Recetas): «El buscador filtra mientras se escribe, sin distinguir mayúsculas ni acentos, y encuentra el texto en cualquier parte, no solo al principio. Con el buscador vacío se ven todas.»
- **S14** (§7 Recetas): «Busca en el nombre de la receta, en los nombres de sus ingredientes y en la nota; no busca en cantidades, unidades ni carbohidratos. Los resultados siguen el orden de la lista y muestran solo el nombre, aunque el texto esté en un ingrediente o en la nota.»
- **S15** (§7 Recetas): «Sin recetas, la lista muestra «Todavía no hay recetas.» junto al botón «+». Si la búsqueda no encuentra nada, muestra «No hay recetas con «texto».», donde texto es lo escrito en el buscador.»
- **S16** (§7 Recetas): «Al escribir el nombre de un ingrediente o una unidad, la app sugiere los que ya se usan en las recetas del grupo, pero se puede escribir cualquier cosa.»
- **S17** (§7 Recetas): «Las sugerencias salen de los nombres de ingredientes y de las unidades que hay en ese momento en las recetas del grupo. Cada una aparece una vez, sin distinguir mayúsculas ni acentos, y se muestra tal como está guardada en alguna receta. Encuentran el texto en cualquier parte, como el buscador. Elegir una sugerencia completa el campo con ese texto. Lo que solo estaba en recetas borradas deja de sugerirse.»
- **S18** (§7 Recetas): ««Guardar» guarda y vuelve a la receta. «Cancelar» vuelve sin guardar y, si se cambió algo, pide confirmación: «¿Descartar los cambios?».»
- **S19** (§7 Recetas): ««Borrar» pide confirmación: «¿Borrar «X»? También se quita de los días del calendario donde está. No se puede deshacer.» Si confirma, la receta desaparece del grupo y se quita de todos los días del calendario donde estaba, pasados y futuros. Mientras no exista el calendario no hay días que quitar.»
- **S20** (§7 Recetas): «Si falla agregar, editar o borrar, se avisa y no cambia nada.»
- **S21** (§7 Recetas): «Los cambios de recetas de otro miembro aparecen sin recargar en la lista y en la receta abierta. Si dos personas editan la misma receta, queda lo último que se guardó.»
- **S22** (§7 Recetas): «Si otro miembro borra una receta mientras alguien la ve o la edita, se vuelve a la lista con el aviso «Esta receta se borró.» y lo que se estaba editando no se guarda.»
- **S23** (Pantallas): «| Pantalla del grupo | Miembros del grupo | Nombre del grupo, lista de miembros con nombre y foto o inicial, link de invitación para copiar, «Nuevo link», «Salir del grupo», «Cerrar sesión», y «Sacar» junto a cada otro miembro solo para quien tiene el permiso; se abre desde el encabezado |»
- **S24** (Pantallas): «| Pestaña Recetas | Miembros del grupo | Buscador y lista de nombres de recetas, botón «+»; «Todavía no hay recetas.» si no hay; «No hay recetas con «texto».» si la búsqueda no encuentra nada |»
- **S25** (Pantallas): «| Receta | Miembros del grupo | Nombre, ingredientes en orden de carga (cantidad con coma, unidad), carbohidratos y nota si tienen; botones «Editar» y «Borrar»; aviso «Esta receta se borró.» al volver a la lista si la borró otro miembro |»
- **S26** (Pantallas): «| Agregar o editar receta | Miembros del grupo | Campos de la receta y filas de ingredientes con sugerencias, «Guardar», «Cancelar»; errores de las reglas de la sección 7 y «¿Descartar los cambios?» |»
- **S27** (Sincronización): «Las recetas se actualizan sin recargar cuando otro miembro las agrega, edita o borra, en la lista y en la receta abierta (sección 7).»
- **S28** (§7 Recetas (tabla de datos)): «| Nombre de la receta | Sí | Hasta 80 caracteres, sin contar espacios al principio y al final |»
- **S29** (§7 Recetas (tabla de datos)): «| Ingredientes | No | Cero o más; una receta sin ingredientes se acepta |»
- **S30** (§7 Recetas (tabla de datos)): «| Carbohidratos | No | Número entero de gramos, cero o más |»
- **S31** (§7 Recetas (tabla de datos)): «| Nota | No | Hasta 1000 caracteres |»
- **S32** (§7 Recetas (tabla de datos)): «| Nombre | Sí | Hasta 60 caracteres, sin contar espacios al principio y al final |»
- **S33** (§7 Recetas (tabla de datos)): «| Cantidad | No | Número mayor que cero, con decimales si hace falta; se acepta coma o punto y se muestra con coma |»
- **S34** (§7 Recetas (tabla de datos)): «| Unidad | No | Hasta 20 caracteres |»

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

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## ui
Allowed edits:

## Log

- L1 (2026-12-18): «dale, arrancá con recetas»
