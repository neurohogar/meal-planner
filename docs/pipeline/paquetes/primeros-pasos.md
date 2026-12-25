# primeros-pasos

## Specs

- **S1** (§1): «La pantalla de entrada muestra, arriba del botón «Entrar con Google», «Elegí qué comen en el mes y sacá la lista de compras.» (destacado) y «Compartilo con tu casa: todos ven y cambian el mismo menú.».»
- **S2** (§1): «Si quien no tiene sesión abre un link de invitación, la pantalla de entrada muestra, en lugar de esos textos, «Te invitaron a un grupo de Menú.» (destacado) y «Entrá con Google para sumarte y ver las recetas, el calendario y las compras del grupo.». Se ve con cualquier link de invitación, sirva o no: el link no se revisa antes de entrar, y nunca se nombra el grupo (sección 2). Al entrar con Google se aplica la sección 4 como siempre: un link que ya no sirve muestra «Este link de invitación ya no sirve. Pedí uno nuevo.», el link del propio grupo entra normalmente y el de otro grupo muestra la pregunta de cambio de grupo.»
- **S3** (§1): «Si se cancela o falla la entrada con Google, se vuelve a la pantalla de entrada con un aviso y con los mismos textos de antes (los de la invitación si se venía de un link, los otros si no), y se puede reintentar sin perder la invitación que se estaba abriendo.»
- **S4** (§2): «Mientras el grupo no tiene recetas (sección 7), la pantalla del grupo muestra, arriba de los miembros, «El grupo ya está listo.» (destacado), «Empezá por elegir una comida, o pasale el link de invitación a quien quieras sumar.» y el botón «Elegir la primera comida». Lo ve cualquier miembro, también quien se sumó con el link, cada vez que abre la pantalla del grupo. El botón abre la pestaña Calendario igual que tocarla en la barra: el mes actual al abrir la app, o el que se estaba mirando si ya se había navegado (sección 8).»
- **S5** (§2): «Al tocar «Crear un grupo», el foco queda en el campo del nombre.» «El error del nombre del grupo queda asociado a su campo para los lectores de pantalla.»
- **S6** (§7): «Sin recetas, la pestaña Recetas muestra «Todavía no hay recetas. Tocá + para agregar la primera.», escriba o no algo en el buscador, y el botón «+». Con recetas, si la búsqueda no encuentra nada, muestra «No hay recetas con «texto».», donde texto es lo escrito en el buscador.»
- **S7** (§7): «El botón «+» tiene el nombre accesible «Agregar receta».»
- **S8** (§7): «Que el grupo no tiene recetas se sabe recién cuando las recetas se leyeron o hay recetas guardadas en el dispositivo (sección 10). Mientras se leen sin nada guardado, Recetas muestra «Cargando…», y la pantalla del grupo, el calendario y el buscador del día no muestran su pista (secciones 2 y 8).»
- **S9** (§7): «Se ven solo mientras el grupo no tiene recetas: desaparecen sin recargar cuando el grupo pasa a tener una receta, también si la agregó otro miembro, y vuelven si se borran todas.»
- **S10** (§7): «Sin conexión y sin recetas, Recetas muestra solo «Todavía no hay recetas.»; la pista del calendario y la de la pantalla del grupo, con su botón, no se ven, y el buscador del día muestra solo «Todavía no hay recetas.». Vuelven al volver la conexión.»
- **S11** (§8): «Mientras el grupo no tiene recetas (sección 7), el calendario muestra «Tocá un día para elegir el almuerzo y la cena.» arriba de los días: arriba de la grilla en pantalla ancha y de la lista en pantalla angosta, en cualquier mes. En un mes que muestra «Sin conexión no se puede ver este mes.» no hay días y no se ve.»
- **S12** (§8): «El campo para agregar una receta a un día dice siempre «Buscar o crear receta». Sigue las reglas de la sección 10: sin conexión se ve apagado.»
- **S13** (§8): «Si el grupo no tiene recetas, con el buscador vacío muestra «Todavía no hay recetas. Escribí un nombre para crear la primera.»; con texto escrito muestra «Todavía no hay recetas.» junto a «Crear «texto»» (más abajo). Si el grupo tiene recetas y la búsqueda no encuentra nada, «No hay recetas con «texto».».»
- **S14** (§9): «Una comida cuenta como elegida cuando tiene al menos una receta; una comida con solo Personas no cuenta. Si el rango no tiene ningún ítem se ve, siempre (haya o no recetas en el grupo): sin ninguna comida elegida, «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.»; con comidas elegidas pero sin ningún ingrediente en sus recetas, «Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.». Si la fecha de fin es anterior a la de inicio se ve solo el aviso de arriba, y en un rango sin guardar sin conexión, solo el de la sección 10. Mientras se lee el rango se ve «Cargando…».»
- **S15** (§10): «Si el rango está guardado, los textos de lista vacía de la sección 9 se ven igual.»
- **S16** (Aspecto): «**Vista previa al compartir**: al compartir el link de la app (por ejemplo en WhatsApp) se ve el título «Menú», la descripción «Elegí qué comen en el mes, compartilo con tu casa y sacá la lista de compras.» y una imagen con el logo. Es la misma para cualquier link de la app, sea de invitación o no, y no muestra datos del grupo.»
- **S17** (Aspecto): «**Botón «Volver»**: el de la pantalla del día y el de la receta no tiene el texto pegado al borde izquierdo.»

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

- Gherkin: `features/pantalla-de-entrada.feature` (S1, S2, S3, S5, S16), `features/grupo-sin-recetas.feature` (S4, S7, S8, S9, S10, S11, S12, S13, S17), `features/lista-de-recetas.feature` (S6: `lista-de-recetas 1` cambia de texto y comprueba que sigue igual con algo escrito en el buscador), `features/agregar-a-una-comida.feature` (S13: `agregar-a-una-comida 5` cambia de texto), `features/lista-de-compras.feature` (S14, S15: `lista-de-compras 4` pasa a decir por qué no hay ítems y suma una comida con solo Personas; `lista-de-compras 8` es nuevo).
- QA: `qa/primeros-pasos.md` (9 flujos y un aparte a mano: la vista previa en WhatsApp). Cambian, por los textos nuevos: `qa/recetas.md` (flujo 1, pasos 4 y 7; flujo 10, paso 2), `qa/calendario.md` (flujo 1, paso 4; flujo 6, paso 5) y `qa/compras.md` (flujo 1, paso 2; flujo 3, pasos 2 y 3; flujo 10, pasos 2 y 7). Sus scripts de `e2e/` los ajusta `qa` (`recetas.spec.ts`, `calendario.spec.ts`, `compras.spec.ts` y las ayudas `recetas-ayuda.ts`, `calendario-ayuda.ts` y `compras-ayuda.ts`, que tienen los textos viejos; `mas` de `recetas-ayuda.ts` busca el botón por el nombre «+», que pasa a ser «Agregar receta»).
- No cambian y siguen valiendo: `crear-desde-el-buscador 1` y `3` (con texto escrito, «Todavía no hay recetas.» o «No hay recetas con «texto».» junto a «Crear «texto»»), `agregar-a-una-comida 4`, `lista-de-recetas 5`, `rango 4` y `lo-guardado 5` (con el rango al revés o sin guardar se ve solo ese aviso: `P ve el mensaje` compara el único mensaje que se ve), `entrar 2` (reintentar sin perder la invitación) y `cambios-sin-conexion 1` (el buscador de una comida apagado sin conexión).

«La pista» (`grupo-sin-recetas`): lo que una pantalla muestra porque el grupo no tiene recetas. Pantalla del grupo: «El grupo ya está listo.» (con su segundo texto y su botón, anotados con el primero). Calendario: «Tocá un día para elegir el almuerzo y la cena.». Recetas: el mensaje de la lista. Buscador de una comida: su mensaje. Sin conexión, Recetas y el buscador muestran «Todavía no hay recetas.» y la anotación lo cuenta como su pista; la del grupo y la del calendario quedan en «ninguna».

Solo en QA, porque en Gherkin no aporta o solo se ve en el navegador:

- S1, S2: que el primer texto se vea destacado y que todo vaya arriba de «Entrar con Google», en pantalla angosta y ancha (flujo 1).
- S4, S11: dónde va cada pista: la del grupo arriba de los miembros; la del calendario arriba de la grilla en pantalla ancha y de la lista en pantalla angosta (flujo 3).
- S5: el foco en el campo del nombre al tocar «Crear un grupo» y el error del nombre como descripción accesible del campo (flujo 2).
- S7: el nombre accesible «Agregar receta» del botón «+» (flujo 4, paso 1).
- S8: «Cargando…» en Recetas mientras se leen las recetas, y que con lo guardado la pista se vea enseguida (flujo 6). En Compras, «Cargando…» mientras se lee el rango (flujo 8, paso 6).
- S12: el texto «Buscar o crear receta» del campo, con y sin conexión (flujos 4 y 7).
- S16: las etiquetas para compartir de la página y su imagen, iguales con y sin link de invitación (flujo 9). Verlas en WhatsApp, a mano (Aparte).
- S17: el espacio a la izquierda de «Volver» en el detalle del día y en la receta (flujo 4, pasos 5 y 6).

### Traceability (@s ↔ test)

- S1: pantalla-de-entrada «pantalla-de-entrada 1, pantalla-de-entrada 2»; QA primeros-pasos flujo 1
- S2: pantalla-de-entrada «pantalla-de-entrada 1, pantalla-de-entrada 3, pantalla-de-entrada 4»; QA primeros-pasos flujo 1
- S3: pantalla-de-entrada «pantalla-de-entrada 2»; entrar «entrar 2»; QA primeros-pasos flujo 1
- S4: grupo-sin-recetas «grupo-sin-recetas 1, grupo-sin-recetas 2, grupo-sin-recetas 3, grupo-sin-recetas 4, grupo-sin-recetas 5»; QA primeros-pasos flujos 3 y 5
- S5: pantalla-de-entrada (ningún escenario: solo se ve en el navegador); QA primeros-pasos flujo 2
- S6: lista-de-recetas «lista-de-recetas 1, lista-de-recetas 5»; grupo-sin-recetas «grupo-sin-recetas 3, grupo-sin-recetas 4»; QA primeros-pasos flujo 4
- S7: grupo-sin-recetas (ningún escenario: solo se ve en el navegador); QA primeros-pasos flujo 4
- S8: grupo-sin-recetas «grupo-sin-recetas 3»; QA primeros-pasos flujo 6
- S9: grupo-sin-recetas «grupo-sin-recetas 4»; QA primeros-pasos flujo 5
- S10: grupo-sin-recetas «grupo-sin-recetas 5»; QA primeros-pasos flujo 7
- S11: grupo-sin-recetas «grupo-sin-recetas 2, grupo-sin-recetas 5»; QA primeros-pasos flujos 3 y 7 (y flujo 3, pasos 8 y 9: la pista que llega tarde no tapa hoy ni mueve a quien ya se movió); QA calendario flujo 3, paso 7 (al volver de un día, la lista queda donde estaba)
- S12: grupo-sin-recetas (ningún escenario: el texto del campo solo se ve en el navegador); cambios-sin-conexion «cambios-sin-conexion 1»; QA primeros-pasos flujos 4 y 7
- S13: agregar-a-una-comida «agregar-a-una-comida 4, agregar-a-una-comida 5»; crear-desde-el-buscador «crear-desde-el-buscador 1, crear-desde-el-buscador 3»; grupo-sin-recetas «grupo-sin-recetas 3, grupo-sin-recetas 4»; QA primeros-pasos flujo 4
- S14: lista-de-compras «lista-de-compras 4»; rango «rango 4»; QA primeros-pasos flujo 8
- S15: lista-de-compras «lista-de-compras 8»; lo-guardado «lo-guardado 5»; QA primeros-pasos flujos 7 y 8
- S16: pantalla-de-entrada (ningún escenario: etiquetas de la página); QA primeros-pasos flujo 9 y Aparte: la vista previa en WhatsApp
- S17: grupo-sin-recetas (ningún escenario: solo se ve en el navegador); QA primeros-pasos flujo 4

## core
**Allowed edits**: `src/core/`, `tests/props/recetas.props.test.ts` (solo si cambia la firma de `mensajeDeLista`, que usa)

Decisiones puras y textos, sincrónicas, sin Supabase, navegador ni Svelte; las usan por igual `acceptance` y `ui`. Si hay conexión y si las recetas ya se saben los reciben de afuera. Hoy existen y cambian: `mensajeDeLista` (`src/core/receta.ts`, la lista de Recetas), `mensajeDelBuscador` (`src/core/dia.ts`), `mensajeDeLaLista` (`src/core/compras.ts`, hoy con `NADA_PARA_COMPRAR`) y `TODAVIA_NO_HAY_RECETAS` (`src/core/textos.ts`). Los usan `acceptance/steps/recetas.ts`, `acceptance/steps/compras.ts`, `src/ui/ListaDeRecetas.svelte`, `src/ui/ComidaDelDetalle.svelte` y `src/ui/compras.svelte.ts`: si cambia una firma, esos roles se ajustan después.

**Rules**:
- Textos literales del spec, en `src/core/textos.ts`: «Elegí qué comen en el mes y sacá la lista de compras.», «Compartilo con tu casa: todos ven y cambian el mismo menú.», «Te invitaron a un grupo de Menú.», «Entrá con Google para sumarte y ver las recetas, el calendario y las compras del grupo.», «El grupo ya está listo.», «Empezá por elegir una comida, o pasale el link de invitación a quien quieras sumar.», «Elegir la primera comida», «Tocá un día para elegir el almuerzo y la cena.», «Todavía no hay recetas. Tocá + para agregar la primera.», «Todavía no hay recetas. Escribí un nombre para crear la primera.», «Todavía no hay recetas.», «Buscar o crear receta», «Agregar receta», «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.» y «Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.». Sale «No hay nada para comprar en estas fechas.».
- Entrada (S1, S2, S3): los dos textos según haya o no una invitación pendiente; el destacado es el primero. No dependen de si el link sirve ni de si la entrada se canceló o falló.
- Recetas sabidas (S8): que el grupo no tiene recetas se sabe cuando las recetas se leyeron o están guardadas en el dispositivo. Mientras no se saben, ninguna pista: ni la del grupo, ni la del calendario, ni el mensaje de Recetas, ni el del buscador por falta de recetas.
- Pistas del grupo y del calendario (S4, S10, S11): se ven si las recetas se saben, el grupo no tiene ninguna y hay conexión. La del calendario, además, solo en un mes que muestra sus días (no con «Sin conexión no se puede ver este mes.»).
- Mensaje de la lista de Recetas (S6, S10): sin recetas, «Todavía no hay recetas. Tocá + para agregar la primera.», escriba o no algo en el buscador; sin recetas y sin conexión, «Todavía no hay recetas.». Con recetas, como hoy.
- Mensaje del buscador de una comida (S10, S13): sin recetas, con el buscador vacío (sin contar espacios, como hoy), «Todavía no hay recetas. Escribí un nombre para crear la primera.»; con texto, «Todavía no hay recetas.»; sin conexión, siempre «Todavía no hay recetas.». Con recetas, como hoy. «Crear «texto»» no cambia.
- Compras sin ítems (S14, S15): una comida cuenta como elegida si tiene al menos una receta; Personas no cuenta. Si el rango no tiene ítems: sin ninguna comida elegida en sus días, «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.»; con alguna, «Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.». Igual con o sin recetas en el grupo y con o sin conexión si el rango está guardado. Con el rango al revés o sin guardar sin conexión, solo ese aviso, como hoy (`rangoParaMostrar`).

## acceptance
**Allowed edits**: `acceptance/steps/`, `acceptance/equivalence.ts`

**Features to connect**: `features/pantalla-de-entrada.feature`, `features/grupo-sin-recetas.feature`, `features/lista-de-recetas.feature`, `features/agregar-a-una-comida.feature`, `features/lista-de-compras.feature`

El repositorio en memoria suma, por dispositivo, si las recetas ya llegaron (para S8) y la pantalla de entrada ve si hay una invitación pendiente. Toda decisión y todo texto salen de `core`; los pasos no repiten reglas y son sincrónicos.

**New steps** (`P` es una persona, `G` un grupo, `F` una fecha «17 de diciembre de 2026», `D` y `T` textos; cualquier valor puede venir de `Examples`):

Estado y acciones.
- `las recetas tardan en llegar a P`: P, sin nada guardado, recibe todo lo del grupo menos las recetas. `a P le llegan las recetas`: llegan. No lo tiene que capturar `^las recetas de "([^"]+)" son: (.+)$` ni `^a (\S+) le llegan los datos$`.
- `P tiene abierta …` (paso existente) con un valor nuevo: `la pestaña Calendario con el buscador del almuerzo del F`, el detalle de F con el buscador del almuerzo abierto y vacío (como `P busca "" en el almuerzo`).
- `P abre <que>` (el patrón existente con columna, `abrirLo`) con los valores nuevos `la app` y `el link de "G"`, además de los de hoy (`un link que no existe`, `un link reemplazado de "G"`).
- `P toca "Elegir la primera comida"`: desde la pantalla del grupo, lo mismo que `P toca la pestaña Calendario`. No lo tiene que capturar `^(\S+) toca "([^"]+)" (\S+) veces$`.
- `P todavía no entró` (paso existente) con alguien que es de un grupo: no tiene sesión y sigue en su grupo (ya lo hace `noEntro`). Al entrar se aplica la invitación pendiente como siempre.
- Se reusan `P abre la app`, `P cierra la app y la vuelve a abrir`, `P abre el link de "G"`, `P abre <link>`, `P toca "Entrar con Google" y cancela | elige su cuenta`, `P abre el grupo desde el encabezado`, `P toca "<flecha>" N veces`, `P agrega la receta "R"`, `P borra la receta "R"`, `P se queda sin conexión`, `P vuelve a tener conexión`, `P busca "…"`, `"G" tiene Personas del almuerzo del F: N`, `hoy es F` y los demás de recetas, calendario y compras.

Resultados.
- `P ve arriba de "Entrar con Google": "D" y "T"`: en la pantalla de entrada, D destacado y T.
- `P ve la pista: T` y `P ve la pista: ninguna`: la pista de la pantalla que P tiene delante, según `core` (ver «La pista» en Artifacts): `El grupo ya está listo.` en la pantalla del grupo (con su segundo texto y su botón), `Tocá un día para elegir el almuerzo y la cena.` en el calendario, el mensaje de la lista en Recetas y el del buscador abierto en el detalle de un día, cuando son por falta de recetas.
- Se reusan `P ve el mensaje "…"` (con los textos nuevos de `core`), `P ve la pantalla de entrada | del grupo "G"`, `P ve un aviso de que no pudo entrar`, `P no ve el nombre, los miembros ni el link de "G"`, `P queda en …`, `P ve la pregunta "…"`, `P no ve ninguna pregunta ni aviso`, `P ve la pestaña Calendario en el mes actual`, `P ve el mes "…"`, `P ve la lista: nada`, `P ve los resultados: ninguno` y `P ve el botón "+"`.

**Notes**:
- El runtime solo reemplaza una captura que sea entera un `<columna>`: `<persona> todavía no entró`, `<persona> abre <link>`, `Dani abre <que>`, `Ana tiene abierta <pantalla>`, `Ana ve la pista: <pista>` y `<persona> abre la app | se queda sin conexión | toca la pestaña Compras | ve la lista: nada | ve el mensaje "<mensaje>"` tienen que aceptar la columna en esa captura.
- Mutaciones equivalentes que pueden quedar para `acceptance/equivalence.ts`: en `lista-de-compras 4`, `<el_17>` entre `Almuerzo: Agua` y `Almuerzo: Agua, Hielo / Cena: Agua` (las dos son comidas con recetas sin ingredientes).
- Al conectarlos, sacar de `docs/pipeline/pendientes.txt` `pantalla-de-entrada`, `grupo-sin-recetas`, `lista-de-recetas`, `agregar-a-una-comida` y `lista-de-compras`.

## ui
**Allowed edits**: `src/ui/`, `src/App.svelte`, `src/app.css`, `index.html` (la descripción y las etiquetas para compartir), `public/` (la imagen de la vista previa), `tests/hardening/` (solo para ajustar los tests que nombran lo que cambia)

**Visible behavior**: las pantallas «Entrada», «Crear un grupo», «Pantalla del grupo», «Pestaña Calendario», «Detalle del día», «Pestaña Compras» y «Pestaña Recetas» de `docs/spec.md`, «Vista previa al compartir» y «Botón «Volver»» de Aspecto, y los recorridos de `qa/primeros-pasos.md`. Respeta el tema y la navegación de `AGENTS.md`. Los textos y las decisiones salen de `core`.

**Rules**:
- Entrada (S1 a S3, `src/ui/Entrada.svelte`): los dos textos arriba de «Entrar con Google», el primero destacado (por ejemplo, un título), según haya invitación pendiente (`invitacionPendiente` de `src/adapters/invitacion.ts`, que ya existe). Con el aviso de entrada fallida siguen los mismos textos. Nunca el nombre del grupo.
- Crear un grupo (S5, `src/ui/SinGrupo.svelte`): al tocar «Crear un grupo», el foco va al campo del nombre. El error se asocia al campo (por ejemplo, `aria-describedby` hacia el texto del error y `aria-invalid` mientras está), sin perder el `role="alert"`.
- Pista del grupo (S4, `src/ui/PantallaDelGrupo.svelte`): arriba de los miembros, «El grupo ya está listo.» destacado, el segundo texto y el botón «Elegir la primera comida», que hace exactamente lo mismo que tocar «Calendario» en la barra (el mes que recuerda la pestaña).
- Pista del calendario (S11): arriba de la grilla en pantalla ancha y de la lista en pantalla angosta, en cualquier mes; no en un mes que muestra «Sin conexión no se puede ver este mes.».
- Recetas (S6, S7, S8, `src/ui/ListaDeRecetas.svelte`): el mensaje de `core`; «Cargando…» mientras no se saben las recetas (`recetasEstado.leidas` o lo guardado); el botón «+» sigue mostrando «+» y su nombre accesible es «Agregar receta» (por ejemplo, `aria-label`).
- Buscador de una comida (S12, S13, `src/ui/ComidaDelDetalle.svelte`): el campo dice «Buscar o crear receta» (hoy el `placeholder` dice «Agregar receta»); sin conexión se ve apagado como hoy. «Agregar receta» sigue siendo el título del formulario de receta nueva.
- Compras (S14, S15, `src/ui/compras.svelte.ts`, `src/ui/PestanaCompras.svelte`): el mensaje de `core` con las comidas del rango; «Cargando…» mientras se lee, como hoy.
- Sin recargar (S9, S10): las pistas dependen de las recetas que ya llegan sin recargar y del estado de conexión de la app; aparecen y desaparecen solas, también al volver la conexión.
- «Volver» (S17, `src/app.css`): `button.volver` deja de tener `padding-left: 0`; el espacio a la izquierda del texto es el mismo que a la derecha.
- Vista previa al compartir (S16): en `index.html`, `<meta name="description">` y las etiquetas `og:title` («Menú»), `og:description` («Elegí qué comen en el mes, compartilo con tu casa y sacá la lista de compras.») y `og:image` con URL absoluta `https://menu.reimon.dev/…` a una imagen nueva en `public/` con el logo (por ejemplo, 1200 × 630, sobre el fondo `#161311`). Como `index.html` es el mismo para cualquier ruta, la vista previa es la misma con un link de invitación, y no lleva datos del grupo.

## qa
**Allowed edits**: `e2e/` (el script nuevo `e2e/primeros-pasos.spec.ts`, los specs que usan los textos viejos y sus ayudas)

## Log

- L1 (2026-12-25): «que alguien que no conoce la app la entienda sin ayuda desde que llega hasta que carga su primera comida». Contexto: `.flawless-ui-ux/product.md`.
- L2 (2026-12-25): «aprobado», aceptando los textos y comportamientos de D1–D9; D10 quedó afuera.
- L3 (2026-12-25): respuestas del usuario a P1 y P2 del analyst: D21 y D22.
- L4 (2026-12-25): el usuario aprobó los escenarios y el procedimiento QA: «si».
