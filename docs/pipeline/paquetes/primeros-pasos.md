# primeros-pasos

## Specs

- S1 (§1, D1): «La pantalla de entrada muestra, arriba del botón «Entrar con Google», «Elegí qué comen en el mes y sacá la lista de compras.» (destacado) y «Compartilo con tu casa: todos ven y cambian el mismo menú.».»
- S2 (§1, D2, D17): «Si quien no tiene sesión abre un link de invitación, la pantalla de entrada muestra, en lugar de esos textos, «Te invitaron a un grupo de Menú.» (destacado) y «Entrá con Google para sumarte y ver las recetas, el calendario y las compras del grupo.». Se ve con cualquier link de invitación, sirva o no: el link no se revisa antes de entrar, y nunca se nombra el grupo (sección 2). Al entrar con Google se aplica la sección 4 como siempre: un link que ya no sirve muestra «Este link de invitación ya no sirve. Pedí uno nuevo.», el link del propio grupo entra normalmente y el de otro grupo muestra la pregunta de cambio de grupo.»
- S3 (§1, D18): «Si se cancela o falla la entrada con Google, se vuelve a la pantalla de entrada con un aviso y con los mismos textos de antes (los de la invitación si se venía de un link, los otros si no), y se puede reintentar sin perder la invitación que se estaba abriendo.»
- S4 (§2, D3, D14, D21): «Mientras el grupo no tiene recetas (sección 7), la pantalla del grupo muestra, arriba de los miembros, «El grupo ya está listo.» (destacado), «Empezá por elegir una comida, o pasale el link de invitación a quien quieras sumar.» y el botón «Elegir la primera comida». Lo ve cualquier miembro, también quien se sumó con el link, cada vez que abre la pantalla del grupo. El botón abre la pestaña Calendario igual que tocarla en la barra: el mes actual al abrir la app, o el que se estaba mirando si ya se había navegado (sección 8).»
- S5 (§2, D9): «Al tocar «Crear un grupo», el foco queda en el campo del nombre.» y «El error del nombre del grupo queda asociado a su campo para los lectores de pantalla.»
- S6 (§7, D5, D13): «Sin recetas, la pestaña Recetas muestra «Todavía no hay recetas. Tocá + para agregar la primera.», escriba o no algo en el buscador, y el botón «+». Con recetas, si la búsqueda no encuentra nada, muestra «No hay recetas con «texto».», donde texto es lo escrito en el buscador.»
- S7 (§7, D9): «El botón «+» tiene el nombre accesible «Agregar receta».»
- S8 (§7, D11): «Que el grupo no tiene recetas se sabe recién cuando las recetas se leyeron o hay recetas guardadas en el dispositivo (sección 10). Mientras se leen sin nada guardado, Recetas muestra «Cargando…», y la pantalla del grupo, el calendario y el buscador del día no muestran su pista (secciones 2 y 8).»
- S9 (§7, D12): «Se ven solo mientras el grupo no tiene recetas: desaparecen sin recargar cuando el grupo pasa a tener una receta, también si la agregó otro miembro, y vuelven si se borran todas.» (también en Sincronización)
- S10 (§7, D22): «Sin conexión y sin recetas, Recetas muestra solo «Todavía no hay recetas.»; la pista del calendario y la de la pantalla del grupo, con su botón, no se ven, y el buscador del día muestra solo «Todavía no hay recetas.». Vuelven al volver la conexión.»
- S11 (§8, D4, D15): «Mientras el grupo no tiene recetas (sección 7), el calendario muestra «Tocá un día para elegir el almuerzo y la cena.» arriba de los días: arriba de la grilla en pantalla ancha y de la lista en pantalla angosta, en cualquier mes. En un mes que muestra «Sin conexión no se puede ver este mes.» no hay días y no se ve.»
- S12 (§8, D6, D20): «El campo para agregar una receta a un día dice siempre «Buscar o crear receta». Sigue las reglas de la sección 10: sin conexión se ve apagado.» (y «el campo «Buscar o crear receta»» en la lista de §10)
- S13 (§8, D5, D13): «Si el grupo no tiene recetas, con el buscador vacío muestra «Todavía no hay recetas. Escribí un nombre para crear la primera.»; con texto escrito muestra «Todavía no hay recetas.» junto a «Crear «texto»» (más abajo). Si el grupo tiene recetas y la búsqueda no encuentra nada, «No hay recetas con «texto».».»
- S14 (§9, D7, D16): «Una comida cuenta como elegida cuando tiene al menos una receta; una comida con solo Personas no cuenta. Si el rango no tiene ningún ítem se ve, siempre (haya o no recetas en el grupo): sin ninguna comida elegida, «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.»; con comidas elegidas pero sin ningún ingrediente en sus recetas, «Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.». Si la fecha de fin es anterior a la de inicio se ve solo el aviso de arriba, y en un rango sin guardar sin conexión, solo el de la sección 10. Mientras se lee el rango se ve «Cargando…».»
- S15 (§10, D22): «Si el rango está guardado, los textos de lista vacía de la sección 9 se ven igual.»
- S16 (Aspecto, D8, D19): «**Vista previa al compartir**: al compartir el link de la app (por ejemplo en WhatsApp) se ve el título «Menú», la descripción «Elegí qué comen en el mes, compartilo con tu casa y sacá la lista de compras.» y una imagen con el logo. Es la misma para cualquier link de la app, sea de invitación o no, y no muestra datos del grupo.»
- S17 (Aspecto, D9): «**Botón «Volver»**: el de la pantalla del día y el de la receta no tiene el texto pegado al borde izquierdo.»

## Decisions

- D1 (2026-12-25, usuario), aprobado con «aprobado»: la pantalla de entrada muestra, arriba del botón «Entrar con Google», «Elegí qué comen en el mes y sacá la lista de compras.» (destacado) y «Compartilo con tu casa: todos ven y cambian el mismo menú.».
- D2 (2026-12-25, usuario), aprobado con «aprobado»: la entrada con un link de invitación muestra, en lugar del texto de D1, «Te invitaron a un grupo de Menú.» (destacado) y «Entrá con Google para sumarte y ver las recetas, el calendario y las compras del grupo.». Nunca se nombra el grupo (§2).
- D3 (2026-12-25, usuario), aprobado con «aprobado»: la pantalla del grupo recién creado muestra, arriba de los miembros, «El grupo ya está listo.» (destacado), «Empezá por elegir una comida, o pasale el link de invitación a quien quieras sumar.» y el botón «Elegir la primera comida», que abre el calendario. Aparece solo mientras el grupo no tiene recetas.
- D4 (2026-12-25, usuario), aprobado con «aprobado»: el calendario muestra, arriba de los días, «Tocá un día para elegir el almuerzo y la cena.». Aparece solo mientras el grupo no tiene recetas.
- D5 (2026-12-25, usuario), aprobado con «aprobado»: sin recetas, la pestaña Recetas muestra «Todavía no hay recetas. Tocá + para agregar la primera.» y el buscador del día «Todavía no hay recetas. Escribí un nombre para crear la primera.». Aparecen solo mientras el grupo no tiene recetas.
- D6 (2026-12-25, usuario), aprobado con «aprobado»: el campo para agregar una receta a un día dice siempre «Buscar o crear receta» (antes «Agregar receta»).
- D7 (2026-12-25, usuario), aprobado con «aprobado»: Compras sin ítems, siempre (no solo mientras el grupo no tiene recetas). Sin comidas elegidas en el rango: «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.». Con comidas pero sin ingredientes en sus recetas: «Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.». Reemplazan a «No hay nada para comprar en estas fechas.».
- D8 (2026-12-25, usuario), aprobado con «aprobado»: al compartir el link de la app (por ejemplo en WhatsApp) se ve el título «Menú», la descripción «Elegí qué comen en el mes, compartilo con tu casa y sacá la lista de compras.» y una imagen con el logo. No puede mostrar datos del grupo.
- D9 (2026-12-25, usuario), aprobado con «aprobado»: arreglos sin texto visible. El botón «Volver» del día y de la receta no tiene el texto pegado al borde izquierdo; al tocar «Crear un grupo» el foco queda en el campo del nombre; el error del nombre del grupo queda asociado a su campo para los lectores de pantalla; el botón «+» de Recetas tiene el nombre accesible «Agregar receta».
- D10 (2026-12-25, usuario): quedan afuera la dirección de Supabase que muestra la pantalla de Google y cualquier tutorial o pantalla extra.
- D11 (2026-12-25, analyst): «el grupo no tiene recetas» se sabe recién cuando las recetas se leyeron o hay recetas guardadas en el dispositivo (§10). Mientras se están leyendo sin nada guardado no se muestra ninguna pista de D3, D4 ni D5: Recetas sigue mostrando «Cargando…» como hoy, y el calendario, el buscador del día y la pantalla del grupo no muestran la pista hasta saberlo. Porque mostrar «Todavía no hay recetas.» en un grupo que sí tiene sería falso.
- D12 (2026-12-25, analyst): las pistas de D3, D4 y D5 desaparecen sin recargar cuando el grupo pasa a tener una receta, también si la agregó otro miembro, y vuelven si se borran todas. Porque la regla aprobada es «solo mientras el grupo no tiene recetas» y los cambios de recetas ya llegan sin recargar (Sincronización).
- D13 (2026-12-25, analyst; corregida por el orquestador): en el buscador del día sin recetas, la pista de D5 se ve con el buscador vacío; con texto escrito se ve lo de hoy: «Todavía no hay recetas.» con «Crear «texto»» (§8 S27 y `features/crear-desde-el-buscador.feature`). En la pestaña Recetas sin recetas, la pista de D5 se ve escriba o no algo en el buscador. Porque en el día escribir es el paso para crear y la pista ya se cumplió; en Recetas el paso es el «+», que sigue valiendo.
- D14 (2026-12-25, analyst): «Elegir la primera comida» abre la pestaña Calendario igual que tocarla en la barra (el mes actual al abrir la app; el que se estaba mirando si ya se había navegado, §8). Porque es la misma pestaña y no hace falta otra regla.
- D15 (2026-12-25, analyst): la pista del calendario (D4) se ve en cualquier mes mientras el grupo no tiene recetas, arriba de la grilla en pantalla ancha y de la lista en pantalla angosta. En un mes que muestra «Sin conexión no se puede ver este mes.» no hay días y no se ve la pista. Porque D4 la pone «arriba de los días».
- D16 (2026-12-25, analyst): en Compras, una comida cuenta como «elegida» cuando tiene al menos una receta; una comida con solo Personas no cuenta. Sin ninguna comida con recetas en el rango sale el primer texto de D7; con comidas pero sin ningún ítem, el segundo. Con la fecha de fin anterior a la de inicio sale solo «La fecha de fin no puede ser anterior a la de inicio.», y en un rango sin guardar sin conexión, solo «Sin conexión no se puede ver la lista de estas fechas.» (§9, §10). Mientras se lee el rango se ve «Cargando…» como hoy. Porque una comida sin recetas no muestra nada en el mes (§8) y esos dos avisos ya reemplazan a la lista.
- D17 (2026-12-25, analyst): la pantalla de entrada con link (D2) se ve siempre que se abre un link de invitación sin sesión, sirva o no el link: no se revisa antes de entrar. Al entrar con Google se aplica §4 como hoy: un link que ya no sirve muestra «Este link de invitación ya no sirve. Pedí uno nuevo.»; el link del propio grupo entra normalmente; el de otro grupo, la pregunta de cambio de grupo. Porque §4 ya define qué pasa con cada link al usarlo, y quien no tiene sesión no ve nada del grupo (§2).
- D18 (2026-12-25, analyst): si se cancela o falla «Entrar con Google», la pantalla de entrada vuelve con el aviso de §1 y con el mismo texto de antes: el de D2 si se venía de un link (la invitación no se pierde, §1), el de D1 si no. Porque §1 ya dice que se reintenta sin perder la invitación.
- D19 (2026-12-25, analyst): la vista previa de D8 es la misma para cualquier link de la app, sea de invitación o no. Porque no puede mostrar datos del grupo y así un link de invitación no se distingue de otro.
- D20 (2026-12-25, analyst): el campo «Buscar o crear receta» sigue las reglas de §10: sin conexión se ve apagado, con el mismo texto. Porque D6 dice «siempre» y §10 ya apaga agregar recetas a un día.
- D21 (2026-12-25, usuario): «Todos, mientras no haya recetas (Recomendada)». «El grupo ya está listo.» y su botón los ve cualquier miembro cada vez que abre la pantalla del grupo, también quien se sumó con el link, mientras el grupo no tiene recetas.
- D22 (2026-12-25, usuario): «Se esconden (Recomendada)». Sin conexión y sin recetas, Recetas muestra solo «Todavía no hay recetas.»; la pista del calendario y la de la pantalla del grupo, con su botón, no se ven y vuelven al volver la conexión. Los textos de Compras (D7) se ven igual: explican por qué la lista está vacía.

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## ui
Allowed edits:

## Log

- L1 (2026-12-25): «que alguien que no conoce la app la entienda sin ayuda desde que llega hasta que carga su primera comida». Contexto: `.flawless-ui-ux/product.md`.
- L2 (2026-12-25): «aprobado», aceptando los textos y comportamientos de D1–D9; D10 quedó afuera.
- L3 (2026-12-25): respuestas del usuario a P1 y P2 del analyst: D21 y D22.
