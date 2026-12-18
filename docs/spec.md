# Project Specification

## Summary

Menú es una app web instalable (PWA) para que un grupo de personas cargue recetas, arme el menú del mes y saque la lista de compras. Cada persona entra con su cuenta de Google y pertenece a un solo grupo; solo ve y modifica lo de su grupo. Esta versión cubre entrar, crear un grupo, invitar con un link, ver los miembros, sacar a alguien, salir y borrar, las recetas del grupo y el calendario del mes. Compras y uso sin conexión se agregan en las próximas features, en sus propias secciones. La app no tiene reglas ni avisos sobre las comidas: los carbohidratos son solo un dato.

## Domain Rules

### 1. Entrar

- Se entra solo con el botón «Entrar con Google», y puede entrar cualquier cuenta de Google, sin aprobación previa.
- La sesión queda abierta hasta que la persona toca «Cerrar sesión».
- «Cerrar sesión» vale solo para ese dispositivo, no saca a la persona de su grupo y nunca borra el grupo, aunque sea la última persona. Al volver a entrar ve el mismo grupo.
- Si se cancela o falla la entrada con Google, se vuelve a la pantalla de entrada con un aviso y se puede reintentar sin perder la invitación que se estaba abriendo. Si falla cualquier otra acción, se avisa y no cambia nada.

Ejemplo: Ana abre el link de «Casa», todavía no entró, toca «Entrar con Google» y cancela. Ve la pantalla de entrada con un aviso; toca de nuevo «Entrar con Google», entra y queda unida a «Casa».

### 2. Grupo

- Cada persona está en un solo grupo, o en ninguno.
- Quien no pertenece a un grupo no ve su nombre, sus miembros ni sus datos. La única excepción es el nombre del grupo en la pregunta de cambio de grupo (sección 4).
- Quien entra sin grupo y sin link ve la opción «Crear un grupo» y una línea que explica que para sumarse a un grupo existente tiene que abrir su link.
- El nombre del grupo es obligatorio, sin contar espacios al principio y al final, y tiene hasta 40 caracteres. Puede repetirse entre grupos. Lo que identifica al grupo es su link.
- El nombre del grupo no se puede cambiar.
- Quien crea un grupo queda como su primer miembro y es quien puede sacar a otros miembros (sección 5).
- Después de crear un grupo o unirse a uno se ve la pantalla del grupo.

Ejemplos: «  Casa  » se guarda como «Casa». Un nombre vacío o de solo espacios no se acepta. Un nombre de 41 caracteres no se acepta; uno de 40 sí.

### 3. Miembros

- Todos los miembros ven la lista de miembros, copian el link de invitación, generan un link nuevo y salen del grupo. La única diferencia entre miembros es que solo quien tiene el permiso de sacar puede sacar a otro (sección 5).
- Los miembros se muestran con nombre y foto de Google, en orden de llegada al grupo; si no tienen foto, se muestra la inicial del nombre.

### 4. Invitación y link

- Cada grupo tiene un link de invitación. No vence y sirve para varias personas, hasta que un miembro genera uno nuevo con «Nuevo link» o se saca a alguien (sección 5): en ese momento el link anterior deja de servir y los demás miembros siguen en el grupo.
- «Nuevo link» no pide confirmación.
- Quien abre un link válido y no tiene grupo queda unido directamente, sin confirmar. Si no había entrado, entra con Google y queda unido al volver.
- Quien abre el link de su propio grupo entra normalmente, sin pregunta ni aviso.
- Quien ya tiene grupo y abre el link de otro grupo ve la pregunta «Vas a dejar «X» y pasar a «Y». ¿Seguro?», donde X es su grupo actual e Y el del link. Si cancela, sigue en su grupo sin cambios. Si confirma, pasa a «Y» y deja de tener acceso a «X».
- Si es la última persona de «X», la pregunta de cambio de grupo avisa además: «Sos la última persona de «X». Si pasás a «Y», «X» y todo lo cargado se borran y no se pueden recuperar.»
- «X» se borra solo si el pase a «Y» se concretó. Si el pase falla, «X» y sus datos quedan como estaban.
- Un link inexistente o reemplazado muestra «Este link de invitación ya no sirve. Pedí uno nuevo.» y no cambia el grupo de la persona.
- El link de un grupo borrado se comporta como un link que ya no sirve.

Ejemplo: Beto está en «Casa» con Ana. Abre el link de «Oficina». Ve «Vas a dejar «Casa» y pasar a «Oficina». ¿Seguro?». Si confirma, queda en «Oficina» y Ana sigue en «Casa».

### 5. Sacar a un miembro y permiso de sacar

- Solo una persona por grupo tiene el permiso de sacar a otros: al principio, quien creó el grupo.
- El botón «Sacar» aparece junto a cada uno de los demás miembros, y lo ve solo quien tiene el permiso. Quien tiene el permiso, para irse, usa «Salir del grupo».
- «Sacar» pide confirmación: «¿Sacar a «N» del grupo? Se genera un link de invitación nuevo y el anterior deja de servir. «N» solo puede volver si alguien le pasa el link nuevo.»
- Al sacar a alguien se genera un link nuevo y el anterior deja de servir. No hay lista de bloqueados: la persona sacada puede volver con el link nuevo si alguien se lo pasa.
- La persona sacada pierde el acceso en el momento. Si tiene la app abierta, pasa sin recargar a la pantalla de quien no tiene grupo con el aviso «Ya no estás en el grupo «X».»; si no, ve esa pantalla, sin el aviso, la próxima vez que entra. Lo que había cargado queda en el grupo.
- Cuando quien tiene el permiso se va del grupo (sale o se pasa a otro) y quedan otros miembros, el permiso pasa solo a quien lleva más tiempo en el grupo. Si quien creó el grupo vuelve, entra como un miembro más.

Ejemplo: «Casa» tiene a Ana (creó el grupo), Beto y Caro, en ese orden de llegada. Ana sale: el permiso pasa a Beto. Si Ana vuelve con un link, queda tercera y sin permiso.

### 6. Salir y borrar el grupo

- «Salir del grupo» pide confirmación: «¿Salir de «X»? Vas a quedar sin grupo y vas a poder volver solo con un link de invitación.» Después deja a la persona sin grupo. Si quedan otros miembros, los datos quedan para ellos.
- Si es la última persona del grupo, la confirmación de «Salir del grupo» avisa: «Sos la última persona de «X». Si salís, «X» y todo lo cargado se borran y no se pueden recuperar.» Si confirma, el grupo desaparece con todo lo cargado y no se puede recuperar.
- Si alguien es la última persona se decide al confirmar, no al mostrar el aviso. Si mientras tanto se sumó alguien, el grupo no se borra. Si mientras tanto quedó sola, se le muestra el aviso de borrado antes de seguir. Nunca se borra un grupo con otros miembros ni sin haber avisado.
- Un grupo solo se borra cuando su última persona sale o se pasa a otro grupo; «Cerrar sesión» nunca lo borra.

Ejemplo: Ana es la única persona de «Casa». Toca «Salir del grupo» y ve el aviso de borrado. Mientras lo lee, Beto abre el link y se suma. Ana confirma: sale, «Casa» no se borra y Beto queda como quien tiene el permiso de sacar.

### 7. Recetas

Las recetas son del grupo. La pestaña Recetas las muestra.

- Todos los miembros ven, agregan, editan y borran las recetas por igual. Quien no es del grupo no las ve. No se muestra quién cargó una receta ni cuándo se cambió.
- Quien tiene grupo, al abrir la app, al volver a entrar o al abrir el link de su propio grupo, ve la pestaña Calendario en el mes actual (sección 8). La pantalla del grupo se abre desde el encabezado. Después de crear un grupo o unirse se sigue viendo la pantalla del grupo (sección 2). La barra de navegación muestra solo las pestañas que ya existen, con Calendario a la izquierda de Recetas: en pantalla angosta queda fija abajo y en pantalla ancha va en el encabezado fijo arriba.

**Datos de una receta**

| Dato | Obligatorio | Regla |
|---|---|---|
| Nombre de la receta | Sí | Hasta 80 caracteres, sin contar espacios al principio y al final |
| Ingredientes | No | Cero o más; una receta sin ingredientes se acepta |
| Porciones | No | Número entero de 1 a 50; puede quedar vacío. Cuántas porciones rinde la receta con los ingredientes tal como están cargados |
| Carbohidratos por porción (g) | No | Número entero de gramos, cero o más; son los de lo que come una persona en una comida |
| Nota | No | Hasta 1000 caracteres |

| Dato de un ingrediente | Obligatorio | Regla |
|---|---|---|
| Nombre | Sí | Hasta 60 caracteres, sin contar espacios al principio y al final |
| Cantidad | No | Número mayor que cero, con decimales si hace falta; se acepta coma o punto y se muestra con coma |
| Unidad | No | Hasta 20 caracteres |

- Los textos (nombre de la receta, nombre del ingrediente, unidad, nota) se guardan sin los espacios del principio y del final.
- Pasarse de un largo, dejar vacío un nombre obligatorio, una cantidad que es cero, negativa o no es un número, unas porciones que no son un número entero de 1 a 50, o unos carbohidratos por porción que no son un número entero de cero o más, es un error al guardar y no cambia nada.
- La unidad es independiente de la cantidad: un ingrediente puede tener cantidad sin unidad, las dos, ninguna o solo unidad.
- Una fila de ingrediente completamente vacía se ignora al guardar. Una con cantidad o unidad pero sin nombre es un error. Un mismo ingrediente puede aparecer dos veces en una receta.
- Porciones es un dato opcional: vacío se acepta; «0», «1,5» o «60» no. La receta muestra «Rinde N porciones» solo si Porciones está cargado (con 1 porción, «Rinde 1 porción», en singular); si está vacío no se muestra nada. La app solo guarda y muestra Porciones: no lo usa para calcular nada. La importación de `seed/` (otra feature) deja Porciones vacío.
- Los carbohidratos por porción son solo un dato: la app no pone límites ni avisos sobre ellos.
- Los ingredientes se muestran en el orden en que se cargaron. Al editar se pueden agregar, cambiar y quitar, pero no reordenar.

**Nombre único**

- No puede haber dos recetas con el mismo nombre en un grupo. Se comparan sin distinguir mayúsculas, acentos ni espacios de los bordes. Si ya existe, al guardar sale «Ya hay una receta «X».», donde X es el nombre de la receta que ya existe, tal como está guardado.
- El control se hace al guardar, contra las demás recetas del grupo. Una receta no choca consigo misma: al editar, cambiar solo mayúsculas, acentos o espacios de los bordes de su propio nombre se acepta.
- Si dos personas guardan a la vez recetas con el mismo nombre, la primera se guarda y la segunda recibe ese error sin que cambie nada.
- Esta regla vale para toda forma de cargar recetas, también el script de Claude y la importación de `seed/`, que son otras features.

**Lista y buscador**

- La lista muestra solo el nombre de cada receta, en orden alfabético sin distinguir mayúsculas ni acentos. Tocar una receta la abre con todos sus datos y los botones «Editar» y «Borrar».
- El buscador filtra mientras se escribe, sin distinguir mayúsculas ni acentos, y encuentra el texto en cualquier parte, no solo al principio. Con el buscador vacío se ven todas.
- Busca en el nombre de la receta, en los nombres de sus ingredientes y en la nota; no busca en cantidades, unidades, porciones ni carbohidratos por porción. Los resultados siguen el orden de la lista y muestran solo el nombre, aunque el texto esté en un ingrediente o en la nota.
- Sin recetas, la lista muestra «Todavía no hay recetas.» junto al botón «+». Si la búsqueda no encuentra nada, muestra «No hay recetas con «texto».», donde texto es lo escrito en el buscador.

**Sugerencias**

- Al escribir el nombre de un ingrediente o una unidad, la app sugiere los que ya se usan en las recetas del grupo, pero se puede escribir cualquier cosa.
- Las sugerencias salen de los nombres de ingredientes y de las unidades que hay en ese momento en las recetas del grupo. Cada una aparece una vez, sin distinguir mayúsculas ni acentos, y se muestra tal como está guardada en alguna receta. Encuentran el texto en cualquier parte, como el buscador. Elegir una sugerencia completa el campo con ese texto. Lo que solo estaba en recetas borradas deja de sugerirse.

**Agregar, editar y borrar**

- «Guardar» guarda y vuelve a la receta. «Cancelar» vuelve sin guardar y, si se cambió algo, pide confirmación: «¿Descartar los cambios?».
- «Borrar» pide confirmación: «¿Borrar «X»? También se quita de los días del calendario donde está. No se puede deshacer.» Si confirma, la receta desaparece del grupo y se quita de todos los días del calendario donde estaba, pasados y futuros.
- Si falla agregar, editar o borrar, se avisa y no cambia nada.
- Los cambios de recetas de otro miembro aparecen sin recargar en la lista y en la receta abierta. Una receta abierta sin editar se actualiza entera.

**Formulario abierto cuando otro miembro guarda la misma receta**

- Si otro miembro guarda la misma receta mientras alguien tiene abierto el formulario para editarla, el formulario se actualiza sin perder lo que esa persona escribió. Un campo está tocado si quien edita lo dejó con un valor distinto del que tenía la receta cuando abrió el formulario (o la última vez que el formulario se actualizó). Lo que tocó quien edita se queda; lo que cambió solo el otro miembro se actualiza. Si los dos cambiaron el mismo campo, queda lo de quien edita.
- Los campos son: nombre, porciones, carbohidratos por porción y nota. Los ingredientes no son un solo campo: cada fila (nombre, cantidad y unidad juntos) se trata como una unidad, así:

| Qué pasó con la fila | Qué queda en el formulario |
|---|---|
| El otro la cambió y quien edita no la tocó | La fila del otro |
| Los dos la cambiaron | La fila de quien edita |
| El otro agregó una fila | La fila aparece después de las filas que ya tenía la receta y antes de las que agregó quien edita |
| El otro la borró y quien edita no la tocó | La fila desaparece |
| El otro la borró y quien edita la cambió | La fila de quien edita |
| Quien edita la borró y el otro la cambió | Sigue borrada |

- Si los dos agregan filas a la vez, las del otro miembro quedan después de las filas que ya tenía la receta, y las nuevas de quien edita al final. Ejemplo: la receta tenía «Cebolla» y «Ajo»; quien edita agrega «Sal» y el otro guarda «Limón»: el formulario queda Cebolla, Ajo, Limón, Sal.
- Al guardar queda lo que muestra el formulario, no lo último que guardó cada uno por separado.
- Si con esa actualización cambia algo de lo que se ve en el formulario, arriba del formulario sale el aviso «Otro miembro cambió esta receta.». Si lo que guardó el otro no cambia nada de lo que se ve (por ejemplo, solo cambió campos que quien edita también tocó), no sale ningún aviso.
- Si el formulario se actualizó con lo que guardó otro miembro, «Cancelar» pide «¿Descartar los cambios?» solo si quien edita cambió algo; lo que trajo la actualización no cuenta como cambio de quien edita.
- Si otro miembro borra una receta mientras alguien la ve o la edita, se vuelve a la lista con el aviso «Esta receta se borró.» y lo que se estaba editando no se guarda. Si la receta se había abierto desde el detalle de un día (sección 8), se vuelve a ese detalle con el mismo aviso.

Ejemplos: «  Limón  » como ingrediente se guarda como «Limón». Una cantidad «1,5» o «1.5» se guarda igual y se muestra «1,5»; «0» o «mucho» no se aceptan. «Lechuga» con cantidad 1 y sin unidad se acepta. Si existe «Tarta de zapallo», guardar otra receta «tarta de zapállo » da «Ya hay una receta «Tarta de zapallo».». Con «Limón» como ingrediente de «Limonada», buscar «limon» muestra «Limonada». Porciones «4» se muestra «Rinde 4 porciones»; «0», «1,5» y «60» no se aceptan. Ana edita «Tarta de zapallo» (porciones 4, carbohidratos por porción 30, nota «Horno fuerte») y cambia los carbohidratos por porción a 35. Mientras tanto Agus guarda la receta con porciones 6 y carbohidratos por porción 28. El formulario de Ana pasa a porciones 6 (solo lo cambió Agus), conserva carbohidratos por porción 35 (los dos lo cambiaron) y muestra «Otro miembro cambió esta receta.». Si Ana guarda, la receta queda con porciones 6 y carbohidratos por porción 35.

### 8. Calendario

El calendario es del grupo. La pestaña Calendario muestra el mes.

- Todos los miembros ven y cambian el calendario por igual. Quien no es del grupo no lo ve. No se muestra quién agregó o quitó una receta de un día.
- Cada día tiene dos comidas, almuerzo y cena, siempre en ese orden. No hay otras comidas. Una comida puede tener cero, una o varias recetas, y una comida sin recetas no muestra nada en el mes.
- Las recetas de una comida se muestran en el orden en que se agregaron; la nueva va al final. No se reordenan.
- La misma receta puede estar en cualquier cantidad de días y comidas, sin avisos ni límites, pero no dos veces en la misma comida.
- Los días pasados se ven y se cambian igual que los futuros.
- Si falla agregar, quitar o cambiar las personas, se avisa y no cambia nada.
- El calendario muestra el nombre actual de cada receta: si se edita, el nuevo nombre aparece en todos sus días. Si se borra, se quita de todos sus días (sección 7).
- Si el grupo se borra (sección 6), sus días se borran con él. Si una persona sale, los días quedan para los demás.
- La receta abierta no muestra en qué días está.

**El mes**

- Al abrir la app se ve el mes actual; mientras la app sigue abierta, al volver a la pestaña se ve el mes que se estaba mirando. «Hoy» es la fecha del dispositivo.
- El mes se navega con ◀ y ▶, sin límite hacia atrás ni hacia adelante. No hay botón para volver al mes actual.
- El título es el nombre del mes y el año, en castellano: «Diciembre 2026». El día de hoy se marca.
- La semana empieza el domingo.
- En pantalla ancha se ve una grilla de semanas, con las columnas de domingo a sábado; los lugares de días de otros meses quedan vacíos. Cada día muestra su número y debajo el almuerzo y la cena con los nombres completos de sus recetas.
- En pantalla angosta se ve la lista de todos los días del mes, con los vacíos incluidos, cada uno con el nombre del día de la semana y el número («Jueves 17») y sus comidas. En el mes actual la lista arranca mostrando hoy; los días anteriores quedan arriba.
- La grilla y la lista muestran lo mismo; cuál se ve depende solo del ancho de la pantalla. En el mes no se muestra el número de personas de las comidas.

**El día**

- Tocar un día abre su detalle: la fecha completa («Jueves 17 de diciembre»), el almuerzo y la cena, cada uno con sus recetas, una cruz para quitar cada una, un buscador para agregar y el campo «Personas». Desde el detalle se vuelve al mes que se estaba mirando. No se pasa al día anterior o siguiente desde el detalle.
- Cada receta del detalle muestra su nombre y se puede tocar. Tocarla abre la misma pantalla de receta de la sección 7, con «Editar» y «Borrar». Volver lleva al detalle del día. Si se borra desde ahí, se vuelve al detalle del día, donde ya no está.
- La cruz quita la receta de esa comida sin pedir confirmación; la receta sigue en el grupo y en los demás días.

**Agregar una receta a una comida**

- El buscador de una comida sigue las reglas del buscador de Recetas (sección 7): filtra mientras se escribe, sin distinguir mayúsculas ni acentos, en cualquier parte del nombre, de los ingredientes o de la nota, y muestra los nombres en orden alfabético; vacío muestra todas.
- No muestra las recetas que ya están en esa comida. Una receta que está en el almuerzo sí aparece en el buscador de la cena.
- Si el grupo no tiene recetas muestra «Todavía no hay recetas.»; si la búsqueda no encuentra nada, «No hay recetas con «texto».».
- Tocar un resultado agrega esa receta al final de esa comida y cierra el buscador. Si esa receta ya se borró, no se agrega y se avisa como cualquier falla. Si dos miembros la agregan a la vez a la misma comida, queda una sola vez, sin aviso.

**Crear una receta desde el buscador**

- Cuando el buscador tiene texto y no muestra ningún resultado, junto a «No hay recetas con «texto».» aparece «Crear «texto»». No aparece si en el grupo ya hay una receta con ese nombre según la regla de nombre único (sección 7), porque esa receta ya está en esa comida.
- Tocarlo abre el formulario de receta nueva (sección 7) con el nombre completo con el texto tal como se escribió en el buscador; se puede cambiar. Ese nombre no cuenta como cambio de quien edita: «Cancelar» pide «¿Descartar los cambios?» solo si se cambió algo más.
- «Guardar» crea la receta, la agrega al final de esa comida y vuelve al detalle del día, no a la receta. «Cancelar» vuelve al detalle del día sin crear ni agregar nada.
- Si el guardado tiene un error (nombre repetido, largos, etc.), se muestra en el formulario como siempre y no se crea ni se agrega nada. Si falla, se avisa y no cambia nada: nunca queda la receta creada sin agregar a la comida.

**Personas**

- Cada comida guarda para cuántas personas es. Es un número entero de 1 a 50 y puede quedar vacío, igual que Porciones. «0», «1,5» o «60» son un error y no cambian nada. Una comida nueva lo tiene vacío.
- Se ve y se cambia en el detalle del día, uno para el almuerzo y otro para la cena. Se guarda al cambiarlo, sin botón «Guardar»; borrarlo lo deja vacío.
- Es independiente de las recetas: una comida puede tenerlo sin recetas y quitar todas las recetas no lo borra. La app solo lo guarda y lo muestra: no lo compara con las Porciones ni calcula nada con él. Cómo lo usa Compras se decide en esa feature.
- Si dos miembros cambian a la vez el de la misma comida, queda el último que se guardó. La importación de `seed/` (otra feature) lo deja vacío.

**Cambios de otro miembro**

- Los cambios de otro miembro (agregar o quitar recetas de un día, cambiar las personas, editar o borrar una receta) aparecen sin recargar en el mes y en el detalle del día abierto.
- Si otro miembro borra la receta mientras está abierta desde el detalle del día, se vuelve al detalle del día con el aviso «Esta receta se borró.».

Ejemplos: Ana toca el jueves 17 de diciembre y en el almuerzo busca «tarta»; elige «Tarta de zapallo» y queda al final del almuerzo. Si busca de nuevo en el almuerzo, «Tarta de zapallo» ya no se ofrece, pero en la cena sí. Busca «Milanesas», que no existe: ve «No hay recetas con «Milanesas».» y «Crear «Milanesas»»; lo toca, guarda el formulario y vuelve al detalle del jueves 17 con «Milanesas» al final del almuerzo. En «Personas» del almuerzo escribe «4» y queda guardado; «0» o «60» no cambian nada. En un teléfono, el mes de diciembre de 2026 se ve como lista desde «Martes 1» hasta «Jueves 31», y arranca mostrando hoy, con los días anteriores arriba; en una pantalla ancha, el 1 de diciembre (martes) queda en la tercera columna de la primera semana, con domingo y lunes vacíos.

## Pantallas

| Pantalla | Quién la ve | Contenido |
|---|---|---|
| Entrada | Quien no tiene sesión | Botón «Entrar con Google»; aviso si la entrada se canceló o falló |
| Sin grupo | Quien entró y no tiene grupo | Opción «Crear un grupo» y la línea que explica que para sumarse a uno existente hay que abrir su link; aviso «Ya no estás en el grupo «X».» si lo sacaron con la app abierta |
| Crear un grupo | Quien no tiene grupo | Campo del nombre y botón para crear; error si el nombre no cumple las reglas del nombre |
| Pantalla del grupo | Miembros del grupo | Nombre del grupo, lista de miembros con nombre y foto o inicial, link de invitación para copiar, «Nuevo link», «Salir del grupo», «Cerrar sesión», y «Sacar» junto a cada otro miembro solo para quien tiene el permiso; se abre desde el encabezado |
| Pestaña Calendario | Miembros del grupo | Título del mes («Diciembre 2026») con ◀ y ▶; grilla de semanas de domingo a sábado en pantalla ancha, lista de días en pantalla angosta; cada día con su número y el almuerzo y la cena con los nombres de sus recetas; el día de hoy marcado; se ve al abrir la app |
| Detalle del día | Miembros del grupo | Fecha completa («Jueves 17 de diciembre»); almuerzo y cena, cada uno con sus recetas (nombre tocable y cruz para quitar), buscador para agregar, «Crear «texto»» cuando no hay resultados, «Todavía no hay recetas.» o «No hay recetas con «texto».», y «Personas»; vuelve al mes |
| Pestaña Recetas | Miembros del grupo | Buscador y lista de nombres de recetas, botón «+»; «Todavía no hay recetas.» si no hay; «No hay recetas con «texto».» si la búsqueda no encuentra nada |
| Receta | Miembros del grupo | Nombre, ingredientes en orden de carga (cantidad con coma, unidad), «Rinde N porciones» si tiene porciones, carbohidratos por porción y nota si tienen; botones «Editar» y «Borrar»; aviso «Esta receta se borró.» al volver a la lista, o al detalle del día si se abrió desde ahí, si la borró otro miembro |
| Agregar o editar receta | Miembros del grupo | Campos de la receta y filas de ingredientes con sugerencias, «Guardar», «Cancelar»; errores de las reglas de la sección 7, «¿Descartar los cambios?» y «Otro miembro cambió esta receta.» arriba del formulario cuando otro miembro guarda la misma receta y algo de lo que se ve cambia |

## Sincronización

- La lista de miembros, el link de invitación y el permiso de sacar se actualizan sin recargar cuando otro miembro los cambia, para que nadie comparta un link que ya no sirve.
- Las recetas se actualizan sin recargar cuando otro miembro las agrega, edita o borra, en la lista, en la receta abierta y en el formulario de edición abierto (sección 7).
- Quien es sacado con la app abierta pasa sin recargar a la pantalla «Sin grupo» (sección 5).
- El calendario se actualiza sin recargar cuando otro miembro agrega o quita recetas de un día, cambia las personas de una comida, o edita o borra una receta, en el mes y en el detalle del día abierto (sección 8).

## Aspecto y navegación

- **Tema oscuro cálido**: la app usa fondo oscuro (`#161311`), superficies oscuras cálidas y alto contraste legible (sin fondo blanco que encandile), con `color-scheme: dark` y `theme-color` acorde para la PWA.
- **Marca e íconos**: la app se llama «Menú» y muestra su logo vectorial de campana de cocina en el encabezado (legible incluso en tamaños chicos), junto con su favicon e íconos instalables de PWA (`manifest.webmanifest`).
- **Navegación adaptable**: cuando la persona tiene grupo, el encabezado reúne la marca, la barra de navegación con las pestañas existentes y el botón del grupo (marcado como activo cuando se ve la pantalla del grupo). En pantalla angosta (`< 768px`) la barra de pestañas queda fija abajo; en pantalla ancha (`>= 768px`) queda integrada en el encabezado fijo arriba, sin barra inferior.
