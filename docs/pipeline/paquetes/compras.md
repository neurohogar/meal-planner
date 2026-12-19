# compras

## Specs

- **S1** (§7 Recetas): «Quien tiene grupo, al abrir la app, al volver a entrar o al abrir el link de su propio grupo, ve la pestaña Calendario en el mes actual (sección 8). La pantalla del grupo se abre desde el encabezado. Después de crear un grupo o unirse se sigue viendo la pantalla del grupo (sección 2). La barra de navegación muestra solo las pestañas que ya existen, con Calendario, Recetas y Compras en ese orden, de izquierda a derecha: en pantalla angosta queda fija abajo y en pantalla ancha va en el encabezado fijo arriba.»
- **S2** (§7 Recetas): «Porciones es un dato opcional: vacío se acepta; «0», «1,5» o «60» no. La receta muestra «Rinde N porciones» solo si Porciones está cargado (con 1 porción, «Rinde 1 porción», en singular); si está vacío no se muestra nada. La app guarda y muestra Porciones, y Compras lo usa para ajustar las cantidades (sección 9). La importación de `seed/` (otra feature) deja Porciones vacío.»
- **S3** (§8 Personas): «Es independiente de las recetas: una comida puede tenerlo sin recetas y quitar todas las recetas no lo borra. La app no lo compara con las Porciones ni avisa nada; Compras lo usa para ajustar las cantidades (sección 9).»
- **S4** (§9 Compras): «La lista y los tildes son del grupo: todos los miembros ven la misma lista y tildan y destildan por igual. Quien no es del grupo no los ve. No se muestra quién tildó un ítem ni cuándo.»
- **S5** (§9 Compras): «La pestaña Compras queda a la derecha de Recetas.»
- **S6** (§9 Compras): «No se agregan a mano ítems que no vienen de recetas, no se quitan ítems de la lista (para lo que ya hay en casa está el tilde), no hay «Destildar todo» y no se comparte ni se copia la lista. Cada ítem muestra su nombre y su cantidad, no de qué recetas viene.»
- **S7** (§9 Compras): «La lista usa los datos actuales: si se edita una receta, sus ingredientes nuevos cuentan en todas sus comidas; si se borra, deja de contar porque se quita de sus días (sección 7).»
- **S8** (§9 Compras): «Si el grupo se borra (sección 6), sus tildes se borran con él. Si una persona sale, los tildes quedan para los demás.»
- **S9** (§9 Compras / El rango): ««Hoy» es la fecha del dispositivo, como en el calendario (sección 8).»
- **S10** (§9 Compras / El rango): ««Esta semana» y «Este mes» incluyen los días que ya pasaron, completos. Mientras el rango sea el mismo, la lista no cambia de un día al otro. Los rangos se definen por sus fechas: «Semana que viene» y «Elegir fechas» no cambian con el día.»
- **S11** (§9 Compras / El rango): «Al abrir la app, Compras muestra «Esta semana»; mientras la app sigue abierta, al volver a la pestaña se ve el rango que se había elegido.»
- **S12** (§9 Compras / El rango): ««Elegir fechas» pide las dos fechas. Un rango de un solo día se acepta y no hay largo máximo ni límite hacia atrás o adelante. Si la fecha de fin es anterior a la de inicio, se avisa «La fecha de fin no puede ser anterior a la de inicio.» y no se muestra lista.»
- **S13** (§9 Compras / El rango): «La lista muestra las fechas del rango elegido: «Del 13 al 19 de diciembre»; si cruza de mes, «Del 27 de diciembre al 2 de enero»; si cruza de año, también el año de cada fecha: «Del 27 de diciembre de 2026 al 2 de enero de 2027». Un rango de un solo día se escribe igual: «Del 13 al 13 de diciembre».»
- **S14** (§9 Compras / Qué entra en la lista): «Entran todas las recetas de todas las comidas (almuerzo y cena) de los días del rango. Una receta cuenta una vez por cada comida en la que está: si está en tres comidas, sus ingredientes se suman tres veces. Un ingrediente repetido dentro de una misma receta (sección 7) cuenta cada vez que aparece. Una receta sin ingredientes no agrega nada.»
- **S15** (§9 Compras / Qué entra en la lista): «Los ingredientes con el mismo nombre y la misma unidad forman un solo ítem y sus cantidades se suman. Nombre y unidad se comparan sin distinguir mayúsculas, acentos ni espacios de los bordes, igual que el nombre único de las recetas (sección 7). No se juntan singulares con plurales ni sinónimos («Huevo» y «Huevos», «Morrón» y «Pimiento» son ítems distintos) y no se convierten unidades («g» y «kg», «ml» y «l» son unidades distintas). Un ingrediente sin unidad es una unidad más: «Lechuga 1» y «Lechuga 1» suman 2.»
- **S16** (§9 Compras / Qué entra en la lista): «El mismo ingrediente con unidades distintas son ítems distintos, cada uno con su tilde: «Cebolla 300 g» y «Cebolla 1» se ven como dos ítems.»
- **S17** (§9 Compras / Qué entra en la lista): «Cantidades según las personas: cada cantidad de la receta se multiplica por las Personas de esa comida ÷ las Porciones de la receta, y después se suma con las demás. Los ingredientes sin cantidad no se ajustan. Si la comida no tiene Personas o la receta no tiene Porciones, esa receta en esa comida cuenta tal como está cargada, aunque en otras comidas sí se ajuste. La lista no indica qué se ajustó.»
- **S18** (§9 Compras / Qué entra en la lista): «Si el rango no tiene ningún ítem (no hay comidas, o sus recetas no tienen ingredientes), se ve «No hay nada para comprar en estas fechas.».»
- **S19** (§9 Compras): «Ejemplo: «Pechuga de pollo 400 g» en una receta que rinde 4, en una comida de 3 personas y en otra sin Personas, da «Pechuga de pollo 700 g» (300 g + 400 g).»
- **S20** (§9 Compras / Cómo se ve cada ítem): «Cada ítem se muestra con su nombre y, si tiene, su cantidad sumada y su unidad, como en la receta (sección 7): «Pechuga de pollo 1100 g», «Lechuga 1,5», «Perejil atado». Un ítem sin cantidad se muestra una sola vez, solo con su nombre (y su unidad, si tiene), aunque esté en varias recetas («Ajo»).»
- **S21** (§9 Compras / Cómo se ve cada ítem): «El nombre y la unidad se muestran tal como están guardados en la primera aparición del rango (por fecha, almuerzo antes que cena y orden en la comida).»
- **S22** (§9 Compras / Cómo se ve cada ítem): «La suma se hace con las cantidades exactas y se redondea solo al mostrarla: a 2 decimales como mucho, la mitad para arriba, con coma, sin separador de miles y sin ceros de más («225 g», «0,75», «1,5», «0,33» para un tercio). Si lo exacto es mayor que cero pero redondeado da 0, se muestra «0,01». No se redondea a enteros, aunque sea algo que se compra por unidad («Lechuga 0,75»).»
- **S23** (§9 Compras / Cómo se ve cada ítem): ««y más» va cuando el ítem tiene en el rango al menos una aparición con cantidad y al menos una sin cantidad, después de la cantidad y la unidad: «Huevos 2 y más», «Perejil 1 atado y más». Si ninguna aparición tiene cantidad, se ve solo el nombre (y la unidad), sin «y más» («Ajo»). El ajuste según las personas no cambia esto.»
- **S24** (§9 Compras / Cómo se ve cada ítem): «Orden: alfabético por el nombre que se ve, sin distinguir mayúsculas ni acentos, como la lista de recetas (sección 7). Si dos ítems tienen el mismo nombre con unidades distintas, va primero el que no tiene unidad y después los demás por orden alfabético de la unidad. Primero van todos los ítems sin tildar y después todos los tildados, cada parte en ese orden. Los tildados se ven tachados.»
- **S25** (§9 Compras / Los tildes): «Los tildes se guardan por grupo, rango (fecha de inicio y de fin) e ítem (nombre y unidad, comparados como en «Qué entra en la lista»). Un tilde vale solo para ese rango exacto: lo tildado en «Esta semana» no aparece tildado en «Este mes» ni en «Semana que viene»; «Elegir fechas» con las mismas fechas que «Esta semana» muestra los mismos tildes; y cuando empieza otra semana, «Esta semana» es otro rango y arranca sin tildes.»
- **S26** (§9 Compras / Los tildes): «Tildar y destildar se guarda al tocar, sin botón «Guardar». Al tildar, el ítem pasa enseguida a la parte de los tildados; al destildarlo, vuelve a su lugar entre los pendientes. Si falla, se avisa y no cambia nada. Si dos miembros tildan o destildan a la vez el mismo ítem, queda el último que se guardó.»
- **S27** (§9 Compras / Los tildes): «Un tilde confirma lo que se veía: guarda la cantidad que se veía después del nombre, el número ya redondeado junto con el «y más». Si esa cantidad cambia por cualquier causa (agregar o quitar recetas de una comida, cambiar Personas o Porciones, editar los ingredientes de una receta), el ítem se destilda y aparece sin tildar con la cantidad nueva, aunque el cambio lo haya hecho quien lo tildó y aunque la cantidad baje; aparecer o desaparecer «y más» también cuenta. Al destildarse no sale ningún aviso. Volver después a la cantidad anterior no lo vuelve a tildar.»
- **S28** (§9 Compras / Los tildes): «Si lo que se ve no cambia (por ejemplo, se cambió solo una mayúscula del nombre, o un ajuste que redondeado da lo mismo), el tilde queda. Un ítem sin cantidad («Ajo») queda tildado mientras se siga viendo sin cantidad; si otra receta le agrega cantidad y pasa a verse «Ajo 1 y más», se destilda.»
- **S29** (§9 Compras / Los tildes): «Un ítem que desaparece de la lista y vuelve en el mismo rango vuelve tildado solo si se ve con la misma cantidad que cuando se tildó.»
- **S30** (§9 Compras / Cambios de otro miembro): «Los tildes de otro miembro y los cambios del calendario (agregar o quitar recetas de un día, cambiar las personas) y de las recetas (editar o borrar) que cambian la lista aparecen sin recargar.»
- **S31** (§9 Compras): «Ejemplos: hoy es el jueves 17 de diciembre de 2026. «Esta semana» muestra «Del 13 al 19 de diciembre» y «Este mes», «Del 1 al 31 de diciembre». «Huevos 2» en una receta y «Huevos» sin cantidad en otra dan «Huevos 2 y más». Ana tilda «Huevos 2 y más»; después Beto agrega al almuerzo del sábado otra receta con «Huevos 3»: «Huevos 5 y más» aparece sin tildar. Ana tilda «Cebolla 300 g» en «Esta semana»; en «Este mes» ese ítem sigue sin tildar.»
- **S32** (Pantallas): «| Pestaña Compras | Miembros del grupo | Rangos «Esta semana», «Semana que viene», «Este mes» y «Elegir fechas» (desde y hasta); fechas del rango («Del 13 al 19 de diciembre»); lista de ítems con nombre, cantidad y unidad, alfabética, con tilde en cada uno y los tildados al final, tachados; «No hay nada para comprar en estas fechas.» si no hay ítems; «La fecha de fin no puede ser anterior a la de inicio.» si el rango está al revés; se ve «Esta semana» al abrir la app |»
- **S33** (Sincronización): «La lista de compras y sus tildes se actualizan sin recargar cuando otro miembro tilda o destilda, cambia el calendario (recetas de un día o personas) o edita o borra una receta que cambia la lista (sección 9).»
- **S34** (§9 El rango (tabla)): «| Esta semana | De domingo a sábado de la semana de hoy |
| Semana que viene | De domingo a sábado de la semana siguiente |
| Este mes | Del 1 al último día del mes de hoy |
| Elegir fechas | Desde la fecha de inicio hasta la de fin, las dos incluidas |»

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
- D24 (2026-12-18, analyst): el ajuste de D18 se hace por comida y por receta: cada cantidad de la receta se multiplica por las Personas de esa comida ÷ las Porciones de la receta, y después se suma con las demás. Los ingredientes sin cantidad no se ajustan. Si la comida no tiene Personas o la receta no tiene Porciones, esa receta en esa comida cuenta tal como está cargada, aunque en otras comidas sí se ajuste. La lista no indica qué se ajustó. Ejemplo: «Pechuga de pollo 400 g» en una receta que rinde 4, en una comida de 3 personas y en otra sin Personas, da «Pechuga de pollo 700 g». Porque Personas es de la comida y Porciones de la receta, y la app no pone avisos (recetas D1).
- D25 (2026-12-18, analyst): la suma se hace con las cantidades exactas y se redondea solo al mostrarla: a 2 decimales como mucho, la mitad para arriba, con coma y sin ceros de más («225 g», «0,75», «1,5», «0,33» para un tercio). Si lo exacto es mayor que cero pero redondeado da 0, se muestra «0,01». No se redondea a enteros, aunque sea algo que se compra por unidad («Lechuga 0,75»). Precisa D11. Porque redondear en cada paso cambia la suma, nada de lo que hay que comprar puede verse como 0, y redondear para arriba a enteros es una regla que no se pidió.
- D26 (2026-12-18, analyst): «y más» (D23) va cuando el ítem (mismo nombre y unidad, D9) tiene en el rango al menos una aparición con cantidad y al menos una sin cantidad, después de la cantidad y la unidad: «Huevos 2 y más», «Perejil 1 atado y más». Si ninguna aparición tiene cantidad, se ve solo el nombre (y la unidad), sin «y más» («Ajo»). El ajuste de D24 no cambia esto. Porque «y más» avisa que una receta no dice cuánto, y si ninguna lo dice no hay suma a la que agregarle nada.
- D27 (2026-12-18, analyst): la «cantidad» que destilda un ítem (D20) es la que se ve después del nombre: el número ya redondeado (D25) junto con el «y más» (D26). Si eso cambia por cualquier causa (agregar o quitar recetas de una comida, cambiar Personas o Porciones, editar los ingredientes de una receta), el ítem se destilda, aunque el cambio lo haya hecho quien lo tildó y aunque la cantidad baje; aparecer o desaparecer «y más» también cuenta. Si lo que se ve no cambia (por ejemplo, se cambió solo una mayúscula del nombre, o un ajuste que redondeado da lo mismo), el tilde queda. Un ítem sin cantidad («Ajo») no tiene cantidad que cambie: queda tildado mientras siga en la lista. Un ítem que desaparece de la lista y vuelve en el mismo rango vuelve tildado solo si se ve con la misma cantidad que cuando se tildó. Al destildarse no sale ningún aviso. Porque quien tilda confirma lo que vio, la regla tiene que ser la misma para todos los cambios y la app no pone avisos.
- D28 (2026-12-18, analyst): el orden alfabético (D21) es por el nombre que se ve, sin distinguir mayúsculas ni acentos, como la lista de recetas (§7). Si dos ítems tienen el mismo nombre con unidades distintas, va primero el que no tiene unidad y después los demás por orden alfabético de la unidad. Primero van todos los ítems sin tildar y después todos los tildados, cada parte en ese orden. Al tildar, el ítem pasa enseguida a la parte de los tildados; al destildarlo a mano o por D27, vuelve a su lugar entre los pendientes. Los tildados se ven tachados. Porque hace falta un orden fijo para los empates y lo que se tilda tiene que salir de la vista de lo que falta.
- D29 (2026-12-18, analyst): con D19, «Esta semana» y «Este mes» incluyen los días ya pasados del rango, y la lista no cambia de un día al otro mientras el rango sea el mismo. «Semana que viene» y «Elegir fechas» no cambian. Porque los rangos se definen por sus fechas (D4) y así los tildes duran todo el rango (D13).
- D30 (2026-12-18, usuario), a «Tenés «Ajo» sin cantidad tildado y otra receta agrega «Ajo 1»: ahora se ve «Ajo 1 y más». ¿El ajo se destilda?»: «A». Se destilda: cambió lo que se ve. Resuelve el choque entre S27 y S28.

## Artifacts

- Gherkin: `features/rango.feature` (S1, S5, S9, S10, S11, S12, S13, S31, S32, S34), `features/lista-de-compras.feature` (S6, S7, S14, S15, S16, S18, S24, S32), `features/cantidades.feature` (S2, S3, S17, S19, S20, S21, S22, S23), `features/tildes.feature` (S10, S24, S25, S26, S27, S28, S29, S31, S32), `features/compras-del-grupo.feature` (S4, S7, S8, S26, S30, S33). Cambia por S1 y S5: `features/recetas-del-grupo.feature` (`recetas-del-grupo 1`: la barra muestra Calendario, Recetas, Compras).
- QA: `qa/compras.md` (11 flujos). `qa/calendario.md` (flujo 1, pasos 3 y 10) y `qa/recetas.md` (flujo 1, paso 3; flujo 10, paso 3) pasan a tres pestañas: Calendario, Recetas y Compras.

Solo en QA, porque en Gherkin no aporta:

- S4: que no se muestre quién tildó un ítem ni cuándo (flujo 6, paso 6; flujo 9, paso 9).
- S30 y S33: que el cambio llegue solo, sin recargar (flujos 6, 7, 8 y 9). Qué ve cada persona después sí está en Gherkin.
- S26: la falla real, sin conexión (flujo 11). En Gherkin, `compras-del-grupo 6`.
- S1: dónde va la barra de navegación según el ancho (flujo 1, paso 12). En Gherkin se prueba el orden de las pestañas.
- S24: que los tildados se vean tachados. En Gherkin, «✓» marca un ítem tildado, en la parte de los tildados; QA mira el tachado.

Sin verificar en esta feature:

- S2: que la importación de `seed/` deje Porciones vacío. Lo verifica la feature de la importación.
- S8: que al borrarse el grupo se borren sus tildes en la base. En Gherkin, `no queda ningún tilde de "G"` lo prueba en memoria; en la base lo prueba el pgTAP de `ui`. Por la pantalla solo se ve que un grupo nuevo empieza sin tildes (flujo 10, paso 7).
- S26: la carrera real de dos miembros tildando a la vez el mismo ítem. En Gherkin queda el último que se guardó (`compras-del-grupo 1`); en la base lo garantiza `ui`. QA no la puede provocar a mano.
- S15: los espacios de los bordes. §7 ya los saca al guardar, así que por la pantalla ningún ingrediente los tiene.

Cómo se leyó el spec donde no era literal:

- «Del 27 de diciembre al 2 de enero» es el ejemplo de la forma «cruza de mes»; como esas fechas también cruzan de año, llevan el año: «Del 27 de diciembre de 2026 al 2 de enero de 2027» (`rango 2`). Un rango que cruza de mes en el mismo año se escribe «Del 29 de noviembre al 5 de diciembre».
- No se prueba si un rango de un solo año distinto del de hoy lleva el año: el spec solo pide el año cuando el rango cruza de año.
- Un rango al revés muestra el aviso y ninguna lista de ítems; no se prueba si se ven sus fechas ni «No hay nada para comprar en estas fechas.».
- El tilde guarda lo que se veía después del nombre (S27). Un tilde vale por grupo, fechas de inicio y fin, e ítem (S25): cuando empieza otra semana, «Esta semana» es el rango de esas fechas, con los tildes que ya tenga ese rango; si el jueves se tildó algo en «Semana que viene», el domingo siguiente se ve tildado en «Esta semana» (`tildes 3`, QA flujo 6, paso 13). Los tildes de la semana anterior no están.
- Un ítem se destilda cuando cambia lo que se ve después del nombre, aunque nadie tenga Compras abierta en ese momento (`tildes 10` con Ana, que cambia el calendario y después vuelve a Compras).
- No se prueba qué pasa con un ítem sin cantidad tildado («Ajo») si otra receta del rango le agrega cantidad («Ajo 1 y más»): S27 («aparecer «y más» también cuenta») y S28 («queda tildado mientras siga en la lista») no dicen lo mismo para ese caso. Sí se prueba que sigue tildado si se agregan o quitan apariciones sin cantidad (`tildes 4`, `tildes 5`, `tildes 8`).
- «La suma se hace con las cantidades exactas … la mitad para arriba»: 2,01 g para 1 persona de una receta de 2 porciones es exactamente 1,005 g y se ve «1,01 g» (`cantidades 3`), aunque con números de punto flotante dé 1,00.
- El orden de las unidades con el mismo nombre compara las unidades como los nombres, sin mayúsculas ni acentos; los ejemplos usan unidades en minúscula.
- «P toca "Editar" en "R"» y «P borra la receta "R"» se pueden hacer desde cualquier pestaña: tocan primero la pestaña Recetas. Tocar la pestaña que ya se está viendo no cambia nada.

### Traceability (@s ↔ test)

- S1: recetas-del-grupo «recetas-del-grupo 1»; rango «rango 1»; QA compras flujo 1
- S2: cantidades «cantidades 1, cantidades 2, cantidades 3»; receta-nueva «receta-nueva 6, receta-nueva 12»; lista-de-recetas «lista-de-recetas 3»
- S3: cantidades «cantidades 1, cantidades 2»; personas «personas 4»
- S4: compras-del-grupo «compras-del-grupo 1, compras-del-grupo 2»; QA compras flujos 6 y 9
- S5: rango «rango 1»; recetas-del-grupo «recetas-del-grupo 1»
- S6: lista-de-compras «lista-de-compras 7»; QA compras flujo 3
- S7: lista-de-compras «lista-de-compras 5»; compras-del-grupo «compras-del-grupo 5»
- S8: compras-del-grupo «compras-del-grupo 3, compras-del-grupo 4»; QA compras flujo 10
- S9: rango «rango 8»
- S10: rango «rango 5»; tildes «tildes 3»
- S11: rango «rango 1, rango 6, rango 7»
- S12: rango «rango 3, rango 4»
- S13: rango «rango 2, rango 3»
- S14: lista-de-compras «lista-de-compras 1, lista-de-compras 2»
- S15: lista-de-compras «lista-de-compras 3»
- S16: lista-de-compras «lista-de-compras 2, lista-de-compras 3»
- S17: cantidades «cantidades 1, cantidades 2»
- S18: lista-de-compras «lista-de-compras 4»
- S19: cantidades «cantidades 1»
- S20: cantidades «cantidades 1, cantidades 5»
- S21: cantidades «cantidades 7»
- S22: cantidades «cantidades 3, cantidades 4»
- S23: cantidades «cantidades 5, cantidades 6»
- S24: lista-de-compras «lista-de-compras 6»; tildes «tildes 1»
- S25: tildes «tildes 2, tildes 3»
- S26: tildes «tildes 1»; compras-del-grupo «compras-del-grupo 1, compras-del-grupo 6»
- S27: tildes «tildes 4, tildes 5, tildes 6, tildes 7, tildes 8, tildes 10»
- S28: tildes «tildes 4, tildes 5, tildes 6, tildes 7, tildes 8»
- S29: tildes «tildes 9»
- S30: compras-del-grupo «compras-del-grupo 1, compras-del-grupo 5»; QA compras flujo 9
- S31: rango «rango 2»; tildes «tildes 2, tildes 4»
- S32: rango «rango 1, rango 3, rango 4»; lista-de-compras «lista-de-compras 4»; tildes «tildes 1»
- S33: compras-del-grupo «compras-del-grupo 1, compras-del-grupo 5»; QA compras flujo 9
- S34: rango «rango 2, rango 3, rango 5»

## core
**Allowed edits**: `src/core/`, `src/App.svelte` (solo el nombre de la pestaña Compras en `NOMBRE_DE_PESTANA`, para que el tipo `Pestana` nuevo compile)

Decisiones puras y textos, sincrónicas, sin Supabase, navegador ni Svelte: las usan por igual el repositorio en memoria de `acceptance` y las pantallas de `ui`. «Hoy» lo recibe de afuera.

**Rules**:
- Pestañas (S1, S5): Calendario, Recetas y Compras, en ese orden (`PESTANAS` y `Pestana` de `src/core/pantalla.ts`; `src/core/pantalla.test.ts` espera hoy dos).
- Rangos (S34, S9, S10): «Esta semana» (de domingo a sábado de la semana de hoy), «Semana que viene» (la siguiente), «Este mes» (del 1 al último día del mes de hoy) y «Elegir fechas» (inicio y fin, incluidas). Un rango se define por sus dos fechas. Al abrir, «Esta semana» (S11).
- Elegir fechas (S12): un solo día se acepta; sin largo máximo ni límite; fin anterior a inicio es el error «La fecha de fin no puede ser anterior a la de inicio.» y no hay lista.
- Fechas del rango (S13): «Del 13 al 19 de diciembre»; si cruza de mes, «Del 29 de noviembre al 5 de diciembre»; si cruza de año, con el año de cada fecha. Los meses en minúscula, como en el detalle del día.
- La lista (S14 a S18): todas las recetas del almuerzo y la cena de cada día del rango, una vez por comida; cada aparición de un ingrediente cuenta. Un ítem es nombre + unidad, comparados con `claveDeComparacion` de `src/core/comparacion.ts`; sin unidad es una unidad más. Sin ítems, «No hay nada para comprar en estas fechas.».
- Cantidades (S17, S19, S22): cada cantidad × Personas de esa comida ÷ Porciones de la receta, si las dos están; si falta alguna, como está cargada. La suma es exacta (2,01 ÷ 2 es 1,005) y se redondea solo al mostrar: hasta 2 decimales, la mitad para arriba, coma, sin separador de miles ni ceros de más; mayor que cero que redondea a 0 se ve «0,01».
- Texto de un ítem (S20, S21, S23): nombre, cantidad y unidad si tiene, y «y más» si hay apariciones con y sin cantidad; nombre y unidad de la primera aparición del rango (por fecha, almuerzo antes que cena, orden en la comida).
- Orden (S24): sin tildar y después tildados; cada parte alfabética por el nombre que se ve, sin mayúsculas ni acentos; con el mismo nombre, primero sin unidad y después por la unidad.
- Tildes (S25 a S29): un tilde es grupo + inicio + fin + ítem (clave de nombre y unidad) + lo que se veía después del nombre (cantidad redondeada y «y más»). Un ítem se ve tildado si su texto de cantidad actual es el guardado. Cuando un cambio deja un ítem visible con otro texto de cantidad, ese tilde se borra, aunque nadie mire la lista (S27, `tildes 10`); si el ítem no está en la lista, el tilde queda (S29).
- Textos literales del spec: «Esta semana», «Semana que viene», «Este mes», «Elegir fechas», «Compras», «y más», «No hay nada para comprar en estas fechas.», «La fecha de fin no puede ser anterior a la de inicio.».

## acceptance
**Allowed edits**: `acceptance/steps/`, `acceptance/equivalence.ts`

**Features to connect**: `features/rango.feature`, `features/lista-de-compras.feature`, `features/cantidades.feature`, `features/tildes.feature`, `features/compras-del-grupo.feature`, `features/recetas-del-grupo.feature`

El repositorio en memoria suma los tildes de cada grupo (por rango e ítem, con lo que se veía) y, por persona, el rango elegido en la pestaña Compras, que se recuerda mientras la app sigue abierta y vuelve a «Esta semana» al volver a abrirla. Toda decisión y todo texto salen de `core`; los pasos no repiten reglas. Lo que cambia una persona (tildes, días, Personas, recetas) llega en el momento a lo que ven las demás del grupo (S30). Los pasos son sincrónicos.

**New steps** (`P` es una persona, `G` un grupo, `F` una fecha «17 de diciembre de 2026», `X` el texto de un ítem tal como se ve; cualquier valor puede venir de `Examples`). La lista se anota con los ítems separados con «; », en el orden en que se ven; un tildado lleva «✓ » adelante; «nada» es la lista sin ítems.

Estado inicial.
- `P tiene abierta la pestaña Compras`: valor nuevo del paso existente `P tiene abierta …`; abrió la app y tocó Compras, con «Esta semana».

Acciones.
- `P toca la pestaña Compras`: se suma a Calendario y Recetas. Tocar la pestaña que ya se ve no cambia nada.
- `P elige el rango "X"`: «Esta semana», «Semana que viene» o «Este mes».
- `P elige las fechas del F al F`: «Elegir fechas» con inicio y fin.
- `P elige <columna>` (`tildes 2`): la celda es `el rango "X"` o `las fechas del F al F`.
- `P tilda "X"` y `P destilda "X"`.
- `P quiere V y la acción falla` (paso existente) con V nuevo, en la pestaña Compras: `tildar "X"`, `destildar "X"`.
- Se reusan `P abre la app`, `P cierra la app y la vuelve a abrir`, `hoy es F` (también en el medio), `P toca la pestaña Calendario | Recetas`, `P abre el grupo desde el encabezado`, `P abre el día F`, `P agrega "R" en el almuerzo | en la cena del F`, `P quita "R" del almuerzo | de la cena del F`, `P escribe "n" en Personas del almuerzo`, `P toca "Editar" en "R"` (desde cualquier pestaña: pasa por Recetas), `P cambia el ingrediente … con cantidad … y unidad …`, `P escribe "T" en el campo porciones`, `P toca "Guardar"`, `P borra la receta "R"` y `P <se_va>`.

Resultados.
- `P ve la pestaña Compras en "X"`: la pestaña Compras, con el rango X elegido.
- `P ve los rangos: A, B, C, D`: en orden.
- `P ve las fechas "T"`: las fechas del rango elegido.
- `P ve la lista: …`: los ítems en orden, con «✓ » los tildados.
- `P no ve ninguna lista`: con el rango al revés.
- `P no ve cómo agregar ni quitar ítems, destildar todo, compartir ni copiar la lista`: según las acciones de Compras de `core`.
- `P no ve la lista de compras ni los tildes de "G"`: nada de lo que recibe P trae ítems ni tildes de G.
- `no queda ningún tilde de "G"`: el grupo borrado no dejó tildes guardados.
- Se reusan `P ve en la barra de navegación las pestañas: …` (ahora con Compras), `P ve el mensaje "…"` («No hay nada para comprar en estas fechas.», «La fecha de fin no puede ser anterior a la de inicio.»), `P ve un aviso de que la acción falló`, `P no ve ninguna pregunta ni aviso`, `el grupo "G" ya no existe`.

**Notes**:
- No escribir patrones `P <algo>` sueltos: `^(\S+) (<columna>|sale del grupo|se pasa a "…")$` ya existe y los capturaría. `P elige <columna>` no tiene que capturar `P elige la sugerencia "…"`, y `P ve la lista: …` no es `P ve la lista arrancando en "…"`.
- El runtime solo reemplaza una captura que sea entera un `<columna>`: `elige <otro_rango>`, `del almuerzo del <fecha>`, `en la cena del <fecha>` y `<quien> …` necesitan patrones que acepten la columna en esa captura.
- Las cantidades de los ingredientes del repositorio en memoria tienen que dar la suma exacta de `cantidades 3` (2,01 ÷ 2 = 1,005 → «1,01»): la cuenta es de `core`.
- Al conectarlos, sacar de `docs/pipeline/pendientes.txt` `rango`, `lista-de-compras`, `cantidades`, `tildes`, `compras-del-grupo` y `recetas-del-grupo`.
- Mutaciones equivalentes para `acceptance/equivalence.ts`: `<quien>` (Ana ↔ Beto) en `tildes 4` a `tildes 8` y `tildes 10`, `<primero>`/`<segundo>` en `compras-del-grupo 1`, `<persona>` en `compras-del-grupo 2` y `<se_va>` en `compras-del-grupo 3` y `4` no cambian el resultado, porque la regla es la misma para todos; en `rango 4`, las fechas que siguen al revés; en `rango 5`, un `<despues>` dentro del mismo rango; en `tildes 3`, un `<nuevo_hoy>` en la misma semana.

## ui
**Allowed edits**: `src/ui/`, `src/App.svelte`, `src/app.css`, `src/adapters/`, `supabase/migrations/`, `supabase/tests/`, `tests/hardening/estado.test.ts`

**Visible behavior**: la pantalla «Pestaña Compras» de `docs/spec.md`, la barra de navegación con Calendario, Recetas y Compras, y los recorridos de `qa/compras.md`. Respeta el tema y la navegación de `AGENTS.md` (`<header class="encabezado">`, `<nav class="barra" aria-label="Pestañas">`). Las decisiones y los textos salen de `core`.

**Rules**:
- Navegación (S1, S5): la pestaña Compras a la derecha de Recetas, en la barra abajo en pantalla angosta y en el encabezado en pantalla ancha. Al abrir la app se sigue viendo Calendario. El rango elegido se recuerda mientras la app sigue abierta, también al pasar por otras pestañas o por la pantalla del grupo; al abrir de nuevo, «Esta semana» (S11). «Hoy» sale del adaptador del navegador `src/adapters/reloj.ts`, para que el reloj simulado de QA lo cambie.
- La lista sale de los días del calendario, sus Personas y las recetas actuales del grupo (S7); `core` arma los ítems.
- La base garantiza las reglas; la pantalla sola no alcanza:
  - Los tildes cuelgan del grupo con borrado en cascada (S8): sobreviven a que una persona salga. Con Row Level Security, solo los miembros del grupo leen y cambian sus tildes (S4).
  - La clave de un tilde es grupo + fecha de inicio + fecha de fin + clave del ítem (nombre y unidad comparados como `claveDeComparacion`), con lo que se veía después del nombre. Dos miembros que tildan o destildan a la vez el mismo ítem dejan el último que se guardó (S26).
  - Un ítem se destilda cuando un cambio del calendario o de las recetas lo deja con otra cantidad visible, aunque nadie tenga Compras abierta (S27, `tildes 10`): no alcanza con calcularlo en la pantalla de quien mira.
- Pruebas pgTAP en `supabase/tests/` para cada garantía: que alguien de otro grupo, alguien sin grupo y alguien sin sesión no lean ni cambien tildes; borrar el grupo borra sus tildes; salir deja los tildes; el mismo ítem en el mismo rango tiene un solo tilde.
- Sincronización (S30, S33): la lista y sus tildes se actualizan sin recargar con los tildes de otro miembro y con los cambios de los días, de Personas y de las recetas. Al recuperar la conexión o volver a la app se lee todo de nuevo.
- Tildar y destildar se guarda al tocar, sin botón «Guardar» (S26). Si falla, la pantalla muestra el aviso de `core` y no muestra el cambio antes de que la base lo confirme.
- Los tildados se ven tachados (S24). Ningún ítem muestra de qué recetas viene ni quién lo tildó (S4, S6). No hay botones para agregar o quitar ítems, destildar todo, compartir ni copiar (S6).
- `tests/hardening/estado.test.ts` nombra hoy las pestañas Calendario y Recetas: se ajusta a S1 donde haga falta.

## Log

- L1 (2026-12-18): «si», respondiendo a «¿Seguimos con compras?».
- L2 (2026-12-18): «si, A», a «¿Aprobás los escenarios? Decime también A o B para el ajo.». Aprueba los 34 escenarios y `qa/compras.md`, con el rango de un día «Del 13 al 13 de diciembre» y el tilde guardado por fechas.
