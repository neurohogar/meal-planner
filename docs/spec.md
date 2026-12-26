# Project Specification

## Summary

Menú es una app web instalable (PWA) para que un grupo de personas cargue recetas, arme el menú del mes y saque la lista de compras. Cada persona entra con su cuenta de Google y pertenece a un solo grupo; solo ve y modifica lo de su grupo. Esta versión cubre entrar, crear un grupo, invitar con un link, ver los miembros, sacar a alguien, salir y borrar, las recetas del grupo, el calendario del mes, la lista de compras y el uso sin conexión (ver lo último que se cargó y tildar en Compras), con la instalación como app. La app no tiene reglas ni avisos sobre las comidas: los carbohidratos son solo un dato.

## Domain Rules

### 1. Entrar

- Se entra solo con el botón «Entrar con Google», y puede entrar cualquier cuenta de Google, sin aprobación previa.
- La sesión queda abierta hasta que la persona toca «Cerrar sesión», también cuando no hay conexión (sección 10).
- «Cerrar sesión» vale solo para ese dispositivo, no saca a la persona de su grupo y nunca borra el grupo, aunque sea la última persona. Al volver a entrar ve el mismo grupo. Lo que la app guardó en ese dispositivo se borra al cerrar sesión (sección 10).
- La pantalla de entrada muestra, arriba del botón «Entrar con Google», «Elegí qué comen en el mes y sacá la lista de compras.» (destacado) y «Compartilo con tu casa: todos ven y cambian el mismo menú.».
- Si quien no tiene sesión abre un link de invitación, la pantalla de entrada muestra, en lugar de esos textos, «Te invitaron a un grupo de Menú.» (destacado) y «Entrá con Google para sumarte y ver las recetas, el calendario y las compras del grupo.». Se ve con cualquier link de invitación, sirva o no: el link no se revisa antes de entrar, y nunca se nombra el grupo (sección 2). Al entrar con Google se aplica la sección 4 como siempre: un link que ya no sirve muestra «Este link de invitación ya no sirve. Pedí uno nuevo.», el link del propio grupo entra normalmente y el de otro grupo muestra la pregunta de cambio de grupo.
- Si se cancela o falla la entrada con Google, se vuelve a la pantalla de entrada con un aviso y con los mismos textos de antes (los de la invitación si se venía de un link, los otros si no), y se puede reintentar sin perder la invitación que se estaba abriendo. Si falla cualquier otra acción, se avisa y no cambia nada; la excepción son los tildes de Compras que no se pudieron guardar por falta de conexión (sección 10).

Ejemplo: Ana abre el link de «Casa», todavía no entró, toca «Entrar con Google» y cancela. Ve la pantalla de entrada con un aviso; toca de nuevo «Entrar con Google», entra y queda unida a «Casa».

### 2. Grupo

- Cada persona está en un solo grupo, o en ninguno.
- Quien no pertenece a un grupo no ve su nombre, sus miembros ni sus datos. La única excepción es el nombre del grupo en la pregunta de cambio de grupo (sección 4).
- Quien entra sin grupo y sin link ve la opción «Crear un grupo» y una línea que explica que para sumarse a un grupo existente tiene que abrir su link. Al tocar «Crear un grupo», el foco queda en el campo del nombre.
- El nombre del grupo es obligatorio, sin contar espacios al principio y al final, y tiene hasta 40 caracteres. Puede repetirse entre grupos. Lo que identifica al grupo es su link.
- El error del nombre del grupo queda asociado a su campo para los lectores de pantalla.
- El nombre del grupo no se puede cambiar.
- Quien crea un grupo queda como su primer miembro y es quien puede sacar a otros miembros (sección 5).
- Después de crear un grupo o unirse a uno se ve la pantalla del grupo.
- Mientras el grupo no tiene recetas (sección 7), la pantalla del grupo muestra, arriba de los miembros, «El grupo ya está listo.» (destacado), «Empezá por elegir una comida, o pasale el link de invitación a quien quieras sumar.» y el botón «Elegir la primera comida». Lo ve cualquier miembro, también quien se sumó con el link, cada vez que abre la pantalla del grupo. El botón abre la pestaña Calendario igual que tocarla en la barra: el mes actual al abrir la app, o el que se estaba mirando si ya se había navegado (sección 8).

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
- La persona sacada pierde el acceso en el momento. Si tiene la app abierta, pasa sin recargar a la pantalla de quien no tiene grupo con el aviso «Ya no estás en el grupo «X».»; si no, ve esa pantalla, sin el aviso, la próxima vez que entra. Lo que había cargado queda en el grupo. Si estaba sin conexión, se entera cuando vuelve la conexión (sección 10).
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
- Quien tiene grupo, al abrir la app, al volver a entrar o al abrir el link de su propio grupo, ve la pestaña Calendario en el mes actual (sección 8). La pantalla del grupo se abre desde el encabezado. Después de crear un grupo o unirse se sigue viendo la pantalla del grupo (sección 2). La barra de navegación muestra solo las pestañas que ya existen, con Calendario, Recetas y Compras en ese orden, de izquierda a derecha: en pantalla angosta queda fija abajo y en pantalla ancha va en el encabezado fijo arriba.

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
- Porciones es un dato opcional: vacío se acepta; «0», «1,5» o «60» no. La receta muestra «Rinde N porciones» solo si Porciones está cargado (con 1 porción, «Rinde 1 porción», en singular); si está vacío no se muestra nada. La app guarda y muestra Porciones, y Compras lo usa para ajustar las cantidades (sección 9). La importación de `seed/` (otra feature) deja Porciones vacío.
- Los carbohidratos por porción son solo un dato: la app no pone límites ni avisos sobre ellos.
- Los ingredientes se muestran en el orden en que se cargaron. Al editar se pueden agregar, cambiar y quitar, pero no reordenar.

**Nombre único**

- No puede haber dos recetas con el mismo nombre en un grupo. Se comparan sin distinguir mayúsculas, acentos ni espacios de los bordes. Si ya existe, al guardar sale «Ya hay una receta «X».», donde X es el nombre de la receta que ya existe, tal como está guardado.
- El control se hace al guardar, contra las demás recetas del grupo. Una receta no choca consigo misma: al editar, cambiar solo mayúsculas, acentos o espacios de los bordes de su propio nombre se acepta.
- Si dos personas guardan a la vez recetas con el mismo nombre, la primera se guarda y la segunda recibe ese error sin que cambie nada.
- Esta regla vale para toda forma de cargar recetas, también el script de Claude y la importación de `seed/`, que son otras features.

**Lista y buscador**

- La lista muestra solo el nombre de cada receta, en orden alfabético sin distinguir mayúsculas ni acentos. Al volver de una receta, la lista se ve donde estaba (sección «Lugar en la pantalla, foco y atrás»). Tocar una receta la abre con todos sus datos y los botones «Editar» y «Borrar».
- El buscador filtra mientras se escribe, sin distinguir mayúsculas ni acentos, y encuentra el texto en cualquier parte, no solo al principio. Con el buscador vacío se ven todas.
- Busca en el nombre de la receta, en los nombres de sus ingredientes y en la nota; no busca en cantidades, unidades, porciones ni carbohidratos por porción. Los resultados siguen el orden de la lista y muestran solo el nombre, aunque el texto esté en un ingrediente o en la nota.
- El botón «+» tiene el nombre accesible «Agregar receta».
- Sin recetas, la pestaña Recetas muestra «Todavía no hay recetas. Tocá + para agregar la primera.», escriba o no algo en el buscador, y el botón «+». Con recetas, si la búsqueda no encuentra nada, muestra «No hay recetas con «texto».», donde texto es lo escrito en el buscador.

**Grupo sin recetas**

- Que el grupo no tiene recetas se sabe recién cuando las recetas se leyeron o hay recetas guardadas en el dispositivo (sección 10). Mientras se leen sin nada guardado, Recetas muestra «Cargando…», y la pantalla del grupo, el calendario y el buscador del día no muestran su pista (secciones 2 y 8).
- Las pistas de «Grupo sin recetas» son: la de la pantalla del grupo (sección 2), la del calendario y la del buscador del día (sección 8) y la de Recetas (más arriba). Se ven solo mientras el grupo no tiene recetas: desaparecen sin recargar cuando el grupo pasa a tener una receta, también si la agregó otro miembro, y vuelven si se borran todas.
- Sin conexión y sin recetas, Recetas muestra solo «Todavía no hay recetas.»; la pista del calendario y la de la pantalla del grupo, con su botón, no se ven, y el buscador del día muestra solo «Todavía no hay recetas.». Vuelven al volver la conexión.

**Sugerencias**

- Al escribir el nombre de un ingrediente o una unidad, la app sugiere los que ya se usan en las recetas del grupo, pero se puede escribir cualquier cosa.
- Las sugerencias salen de los nombres de ingredientes y de las unidades que hay en ese momento en las recetas del grupo. Cada una aparece una vez, sin distinguir mayúsculas ni acentos, y se muestra tal como está guardada en alguna receta. Encuentran el texto en cualquier parte, como el buscador. Elegir una sugerencia completa el campo con ese texto. Lo que solo estaba en recetas borradas deja de sugerirse.

**Agregar, editar y borrar**

- «Guardar» guarda y vuelve a la receta. «Cancelar» vuelve sin guardar y, si se cambió algo, pide confirmación: «¿Descartar los cambios?». Esa pregunta y los errores al guardar se ven sin desplazarse, y al tocar «Guardar» con errores se va al primero (sección «Lugar en la pantalla, foco y atrás»).
- «Borrar» pide confirmación: «¿Borrar «X»? También se quita de los días del calendario donde está. No se puede deshacer.» Si confirma, la receta desaparece del grupo y se quita de todos los días del calendario donde estaba, pasados y futuros.
- Si falla agregar, editar o borrar, se avisa y no cambia nada; el aviso se ve sin desplazarse. Sin conexión no se pueden agregar, editar ni borrar recetas (sección 10).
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
- Si otro miembro borra una receta mientras alguien la ve o la edita, se vuelve a la lista con el aviso «Esta receta se borró.», que se ve sin desplazarse, y lo que se estaba editando no se guarda. Si la receta se había abierto desde el detalle de un día (sección 8), se vuelve a ese detalle con el mismo aviso.

Ejemplos: «  Limón  » como ingrediente se guarda como «Limón». Una cantidad «1,5» o «1.5» se guarda igual y se muestra «1,5»; «0» o «mucho» no se aceptan. «Lechuga» con cantidad 1 y sin unidad se acepta. Si existe «Tarta de zapallo», guardar otra receta «tarta de zapállo » da «Ya hay una receta «Tarta de zapallo».». Con «Limón» como ingrediente de «Limonada», buscar «limon» muestra «Limonada». Porciones «4» se muestra «Rinde 4 porciones»; «0», «1,5» y «60» no se aceptan. Ana edita «Tarta de zapallo» (porciones 4, carbohidratos por porción 30, nota «Horno fuerte») y cambia los carbohidratos por porción a 35. Mientras tanto Agus guarda la receta con porciones 6 y carbohidratos por porción 28. El formulario de Ana pasa a porciones 6 (solo lo cambió Agus), conserva carbohidratos por porción 35 (los dos lo cambiaron) y muestra «Otro miembro cambió esta receta.». Si Ana guarda, la receta queda con porciones 6 y carbohidratos por porción 35.

### 8. Calendario

El calendario es del grupo. La pestaña Calendario muestra el mes.

- Todos los miembros ven y cambian el calendario por igual. Quien no es del grupo no lo ve. No se muestra quién agregó o quitó una receta de un día.
- Cada día tiene dos comidas, almuerzo y cena, siempre en ese orden. No hay otras comidas. Una comida puede tener cero, una o varias recetas, y una comida sin recetas no muestra nada en el mes.
- Las recetas de una comida se muestran en el orden en que se agregaron; la nueva va al final. No se reordenan.
- La misma receta puede estar en cualquier cantidad de días y comidas, sin avisos ni límites, pero no dos veces en la misma comida.
- Los días pasados se ven y se cambian igual que los futuros.
- Si falla agregar, quitar o cambiar las personas, se avisa y no cambia nada. Sin conexión no se pueden hacer esos cambios (sección 10).
- El calendario muestra el nombre actual de cada receta: si se edita, el nuevo nombre aparece en todos sus días. Si se borra, se quita de todos sus días (sección 7).
- Si el grupo se borra (sección 6), sus días se borran con él. Si una persona sale, los días quedan para los demás.
- La receta abierta no muestra en qué días está.

**El mes**

- Al abrir la app se ve el mes actual; mientras la app sigue abierta, al volver a la pestaña se ve el mes que se estaba mirando, a la altura en que se lo dejó (sección «Lugar en la pantalla, foco y atrás»). «Hoy» es la fecha del dispositivo.
- El mes se navega con ◀ y ▶, sin límite hacia atrás ni hacia adelante. No hay botón para volver al mes actual.
- El título es el nombre del mes y el año, en castellano: «Diciembre 2026». El día de hoy se marca.
- La semana empieza el domingo.
- En pantalla ancha se ve una grilla de semanas, con las columnas de domingo a sábado; los lugares de días de otros meses quedan vacíos. Cada día muestra su número y debajo el almuerzo y la cena con los nombres completos de sus recetas.
- En pantalla angosta se ve la lista de todos los días del mes, con los vacíos incluidos, cada uno con el nombre del día de la semana y el número («Jueves 17») y sus comidas. En el mes actual la lista arranca mostrando hoy, al abrir la app y al cambiar de mes con ◀ y ▶; los días anteriores quedan arriba.
- La grilla y la lista muestran lo mismo; cuál se ve depende solo del ancho de la pantalla. En el mes no se muestra el número de personas de las comidas.
- Mientras el grupo no tiene recetas (sección 7), el calendario muestra «Tocá un día para elegir el almuerzo y la cena.» arriba de los días: arriba de la grilla en pantalla ancha y de la lista en pantalla angosta, en cualquier mes. En un mes que muestra «Sin conexión no se puede ver este mes.» no hay días y no se ve.

**El día**

- Tocar un día abre su detalle: la fecha completa («Jueves 17 de diciembre»), el almuerzo y la cena, cada uno con sus recetas, una cruz para quitar cada una, un buscador para agregar y el campo «Personas». Desde el detalle se vuelve al mes que se estaba mirando, que se ve donde estaba. No se pasa al día anterior o siguiente desde el detalle.
- Cada receta del detalle muestra su nombre y se puede tocar. Tocarla abre la misma pantalla de receta de la sección 7, con «Editar» y «Borrar». Volver lleva al detalle del día, que se ve donde estaba. Si se borra desde ahí, se vuelve al detalle del día, donde ya no está.
- La cruz quita la receta de esa comida sin pedir confirmación; la receta sigue en el grupo y en los demás días.

**Agregar una receta a una comida**

- El buscador de una comida sigue las reglas del buscador de Recetas (sección 7): filtra mientras se escribe, sin distinguir mayúsculas ni acentos, en cualquier parte del nombre, de los ingredientes o de la nota, y muestra los nombres en orden alfabético; vacío muestra todas.
- Los resultados tienen un alto máximo, de unos seis a la vez, y el resto se ve deslizando dentro de la lista; lo demás del día queda debajo, en su lugar, así la cena no queda lejos del buscador del almuerzo aunque haya muchas recetas. El número exacto lo puede ajustar el diseño.
- «Escape» cierra el buscador y el foco queda en el campo «Buscar o crear receta».
- No muestra las recetas que ya están en esa comida. Una receta que está en el almuerzo sí aparece en el buscador de la cena.
- El campo para agregar una receta a un día dice siempre «Buscar o crear receta». Sigue las reglas de la sección 10: sin conexión se ve apagado.
- Si el grupo no tiene recetas, con el buscador vacío muestra «Todavía no hay recetas. Escribí un nombre para crear la primera.»; con texto escrito muestra «Todavía no hay recetas.» junto a «Crear «texto»» (más abajo). Si el grupo tiene recetas y la búsqueda no encuentra nada, «No hay recetas con «texto».».
- Tocar un resultado agrega esa receta al final de esa comida y cierra el buscador. Si esa receta ya se borró, no se agrega y se avisa como cualquier falla. Si dos miembros la agregan a la vez a la misma comida, queda una sola vez, sin aviso.

**Crear una receta desde el buscador**

- Cuando el buscador tiene texto y no muestra ningún resultado, junto a «No hay recetas con «texto».» (o a «Todavía no hay recetas.» si el grupo no tiene ninguna) aparece «Crear «texto»». No aparece si en el grupo ya hay una receta con ese nombre según la regla de nombre único (sección 7), porque esa receta ya está en esa comida.
- Tocarlo abre el formulario de receta nueva (sección 7) con el nombre completo con el texto tal como se escribió en el buscador; se puede cambiar. Ese nombre no cuenta como cambio de quien edita: «Cancelar» pide «¿Descartar los cambios?» solo si se cambió algo más.
- «Guardar» crea la receta, la agrega al final de esa comida y vuelve al detalle del día, no a la receta. «Cancelar» vuelve al detalle del día sin crear ni agregar nada. Al volver, el detalle se ve donde estaba.
- Si el guardado tiene un error (nombre repetido, largos, etc.), se muestra en el formulario como siempre y no se crea ni se agrega nada. Si falla, se avisa y no cambia nada: nunca queda la receta creada sin agregar a la comida.

**Personas**

- Cada comida guarda para cuántas personas es. Es un número entero de 1 a 50 y puede quedar vacío, igual que Porciones. «0», «1,5» o «60» son un error y no cambian nada. Una comida nueva lo tiene vacío.
- Se ve y se cambia en el detalle del día, uno para el almuerzo y otro para la cena. Se guarda al cambiarlo, sin botón «Guardar»; borrarlo lo deja vacío.
- Es independiente de las recetas: una comida puede tenerlo sin recetas y quitar todas las recetas no lo borra. La app no lo compara con las Porciones ni avisa nada; Compras lo usa para ajustar las cantidades (sección 9).
- Si dos miembros cambian a la vez el de la misma comida, queda el último que se guardó. La importación de `seed/` (otra feature) lo deja vacío.

**Cambios de otro miembro**

- Los cambios de otro miembro (agregar o quitar recetas de un día, cambiar las personas, editar o borrar una receta) aparecen sin recargar en el mes y en el detalle del día abierto.
- Si otro miembro borra la receta mientras está abierta desde el detalle del día, se vuelve al detalle del día con el aviso «Esta receta se borró.», que se ve sin desplazarse.

Ejemplos: Ana toca el jueves 17 de diciembre y en el almuerzo busca «tarta»; elige «Tarta de zapallo» y queda al final del almuerzo. Si busca de nuevo en el almuerzo, «Tarta de zapallo» ya no se ofrece, pero en la cena sí. Busca «Milanesas», que no existe: ve «No hay recetas con «Milanesas».» y «Crear «Milanesas»»; lo toca, guarda el formulario y vuelve al detalle del jueves 17 con «Milanesas» al final del almuerzo. En «Personas» del almuerzo escribe «4» y queda guardado; «0» o «60» no cambian nada. En un teléfono, el mes de diciembre de 2026 se ve como lista desde «Martes 1» hasta «Jueves 31», y arranca mostrando hoy, con los días anteriores arriba; en una pantalla ancha, el 1 de diciembre (martes) queda en la tercera columna de la primera semana, con domingo y lunes vacíos.

### 9. Compras

Las compras son del grupo. La pestaña Compras muestra la lista de lo que hay que comprar para las comidas de un rango de fechas.

- La lista y los tildes son del grupo: todos los miembros ven la misma lista y tildan y destildan por igual. Quien no es del grupo no los ve. No se muestra quién tildó un ítem ni cuándo.
- La pestaña Compras queda a la derecha de Recetas.
- No se agregan a mano ítems que no vienen de recetas, no se quitan ítems de la lista (para lo que ya hay en casa está el tilde), no hay «Destildar todo» y no se comparte ni se copia la lista. Cada ítem muestra su nombre y su cantidad, no de qué recetas viene.
- La lista usa los datos actuales: si se edita una receta, sus ingredientes nuevos cuentan en todas sus comidas; si se borra, deja de contar porque se quita de sus días (sección 7).
- Si el grupo se borra (sección 6), sus tildes se borran con él. Si una persona sale, los tildes quedan para los demás.

**El rango**

| Rango | Días que incluye |
|---|---|
| Esta semana | De domingo a sábado de la semana de hoy |
| Semana que viene | De domingo a sábado de la semana siguiente |
| Este mes | Del 1 al último día del mes de hoy |
| Elegir fechas | Desde la fecha de inicio hasta la de fin, las dos incluidas |

- «Hoy» es la fecha del dispositivo, como en el calendario (sección 8).
- «Esta semana» y «Este mes» incluyen los días que ya pasaron, completos. Mientras el rango sea el mismo, la lista no cambia de un día al otro. Los rangos se definen por sus fechas: «Semana que viene» y «Elegir fechas» no cambian con el día.
- Al abrir la app, Compras muestra «Esta semana»; mientras la app sigue abierta, al volver a la pestaña se ve el rango que se había elegido, a la altura en que se la dejó; la primera vez que se abre se ve desde arriba, con el rango (sección «Lugar en la pantalla, foco y atrás»).
- «Elegir fechas» pide las dos fechas. Un rango de un solo día se acepta y no hay largo máximo ni límite hacia atrás o adelante. Si la fecha de fin es anterior a la de inicio, se avisa «La fecha de fin no puede ser anterior a la de inicio.» y no se muestra lista.
- La lista muestra las fechas del rango elegido: «Del 13 al 19 de diciembre»; si cruza de mes, «Del 27 de diciembre al 2 de enero»; si cruza de año, también el año de cada fecha: «Del 27 de diciembre de 2026 al 2 de enero de 2027». Un rango de un solo día se escribe igual: «Del 13 al 13 de diciembre».

**Qué entra en la lista**

- Entran todas las recetas de todas las comidas (almuerzo y cena) de los días del rango. Una receta cuenta una vez por cada comida en la que está: si está en tres comidas, sus ingredientes se suman tres veces. Un ingrediente repetido dentro de una misma receta (sección 7) cuenta cada vez que aparece. Una receta sin ingredientes no agrega nada.
- Los ingredientes con el mismo nombre y la misma unidad forman un solo ítem y sus cantidades se suman. Nombre y unidad se comparan sin distinguir mayúsculas, acentos ni espacios de los bordes, igual que el nombre único de las recetas (sección 7). No se juntan singulares con plurales ni sinónimos («Huevo» y «Huevos», «Morrón» y «Pimiento» son ítems distintos) y no se convierten unidades («g» y «kg», «ml» y «l» son unidades distintas). Un ingrediente sin unidad es una unidad más: «Lechuga 1» y «Lechuga 1» suman 2.
- El mismo ingrediente con unidades distintas son ítems distintos, cada uno con su tilde: «Cebolla 300 g» y «Cebolla 1» se ven como dos ítems.
- Cantidades según las personas: cada cantidad de la receta se multiplica por las Personas de esa comida ÷ las Porciones de la receta, y después se suma con las demás. Los ingredientes sin cantidad no se ajustan. Si la comida no tiene Personas o la receta no tiene Porciones, esa receta en esa comida cuenta tal como está cargada, aunque en otras comidas sí se ajuste. La lista no indica qué se ajustó.
- Una comida cuenta como elegida cuando tiene al menos una receta; una comida con solo Personas no cuenta. Si el rango no tiene ningún ítem se ve, siempre (haya o no recetas en el grupo): sin ninguna comida elegida, «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.»; con comidas elegidas pero sin ningún ingrediente en sus recetas, «Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.». Si la fecha de fin es anterior a la de inicio se ve solo el aviso de arriba, y en un rango sin guardar sin conexión, solo el de la sección 10. Mientras se lee el rango se ve «Cargando…».

Ejemplo: «Pechuga de pollo 400 g» en una receta que rinde 4, en una comida de 3 personas y en otra sin Personas, da «Pechuga de pollo 700 g» (300 g + 400 g).

**Cómo se ve cada ítem**

- Cada ítem se muestra con su nombre y, si tiene, su cantidad sumada y su unidad, como en la receta (sección 7): «Pechuga de pollo 1100 g», «Lechuga 1,5», «Perejil atado». Un ítem sin cantidad se muestra una sola vez, solo con su nombre (y su unidad, si tiene), aunque esté en varias recetas («Ajo»).
- El nombre y la unidad se muestran tal como están guardados en la primera aparición del rango (por fecha, almuerzo antes que cena y orden en la comida).
- La suma se hace con las cantidades exactas y se redondea solo al mostrarla: a 2 decimales como mucho, la mitad para arriba, con coma, sin separador de miles y sin ceros de más («225 g», «0,75», «1,5», «0,33» para un tercio). Si lo exacto es mayor que cero pero redondeado da 0, se muestra «0,01». No se redondea a enteros, aunque sea algo que se compra por unidad («Lechuga 0,75»).
- «y más» va cuando el ítem tiene en el rango al menos una aparición con cantidad y al menos una sin cantidad, después de la cantidad y la unidad: «Huevos 2 y más», «Perejil 1 atado y más». Si ninguna aparición tiene cantidad, se ve solo el nombre (y la unidad), sin «y más» («Ajo»). El ajuste según las personas no cambia esto.
- Orden: alfabético por el nombre que se ve, sin distinguir mayúsculas ni acentos, como la lista de recetas (sección 7). Si dos ítems tienen el mismo nombre con unidades distintas, va primero el que no tiene unidad y después los demás por orden alfabético de la unidad. Primero van todos los ítems sin tildar y después todos los tildados, cada parte en ese orden. Los tildados se ven tachados.

**Los tildes**

- Los tildes se guardan por grupo, rango (fecha de inicio y de fin) e ítem (nombre y unidad, comparados como en «Qué entra en la lista»). Un tilde vale solo para ese rango exacto: lo tildado en «Esta semana» no aparece tildado en «Este mes» ni en «Semana que viene»; «Elegir fechas» con las mismas fechas que «Esta semana» muestra los mismos tildes; y cuando empieza otra semana, «Esta semana» es otro rango y arranca sin tildes.
- Tildar y destildar se guarda al tocar, sin botón «Guardar». Al tildar, el ítem pasa enseguida a la parte de los tildados; al destildarlo, vuelve a su lugar entre los pendientes. Si el tilde llega y es rechazado, se avisa «Algo falló y no se cambió nada. Probá de nuevo.» y el ítem vuelve a como estaba. Al tildar o destildar, la pantalla se queda donde estaba y el foco sigue en ese ítem (sección «Lugar en la pantalla, foco y atrás»). Si no se pudo guardar por falta de conexión, no se avisa: queda para mandarse después, y sin conexión se puede tildar y destildar (sección 10). Si dos miembros tildan o destildan a la vez el mismo ítem, queda el último que se guardó.
- Un tilde confirma lo que se veía: guarda la cantidad que se veía después del nombre, el número ya redondeado junto con el «y más». Si esa cantidad cambia por cualquier causa (agregar o quitar recetas de una comida, cambiar Personas o Porciones, editar los ingredientes de una receta), el ítem se destilda y aparece sin tildar con la cantidad nueva, aunque el cambio lo haya hecho quien lo tildó y aunque la cantidad baje; aparecer o desaparecer «y más» también cuenta. Al destildarse no sale ningún aviso. Volver después a la cantidad anterior no lo vuelve a tildar.
- Si lo que se ve no cambia (por ejemplo, se cambió solo una mayúscula del nombre, o un ajuste que redondeado da lo mismo), el tilde queda. Un ítem sin cantidad («Ajo») queda tildado mientras se siga viendo sin cantidad; si otra receta le agrega cantidad y pasa a verse «Ajo 1 y más», se destilda.
- Un ítem que desaparece de la lista y vuelve en el mismo rango vuelve tildado solo si se ve con la misma cantidad que cuando se tildó.

**Cambios de otro miembro**

- Los tildes de otro miembro y los cambios del calendario (agregar o quitar recetas de un día, cambiar las personas) y de las recetas (editar o borrar) que cambian la lista aparecen sin recargar. Sin conexión aparecen cuando vuelve (sección 10).

Ejemplos: hoy es el jueves 17 de diciembre de 2026. «Esta semana» muestra «Del 13 al 19 de diciembre» y «Este mes», «Del 1 al 31 de diciembre». «Huevos 2» en una receta y «Huevos» sin cantidad en otra dan «Huevos 2 y más». Ana tilda «Huevos 2 y más»; después Beto agrega al almuerzo del sábado otra receta con «Huevos 3»: «Huevos 5 y más» aparece sin tildar. Ana tilda «Cebolla 300 g» en «Esta semana»; en «Este mes» ese ítem sigue sin tildar.

### 10. Sin conexión e instalación

- La app está «sin conexión» cuando el dispositivo dice que no tiene conexión o cuando no puede leer los datos. Una conexión lenta no cuenta: mientras se espera, se ve lo guardado, y lo que se manda espera la respuesta con los botones bloqueados, sin darlo por fallido antes de tiempo. Si la señal va y viene y algo no se pudo guardar, sigue la regla de siempre: se avisa y no cambia nada (sección 1), salvo los tildes (más abajo).
- Sin conexión la app se abre y funciona igual en la app instalada y en una pestaña del navegador, en cualquier dispositivo donde se haya abierto antes con conexión.

**Qué se guarda en el dispositivo**

- Se guarda lo último que la app recibió del grupo, incluidos los cambios de otro miembro que llegaron sin recargar: las recetas, los días del calendario, la lista de compras con sus tildes y la pantalla del grupo (nombre, miembros y link). Se guarda por persona y grupo, y no vence mientras la sesión siga abierta.
- Cada vez que la app tiene conexión guarda, aunque no se hayan abierto: todas las recetas; los días del mes de hoy y del siguiente; los días que falten para completar «Esta semana» y «Semana que viene» (secciones 8 y 9); y los tildes de todos los rangos cuyos días estén guardados. Además conserva los otros meses que se miraron, tal como se recibieron.
- Un día está guardado cuando la app recibió su contenido, aunque no tenga comidas. Un mes está disponible sin conexión solo si todos sus días están guardados; un rango de Compras, solo si todos sus días lo están.
- Al abrir la app con conexión, si hay algo guardado se ve enseguida, sin «Cargando…», y se actualiza sin recargar ni avisar cuando llegan los datos.
- Una versión nueva de la app se baja sola y se usa la próxima vez que se abre, sin aviso ni botón; nunca recarga la app mientras se usa. Lo guardado se conserva al cambiar de versión.

**Qué se ve sin conexión**

- Todo lo que es mirar funciona sobre lo guardado: cambiar de pestaña, navegar el mes con ◀ y ▶, abrir un día y una receta, el buscador de recetas y sus sugerencias, elegir el rango de Compras y copiar el link de invitación. «Hoy» sigue siendo la fecha del dispositivo (sección 8).
- Un mes que no está disponible muestra su título con ◀ y ▶ y, en lugar de los días, «Sin conexión no se puede ver este mes.».
- Un rango de Compras que no está disponible muestra, en lugar de la lista, «Sin conexión no se puede ver la lista de estas fechas.». Si el rango está guardado, los textos de lista vacía de la sección 9 se ven igual. Si la fecha de fin es anterior a la de inicio, se avisa lo de la sección 9 y no se muestra lista.
- Si la foto de Google de un miembro no está disponible, se ve la inicial del nombre (sección 3).
- Copiar un link que mientras tanto se reemplazó es inofensivo: quien lo abre ve «Este link de invitación ya no sirve. Pedí uno nuevo.» (sección 4).

**El aviso**

- Quien tiene grupo ve arriba, debajo del encabezado, en todas las pantallas y mientras dure la falta de conexión: «Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras.». No dice de cuándo es lo que se ve.
- En las pantallas de entrada y sin grupo no hay aviso fijo: lo que se intente sin conexión falla con el aviso de siempre («No se pudo entrar. Probá de nuevo.» o «Algo falló y no se cambió nada. Probá de nuevo.»).
- Si al abrir sin conexión no hay nada guardado de la persona, se ve solo el aviso hasta que vuelva la conexión. Si nunca entró en ese dispositivo, se ve la pantalla de entrada.

**Qué se puede cambiar sin conexión**

- Solo se puede tildar y destildar en Compras, y «Cerrar sesión». Para quien tiene grupo, los demás botones y campos que cambian algo se ven apagados: agregar, editar y borrar recetas, agregar o quitar recetas de un día (incluido «Crear «texto»»), cambiar Personas, el campo «Buscar o crear receta», «Nuevo link», «Sacar» y «Salir del grupo».
- Un formulario que ya estaba abierto sigue abierto y se puede seguir escribiendo; «Guardar» se prende cuando vuelve la conexión.
- «Cerrar sesión» cierra la sesión en ese dispositivo y borra lo guardado de la persona y su grupo.
- Abrir un link de invitación sin conexión no cambia nada: quien tiene grupo ve lo que había con el aviso, y para usar el link tiene que abrirlo de nuevo con conexión. Quien no tiene sesión ve la pantalla de entrada y, si «Entrar con Google» falla, no pierde la invitación (sección 1).

**Tildes sin conexión**

- Tildar y destildar en Compras funciona sobre lo guardado, con las reglas de la sección 9. Se ve enseguida como cualquier tilde y queda guardado en el dispositivo aunque se cierre la app.
- Los tildes pendientes se mandan cuando vuelve la conexión con la app abierta, o la próxima vez que se abre con conexión. De cada ítem de cada rango se manda solo lo último que se hizo.
- Al mandarlos valen las reglas de la sección 9: si otro miembro tocó el mismo ítem mientras tanto, queda el último que se guardó, que es el que se manda; el tilde confirma la cantidad que se veía al tocar, así que si esa cantidad cambió, el ítem aparece sin tildar con la cantidad nueva.
- Un tilde que no se pudo guardar por falta de conexión, aunque la app creyera tenerla, no avisa ninguna falla: queda pendiente. El aviso «Algo falló y no se cambió nada. Probá de nuevo.» sale solo cuando el tilde llega y es rechazado; ahí el ítem vuelve a como estaba.
- Mientras estén pendientes, los demás miembros no los ven.

**Cuándo se borra lo guardado**

- Lo guardado del grupo se borra del dispositivo, antes de mostrar otra cosa, al cerrar sesión, al pasar a otro grupo con un link, cuando la app se entera de que sacaron a la persona (sección 5) o de que pasó a otro grupo desde otro dispositivo, y cuando la sesión ya no sirve. Otra cuenta que entra en el mismo dispositivo nunca ve lo de la anterior.
- Los tildes pendientes se descartan sin aviso cuando se borra lo guardado. Nunca se mandan a otro grupo ni con otra cuenta.

**Al volver la conexión**

- El aviso desaparece y todo se actualiza sin recargar (Sincronización). Un formulario de receta abierto conserva lo escrito y se actualiza con las reglas de «Formulario abierto cuando otro miembro guarda la misma receta» (sección 7); si la receta se borró mientras tanto, sale «Esta receta se borró.».
- Si sacaron a la persona mientras estaba sin conexión, sigue viendo lo guardado hasta que vuelva la conexión. Al volver se aplica la sección 5: con la app abierta pasa sin recargar a la pantalla sin grupo con «Ya no estás en el grupo «X».», y lo guardado se borra.
- Si la sesión ya no sirve, se ve la pantalla de entrada y lo guardado se borra. Sin conexión la sesión sigue abierta.

**Instalación**

- La app no tiene botón propio para instalarla: se instala con la opción del navegador («Instalar» o «Agregar a pantalla de inicio»), y todo funciona igual sin instalarla.

Ejemplos: hoy es el jueves 17 de diciembre de 2026 y Ana abrió la app con conexión. Quedan guardados todas las recetas, diciembre 2026 y enero 2027 completos, y los tildes de los rangos dentro de esos días. Sin conexión, Ana ve diciembre y enero; febrero 2027, si nunca lo miró, muestra «Sin conexión no se puede ver este mes.». En Compras, «Esta semana» («Del 13 al 19 de diciembre») y «Este mes» se ven, y «Elegir fechas» del 28 de diciembre al 3 de enero también. Del 30 de noviembre al 6 de diciembre muestra «Sin conexión no se puede ver la lista de estas fechas.», porque el 30 de noviembre no está guardado; si Ana había mirado noviembre con conexión, sí se ve. En el súper, sin conexión, Ana tilda «Huevos 2 y más» en «Esta semana»: lo ve tildado enseguida y, aunque el teléfono se bloquee y cierre la app, queda pendiente. Mientras tanto Beto agrega al almuerzo del sábado una receta con «Huevos 3». Cuando Ana abre la app con conexión, el tilde se manda, pero como confirmaba «Huevos 2 y más», «Huevos 5 y más» aparece sin tildar.

## Pantallas

| Pantalla | Quién la ve | Contenido |
|---|---|---|
| Entrada | Quien no tiene sesión | Botón «Entrar con Google» con, arriba, «Elegí qué comen en el mes y sacá la lista de compras.» y «Compartilo con tu casa: todos ven y cambian el mismo menú.»; con un link de invitación, «Te invitaron a un grupo de Menú.» y «Entrá con Google para sumarte y ver las recetas, el calendario y las compras del grupo.» en su lugar; aviso si la entrada se canceló o falló, con los mismos textos |
| Sin grupo | Quien entró y no tiene grupo | Opción «Crear un grupo» y la línea que explica que para sumarse a uno existente hay que abrir su link; aviso «Ya no estás en el grupo «X».» si lo sacaron con la app abierta |
| Crear un grupo | Quien no tiene grupo | Campo del nombre (con el foco al abrir) y botón para crear; error asociado al campo si el nombre no cumple las reglas del nombre |
| Pantalla del grupo | Miembros del grupo | Mientras el grupo no tiene recetas, arriba, «El grupo ya está listo.», «Empezá por elegir una comida, o pasale el link de invitación a quien quieras sumar.» y «Elegir la primera comida»; nombre del grupo, lista de miembros con nombre y foto o inicial, link de invitación para copiar, «Nuevo link», «Salir del grupo», «Cerrar sesión», y «Sacar» junto a cada otro miembro solo para quien tiene el permiso; se abre desde el encabezado |
| Pestaña Calendario | Miembros del grupo | Título del mes («Diciembre 2026») con ◀ y ▶; grilla de semanas de domingo a sábado en pantalla ancha, lista de días en pantalla angosta (arranca mostrando hoy al abrir la app y al cambiar de mes); cada día con su número y el almuerzo y la cena con los nombres de sus recetas; el día de hoy marcado; «Tocá un día para elegir el almuerzo y la cena.» arriba de los días mientras el grupo no tiene recetas; se ve al abrir la app |
| Detalle del día | Miembros del grupo | Fecha completa («Jueves 17 de diciembre»); almuerzo y cena, cada uno con sus recetas (nombre tocable y cruz para quitar), buscador «Buscar o crear receta» para agregar, «Crear «texto»» cuando no hay resultados, «Todavía no hay recetas. Escribí un nombre para crear la primera.» (grupo sin recetas, buscador vacío), «Todavía no hay recetas.» (grupo sin recetas, con texto) o «No hay recetas con «texto».», y «Personas»; los resultados del buscador tienen un alto máximo y se deslizan adentro; vuelve al mes, que se ve donde estaba |
| Pestaña Compras | Miembros del grupo | Rangos «Esta semana», «Semana que viene», «Este mes» y «Elegir fechas» (desde y hasta); fechas del rango («Del 13 al 19 de diciembre»); lista de ítems con nombre, cantidad y unidad, alfabética, con tilde en cada uno y los tildados al final, tachados; «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.» si no hay comidas elegidas, «Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.» si no hay ingredientes; «La fecha de fin no puede ser anterior a la de inicio.» si el rango está al revés; se ve «Esta semana» al abrir la app; la primera vez se ve desde arriba |
| Aviso de sin conexión | Miembros del grupo | «Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras.», arriba, debajo del encabezado, en todas las pantallas, mientras dure la falta de conexión (sección 10) |
| Mes o rango sin guardar | Miembros del grupo, sin conexión | En el calendario, el título del mes con ◀ y ▶ y «Sin conexión no se puede ver este mes.»; en Compras, «Sin conexión no se puede ver la lista de estas fechas.» (sección 10) |
| Pestaña Recetas | Miembros del grupo | Buscador y lista de nombres de recetas, botón «+» (nombre accesible «Agregar receta»); «Todavía no hay recetas. Tocá + para agregar la primera.» si no hay; «No hay recetas con «texto».» si la búsqueda no encuentra nada; al volver de una receta, la lista se ve donde estaba |
| Receta | Miembros del grupo | Nombre, ingredientes en orden de carga (cantidad con coma, unidad), «Rinde N porciones» si tiene porciones, carbohidratos por porción y nota si tienen; botones «Editar» y «Borrar»; aviso «Esta receta se borró.» al volver a la lista, o al detalle del día si se abrió desde ahí, si la borró otro miembro (se ve sin desplazarse); se abre desde arriba |
| Agregar o editar receta | Miembros del grupo | Campos de la receta y filas de ingredientes con sugerencias, «Guardar», «Cancelar»; errores de las reglas de la sección 7 junto a sus campos (al tocar «Guardar» se va al primero), «¿Descartar los cambios?» sin desplazarse, y «Otro miembro cambió esta receta.» arriba del formulario cuando otro miembro guarda la misma receta y algo de lo que se ve cambia; se abre desde arriba |

## Sincronización

- La lista de miembros, el link de invitación y el permiso de sacar se actualizan sin recargar cuando otro miembro los cambia, para que nadie comparta un link que ya no sirve.
- Las recetas se actualizan sin recargar cuando otro miembro las agrega, edita o borra, en la lista, en la receta abierta y en el formulario de edición abierto (sección 7).
- Quien es sacado con la app abierta pasa sin recargar a la pantalla «Sin grupo» (sección 5).
- El calendario se actualiza sin recargar cuando otro miembro agrega o quita recetas de un día, cambia las personas de una comida, o edita o borra una receta, en el mes y en el detalle del día abierto (sección 8).
- La lista de compras y sus tildes se actualizan sin recargar cuando otro miembro tilda o destilda, cambia el calendario (recetas de un día o personas) o edita o borra una receta que cambia la lista (sección 9).
- Las pistas de «Grupo sin recetas» desaparecen sin recargar cuando el grupo pasa a tener una receta, también si la agregó otro miembro, y vuelven si se borran todas (sección 7).
- Sin conexión no hay sincronización: lo que otro miembro cambia aparece cuando vuelve la conexión, sin recargar, y se mandan los tildes pendientes (sección 10).

## Aspecto y navegación

- **Tema oscuro cálido**: la app usa fondo oscuro (`#161311`), superficies oscuras cálidas y alto contraste legible (sin fondo blanco que encandile), con `color-scheme: dark` y `theme-color` acorde para la PWA.
- **Marca e íconos**: la app se llama «Menú» y muestra su logo vectorial de campana de cocina en el encabezado (legible incluso en tamaños chicos), junto con su favicon e íconos instalables de PWA (`manifest.webmanifest`). La instalación y el uso sin conexión están en la sección 10.
- **Navegación adaptable**: cuando la persona tiene grupo, el encabezado reúne la marca, la barra de navegación con las pestañas existentes y el botón del grupo (marcado como activo cuando se ve la pantalla del grupo). En pantalla angosta (`< 768px`) la barra de pestañas queda fija abajo; en pantalla ancha (`>= 768px`) queda integrada en el encabezado fijo arriba, sin barra inferior.
- **Vista previa al compartir**: al compartir el link de la app (por ejemplo en WhatsApp) se ve el título «Menú», la descripción «Elegí qué comen en el mes, compartilo con tu casa y sacá la lista de compras.» y una imagen con el logo. Es la misma para cualquier link de la app, sea de invitación o no, y no muestra datos del grupo.
- **Botón «Volver»**: el de la pantalla del día y el de la receta no tiene el texto pegado al borde izquierdo.

### Lugar en la pantalla, foco y atrás

Reglas generales de toda la app. Las secciones 7, 8, 9 y 10 y la tabla de Pantallas remiten acá.

**Lugar en la pantalla**

- Una pantalla que se abre (un día, una receta, un formulario) se ve desde arriba.
- Al volver a una pantalla, con «Volver», «Cancelar», «Guardar», al borrar o con el atrás, se la ve donde estaba, con lo mismo escrito en su buscador. Vale para la lista de Recetas al volver de una receta, el detalle del día al volver de una receta o del formulario de «Crear «texto»», la receta al volver del formulario, y el mes al volver de un día, en pantalla angosta y en pantalla ancha.
- Cada pestaña recuerda a qué altura quedó mientras la app sigue abierta: al volver a una pestaña se ve donde se la dejó. La primera vez que se abre Compras o Recetas se ve desde arriba, con el rango o el buscador. El Calendario arranca como dice la sección 8 (el mes actual y, en pantalla angosta, mostrando hoy) al abrir la app y al cambiar de mes con ◀ y ▶.
- Mover el foco nunca desplaza la pantalla por sí solo, salvo para ir al primer error al tocar «Guardar». Ejemplo: al tildar un ítem en Compras, el ítem pasa a la parte de los tildados y la pantalla se queda donde estaba, aunque el foco siga en ese ítem.
- Las preguntas y avisos que salen por algo que tocó la persona en las pantallas de receta y del grupo se ven sin desplazarse, en el lugar que ya dice este spec: «¿Descartar los cambios?», «¿Borrar «X»?», las preguntas de salir, sacar y cambiar de grupo, y «Algo falló y no se cambió nada. Probá de nuevo.». Lo mismo vale para «Esta receta se borró.» al volver: se ve sin desplazarse y la pantalla igual queda donde estaba.
- Al tocar «Guardar» con errores, la pantalla va al primer error del formulario, el de más arriba, y el foco queda en su campo. Los demás errores siguen junto a sus campos.

**Foco**

- Al abrir un día, una receta o un formulario, el foco va al título de esa pantalla (la fecha, el nombre de la receta, el primer campo del formulario, como en «Crear un grupo»). Al volver, el foco vuelve a lo que se tocó para abrirla (el día en el mes, la receta en la lista o en el día). Si eso ya no está (la receta se borró), va al título de la pantalla a la que se volvió.
- Al tildar o destildar en Compras, el foco sigue en el mismo ítem aunque pase a la otra parte de la lista.

**El atrás**

El atrás del navegador, y el gesto o el botón de atrás del teléfono, vuelve a la pantalla anterior dentro de la app en vez de salir de ella.

| Desde | El atrás lleva a |
|---|---|
| Un día | El mes |
| Una receta | La lista de Recetas, o el día desde donde se abrió |
| El formulario de receta | Lo mismo que «Cancelar»: la receta, la lista o el día |
| «Crear un grupo» | La pantalla sin grupo |
| La pantalla del grupo | La pestaña que se veía antes, o el Calendario si no había ninguna (al terminar de crear un grupo o de unirse) |
| Recetas o Compras, sin nada abierto | El Calendario |
| El Calendario, sin nada abierto | Sale de la app |

- Cambiar de mes con ◀ y ▶, elegir un rango en Compras y escribir en un buscador no cuentan como pantallas. Las pestañas que se tocaron no se van guardando: el atrás desde Recetas o Compras va directo al Calendario.
- En el formulario con cambios, el atrás hace lo mismo que «Cancelar»: pide «¿Descartar los cambios?», y si se contesta «Cancelar» se sigue en el formulario con lo escrito; sin cambios, sale sin preguntar.
- Con una pregunta abierta («¿Descartar los cambios?», «¿Borrar «X»?», salir, sacar, cambiar de grupo), el atrás la contesta «Cancelar»: se cierra y no cambia nada. Con el buscador del día abierto, el atrás lo cierra igual que «Escape» y se queda en el día. El atrás nunca confirma nada.
- Mientras algo se está guardando o borrando, el atrás no hace nada, como los botones bloqueados (sección 10).
- En la primera pantalla el atrás hace lo de siempre en el navegador (sale de la app, o vuelve a la página de donde se vino); la app no agrega ninguna pregunta ni aviso. Son primera pantalla la de entrada, la sin grupo y la que se ve al abrir la app. Lo que había antes de abrir la app es del navegador y la app no lo cambia, pero el atrás nunca vuelve a la pantalla de entrada después de entrar.
- Recargar es abrir la app: se ve el Calendario en el mes actual (secciones 7 y 8) y el atrás arranca de cero desde ahí. El atrás nunca vuelve a abrir un link de invitación ni su pregunta de cambio de grupo, y después de cerrar sesión, salir del grupo, pasar a otro grupo o ser sacado no vuelve a pantallas del grupo anterior. Las pantallas no tienen dirección propia para compartir o guardar.

Ejemplos: en un teléfono, Ana abre Compras por primera vez y ve el rango desde arriba; baja, pasa a Recetas y vuelve: ve Compras donde la dejó. Toca el jueves 17 de diciembre, busca «tarta», abre una receta y toca «Volver»: ve el día con «tarta» escrito, donde lo dejó. Toca el atrás: ve el mes en el lugar donde estaba, y otro atrás sale de la app. Desde Recetas, el atrás va al Calendario; desde el Calendario, sale.
