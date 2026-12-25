# sin-conexion

## Specs

- **S1** (§10): «La app está «sin conexión» cuando el dispositivo dice que no tiene conexión o cuando no puede leer los datos. Una conexión lenta no cuenta: mientras se espera, se ve lo guardado, y lo que se manda espera la respuesta con los botones bloqueados, sin darlo por fallido antes de tiempo. Si la señal va y viene y algo no se pudo guardar, sigue la regla de siempre: se avisa y no cambia nada (sección 1), salvo los tildes (más abajo).»
- **S2** (§10): «Sin conexión la app se abre y funciona igual en la app instalada y en una pestaña del navegador, en cualquier dispositivo donde se haya abierto antes con conexión.»
- **S3** (§10): «Se guarda lo último que la app recibió del grupo, incluidos los cambios de otro miembro que llegaron sin recargar: las recetas, los días del calendario, la lista de compras con sus tildes y la pantalla del grupo (nombre, miembros y link). Se guarda por persona y grupo, y no vence mientras la sesión siga abierta.»
- **S4** (§10): «Cada vez que la app tiene conexión guarda, aunque no se hayan abierto: todas las recetas; los días del mes de hoy y del siguiente; los días que falten para completar «Esta semana» y «Semana que viene» (secciones 8 y 9); y los tildes de todos los rangos cuyos días estén guardados. Además conserva los otros meses que se miraron, tal como se recibieron.»
- **S5** (§10): «Un día está guardado cuando la app recibió su contenido, aunque no tenga comidas. Un mes está disponible sin conexión solo si todos sus días están guardados; un rango de Compras, solo si todos sus días lo están.»
- **S6** (§10): «Al abrir la app con conexión, si hay algo guardado se ve enseguida, sin «Cargando…», y se actualiza sin recargar ni avisar cuando llegan los datos.»
- **S7** (§10): «Una versión nueva de la app se baja sola y se usa la próxima vez que se abre, sin aviso ni botón; nunca recarga la app mientras se usa. Lo guardado se conserva al cambiar de versión.»
- **S8** (§10): «Todo lo que es mirar funciona sobre lo guardado: cambiar de pestaña, navegar el mes con ◀ y ▶, abrir un día y una receta, el buscador de recetas y sus sugerencias, elegir el rango de Compras y copiar el link de invitación. «Hoy» sigue siendo la fecha del dispositivo (sección 8).»
- **S9** (§10): «Un mes que no está disponible muestra su título con ◀ y ▶ y, en lugar de los días, «Sin conexión no se puede ver este mes.».»
- **S10** (§10): «Un rango de Compras que no está disponible muestra, en lugar de la lista, «Sin conexión no se puede ver la lista de estas fechas.». Si la fecha de fin es anterior a la de inicio, se avisa lo de la sección 9 y no se muestra lista.»
- **S11** (§10): «Si la foto de Google de un miembro no está disponible, se ve la inicial del nombre (sección 3).»
- **S12** (§10): «Copiar un link que mientras tanto se reemplazó es inofensivo: quien lo abre ve «Este link de invitación ya no sirve. Pedí uno nuevo.» (sección 4).»
- **S13** (§10): «Quien tiene grupo ve arriba, debajo del encabezado, en todas las pantallas y mientras dure la falta de conexión: «Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras.». No dice de cuándo es lo que se ve.»
- **S14** (§10): «En las pantallas de entrada y sin grupo no hay aviso fijo: lo que se intente sin conexión falla con el aviso de siempre («No se pudo entrar. Probá de nuevo.» o «Algo falló y no se cambió nada. Probá de nuevo.»).»
- **S15** (§10): «Si al abrir sin conexión no hay nada guardado de la persona, se ve solo el aviso hasta que vuelva la conexión. Si nunca entró en ese dispositivo, se ve la pantalla de entrada.»
- **S16** (§10): «Solo se puede tildar y destildar en Compras, y «Cerrar sesión». Para quien tiene grupo, los demás botones y campos que cambian algo se ven apagados: agregar, editar y borrar recetas, agregar o quitar recetas de un día (incluido «Crear «texto»»), cambiar Personas, «Nuevo link», «Sacar» y «Salir del grupo».»
- **S17** (§10): «Un formulario que ya estaba abierto sigue abierto y se puede seguir escribiendo; «Guardar» se prende cuando vuelve la conexión.»
- **S18** (§10): ««Cerrar sesión» cierra la sesión en ese dispositivo y borra lo guardado de la persona y su grupo.»
- **S19** (§10): «Abrir un link de invitación sin conexión no cambia nada: quien tiene grupo ve lo que había con el aviso, y para usar el link tiene que abrirlo de nuevo con conexión. Quien no tiene sesión ve la pantalla de entrada y, si «Entrar con Google» falla, no pierde la invitación (sección 1).»
- **S20** (§10): «Tildar y destildar en Compras funciona sobre lo guardado, con las reglas de la sección 9. Se ve enseguida como cualquier tilde y queda guardado en el dispositivo aunque se cierre la app.»
- **S21** (§10): «Los tildes pendientes se mandan cuando vuelve la conexión con la app abierta, o la próxima vez que se abre con conexión. De cada ítem de cada rango se manda solo lo último que se hizo.»
- **S22** (§10): «Al mandarlos valen las reglas de la sección 9: si otro miembro tocó el mismo ítem mientras tanto, queda el último que se guardó, que es el que se manda; el tilde confirma la cantidad que se veía al tocar, así que si esa cantidad cambió, el ítem aparece sin tildar con la cantidad nueva.»
- **S23** (§10): «Un tilde que no se pudo guardar por falta de conexión, aunque la app creyera tenerla, no avisa ninguna falla: queda pendiente. El aviso «Algo falló y no se cambió nada. Probá de nuevo.» sale solo cuando el tilde llega y es rechazado; ahí el ítem vuelve a como estaba.»
- **S24** (§10): «Mientras estén pendientes, los demás miembros no los ven.»
- **S25** (§10): «Lo guardado del grupo se borra del dispositivo, antes de mostrar otra cosa, al cerrar sesión, al pasar a otro grupo con un link, cuando la app se entera de que sacaron a la persona (sección 5) o de que pasó a otro grupo desde otro dispositivo, y cuando la sesión ya no sirve. Otra cuenta que entra en el mismo dispositivo nunca ve lo de la anterior.»
- **S26** (§10): «Los tildes pendientes se descartan sin aviso cuando se borra lo guardado. Nunca se mandan a otro grupo ni con otra cuenta.»
- **S27** (§10): «El aviso desaparece y todo se actualiza sin recargar (Sincronización). Un formulario de receta abierto conserva lo escrito y se actualiza con las reglas de «Formulario abierto cuando otro miembro guarda la misma receta» (sección 7); si la receta se borró mientras tanto, sale «Esta receta se borró.».»
- **S28** (§10): «Si sacaron a la persona mientras estaba sin conexión, sigue viendo lo guardado hasta que vuelva la conexión. Al volver se aplica la sección 5: con la app abierta pasa sin recargar a la pantalla sin grupo con «Ya no estás en el grupo «X».», y lo guardado se borra.»
- **S29** (§10): «Si la sesión ya no sirve, se ve la pantalla de entrada y lo guardado se borra. Sin conexión la sesión sigue abierta.»
- **S30** (§10): «La app no tiene botón propio para instalarla: se instala con la opción del navegador («Instalar» o «Agregar a pantalla de inicio»), y todo funciona igual sin instalarla.»
- **S31** (§10): «Ejemplos: hoy es el jueves 17 de diciembre de 2026 y Ana abrió la app con conexión. Quedan guardados todas las recetas, diciembre 2026 y enero 2027 completos, y los tildes de los rangos dentro de esos días. Sin conexión, Ana ve diciembre y enero; febrero 2027, si nunca lo miró, muestra «Sin conexión no se puede ver este mes.». En Compras, «Esta semana» («Del 13 al 19 de diciembre») y «Este mes» se ven, y «Elegir fechas» del 28 de diciembre al 3 de enero también. Del 30 de noviembre al 6 de diciembre muestra «Sin conexión no se puede ver la lista de estas fechas.», porque el 30 de noviembre no está guardado; si Ana había mirado noviembre con conexión, sí se ve. En el súper, sin conexión, Ana tilda «Huevos 2 y más» en «Esta semana»: lo ve tildado enseguida y, aunque el teléfono se bloquee y cierre la app, queda pendiente. Mientras tanto Beto agrega al almuerzo del sábado una receta con «Huevos 3». Cuando Ana abre la app con conexión, el tilde se manda, pero como confirmaba «Huevos 2 y más», «Huevos 5 y más» aparece sin tildar.»
- **S32** (§1): «- La sesión queda abierta hasta que la persona toca «Cerrar sesión», también cuando no hay conexión (sección 10).»
- **S33** (§1): «Lo que la app guardó en ese dispositivo se borra al cerrar sesión (sección 10).»
- **S34** (§1): «Si falla cualquier otra acción, se avisa y no cambia nada; la excepción son los tildes de Compras que no se pudieron guardar por falta de conexión (sección 10).»
- **S35** (§5): «Si estaba sin conexión, se entera cuando vuelve la conexión (sección 10).»
- **S36** (§7): «Sin conexión no se pueden agregar, editar ni borrar recetas (sección 10).»
- **S37** (§8): «Sin conexión no se pueden hacer esos cambios (sección 10).»
- **S38** (§9 Los tildes): «Si el tilde llega y es rechazado, se avisa «Algo falló y no se cambió nada. Probá de nuevo.» y el ítem vuelve a como estaba. Si no se pudo guardar por falta de conexión, no se avisa: queda para mandarse después, y sin conexión se puede tildar y destildar (sección 10).»
- **S39** (§9 Cambios de otro miembro): «Sin conexión aparecen cuando vuelve (sección 10).»
- **S40** (Pantallas): «Aviso de sin conexión»
- **S41** (Pantallas): «Mes o rango sin guardar»
- **S42** (Sincronización): «- Sin conexión no hay sincronización: lo que otro miembro cambia aparece cuando vuelve la conexión, sin recargar, y se mandan los tildes pendientes (sección 10).»
- **S43** (Resumen): «la lista de compras y el uso sin conexión (ver lo último que se cargó y tildar en Compras), con la instalación como app.»

## Decisions

- D1 (2026-12-25, analyst): es la feature 5 de 5 (entrar-y-grupos D2). Cubre abrir la app sin internet y ver lo último que se cargó en solo lectura con un aviso de sin conexión, qué queda guardado en el dispositivo y cuándo se borra, y la instalación como app. La importación de `seed/` (ya hecha por un script aparte), la carga por el script de Claude y cargar las porciones de las recetas no son parte de esta feature. Porque así se dividió la app y el diseño aprobado define «Sin conexión» con esos alcances.
- D2 (2026-12-25, analyst): sin conexión la app se abre y funciona igual en la app instalada y en una pestaña del navegador, en cualquier dispositivo donde se haya abierto antes con conexión. Porque el diseño pide ver lo último que se cargó, no solo en la app instalada, y no instalar no tiene que dejar a nadie sin la lista.
- D3 (2026-12-25, analyst): lo que se guarda en el dispositivo es lo último que la app recibió del grupo, incluidos los cambios de otro miembro que llegaron sin recargar: el calendario, las recetas, la lista de compras con sus tildes y la pantalla del grupo (nombre, miembros y link). Se guarda por persona y grupo y no vence mientras la sesión siga abierta. Porque el diseño nombra calendario, recetas y lista de compras, y sin el nombre del grupo y sus miembros no se puede mostrar el encabezado ni la pantalla del grupo.
- D4 (2026-12-25, analyst): sin conexión todo lo que es mirar funciona sobre lo guardado: cambiar de pestaña, navegar el mes con ◀ y ▶, abrir un día y una receta, el buscador de recetas, elegir el rango de Compras y copiar el link de invitación. «Hoy» sigue siendo la fecha del dispositivo (§8). Porque mirar no cambia nada y el diseño solo pide conexión para los cambios. Copiar un link que mientras tanto se reemplazó es inofensivo: quien lo abre ve «Este link de invitación ya no sirve. Pedí uno nuevo.» (§4).
- D5 (2026-12-25, analyst): sin conexión no se puede agregar, editar ni borrar recetas, agregar o quitar recetas de un día, cambiar Personas, crear un grupo, generar un link nuevo, sacar a alguien ni salir del grupo. Los tildes dependen de P1 y cómo se ven esos botones, de P3. Porque el diseño aprobado dice que los cambios requieren conexión.
- D6 (2026-12-25, analyst): un mes del calendario que no está guardado muestra su título con ◀ y ▶ y, en lugar de los días, «Sin conexión no se puede ver este mes.». Un rango de Compras muestra la lista solo si todos sus días están guardados; si falta alguno, en lugar de la lista se ve «Sin conexión no se puede ver la lista de estas fechas.». Porque un mes vacío parecería un mes sin comidas y una lista con días faltantes daría cantidades equivocadas sin que se note.
- D7 (2026-12-25, analyst): la app está «sin conexión» cuando el dispositivo dice que no tiene conexión o cuando no puede leer los datos. Una conexión lenta no cuenta como sin conexión: mientras se espera, se ve lo guardado, y lo que se guarda espera la respuesta como hoy, con los botones bloqueados, sin darlo por fallido antes de tiempo. Si la señal va y viene y algo no se pudo guardar, sigue la regla de siempre: se avisa y no cambia nada (§1). Porque dar por fallido algo que después se guardó haría mentir al aviso «no se cambió nada».
- D8 (2026-12-25, analyst): al abrir la app con conexión, si hay algo guardado se ve enseguida, sin «Cargando…», y se actualiza sin recargar ni avisar cuando llegan los datos. Porque con señal mala (el súper) esperar la lectura deja la pantalla en blanco, y las actualizaciones sin recargar ya son la regla (Sincronización).
- D9 (2026-12-25, analyst): el aviso de sin conexión se ve arriba, debajo del encabezado, en todas las pantallas de quien tiene grupo, mientras dure la falta de conexión (su texto depende de P1 y P4). En las pantallas de entrada y sin grupo no hay aviso fijo: lo que se intente sin conexión falla con el aviso de siempre («No se pudo entrar. Probá de nuevo.» o «Algo falló y no se cambió nada. Probá de nuevo.»). Porque ahí no hay datos guardados que explicar.
- D10 (2026-12-25, analyst): cuando vuelve la conexión, el aviso desaparece y todo se actualiza sin recargar, como ya pasa al reconectar (Sincronización). Un formulario de receta abierto conserva lo escrito y se actualiza con las reglas de «Formulario abierto cuando otro miembro guarda la misma receta» (§7); si la receta se borró mientras tanto, sale «Esta receta se borró.» como siempre. Porque son las reglas que ya valen para los cambios de otro miembro.
- D11 (2026-12-25, analyst): si al abrir sin conexión no hay nada guardado de la persona, se ve solo el aviso de sin conexión hasta que vuelva. Si nunca entró en ese dispositivo, se ve la pantalla de entrada (D9). Porque no hay nada que mostrar y no hay que inventar pantallas nuevas.
- D12 (2026-12-25, analyst): «Cerrar sesión» funciona también sin conexión: cierra la sesión en ese dispositivo y borra todo lo guardado de la persona y su grupo. Porque lo privado no puede quedar legible para otra persona del dispositivo, y §1 ya dice que «Cerrar sesión» vale solo para ese dispositivo.
- D13 (2026-12-25, analyst): lo guardado del grupo se borra del dispositivo, antes de mostrar otra cosa, al cerrar sesión (D12), al pasar a otro grupo con un link, cuando la app se entera de que sacaron a la persona o de que pasó a otro grupo desde otro dispositivo, y cuando la sesión ya no sirve. Otra cuenta que entra en el mismo dispositivo nunca ve lo de la anterior. Porque quien no es del grupo no ve sus datos (§2).
- D14 (2026-12-25, analyst): si sacan a la persona mientras está sin conexión, sigue viendo lo guardado hasta que vuelva la conexión, porque no hay forma de saberlo antes. Cuando vuelve, se aplica §5 en ese momento: con la app abierta pasa sin recargar a la pantalla sin grupo con «Ya no estás en el grupo «X».», y lo guardado se borra (D13). Porque es la regla de §5 aplicada cuando la app se entera.
- D15 (2026-12-25, analyst): sin conexión la sesión sigue abierta (§1: hasta tocar «Cerrar sesión»). Si al volver la conexión la sesión ya no sirve, se ve la pantalla de entrada y lo guardado se borra (D13). Porque cerrar la sesión por estar sin señal rompería §1 y dejaría sin la lista justo en el súper.
- D16 (2026-12-25, analyst): abrir un link de invitación sin conexión no cambia nada: quien tiene grupo ve lo que había con el aviso de sin conexión, y para usarlo tiene que abrirlo de nuevo con conexión. Quien no tiene sesión ve la pantalla de entrada y, si «Entrar con Google» falla, no pierde la invitación (§1). Porque usar el link sola al volver la conexión haría aparecer la pregunta de cambio de grupo (§4) sin que nadie la pidiera.
- D17 (2026-12-25, analyst): sin conexión, si la foto de Google de un miembro no está disponible, se ve la inicial del nombre. Porque es la regla de §3 para quien no tiene foto.
- D18 (2026-12-25, analyst): la app no tiene botón propio para instalarla: se instala con la opción del navegador («Instalar» o «Agregar a pantalla de inicio»), y todo funciona igual sin instalarla. Porque el diseño solo pide que se pueda instalar, en iPhone un botón propio no es posible y un botón más es complejidad que no se pidió.
- D19 (2026-12-25, analyst): una versión nueva de la app se baja sola y se usa la próxima vez que se abre la app, sin aviso ni botón; nunca recarga la app mientras se usa. Lo guardado en el dispositivo se conserva al cambiar de versión. Porque recargar en medio del uso perdería un formulario a medio escribir y un aviso de versión es complejidad que no se pidió.
- D20 (2026-12-25, analyst): los flujos de QA ya aprobados «sin conexión, la acción falla y avisa» (entrar-y-grupos flujo 9, recetas flujo 11, calendario flujo 14, compras flujo 11) siguen valiendo para una conexión que va y viene (D7). Con el navegador sin conexión, quedan como están o cambian según P1 y P3; el gherkin-writer los ajusta después de esas respuestas. Porque la falla real sigue existiendo aunque la app sepa que no hay conexión.
- D21 (2026-12-25, usuario): «Sí, y se manda después» (P1). Sin conexión se puede tildar y destildar en Compras; es el único cambio posible sin conexión, y se manda solo cuando vuelve la conexión. Reemplaza el «solo lectura» del diseño para los tildes. Costos aceptados: el otro no ve esos tildes hasta entonces, y si se cierra sesión antes, se pierden.
- D22 (2026-12-25, usuario): «Este mes y el que viene (Recomendada)» (P2). Cada vez que la app tiene conexión guarda en el dispositivo todas las recetas, el mes de hoy y el siguiente, los días que falten para completar «Esta semana» y «Semana que viene», y los tildes de esos días, aunque no se hayan abierto. Además conserva los otros meses que se miraron.
- D23 (2026-12-25, usuario): «Apagados (Recomendada)» (P3). Sin conexión, los botones y campos que cambian cosas se ven apagados, salvo los tildes (D21) y «Cerrar sesión» (D12). Un formulario abierto sigue abierto, se puede seguir escribiendo, y «Guardar» se prende cuando vuelve la conexión.
- D24 (2026-12-25, usuario): «No (Recomendada)» (P4). El aviso no dice de cuándo es lo que se ve. Por D21, su texto es «Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras.».
- D25 (2026-12-25, orquestador): los tildes hechos sin conexión se ven enseguida como cualquier tilde y quedan guardados en el dispositivo aunque se cierre la app; se mandan al volver la conexión con la app abierta o la próxima vez que se abre con conexión. De cada ítem se manda solo lo último que se hizo. Porque en el súper el teléfono se bloquea o cierra la app, y lo tildado no se puede perder por eso.
- D26 (2026-12-25, orquestador): al mandarlos valen las reglas de siempre (§9): si otro miembro tocó el mismo ítem mientras tanto, queda el último que se guardó, o sea el que se manda; el tilde confirma la cantidad que se veía al tocar, así que si cambió, el ítem aparece sin tildar con la cantidad nueva. Porque no hace falta una regla nueva y el usuario lo aceptó en P1.
- D27 (2026-12-25, orquestador): si un tilde no se pudo guardar por falta de conexión, aunque la app creyera tenerla, no sale el aviso de falla: queda para mandarse como en D25. El aviso «Algo falló y no se cambió nada. Probá de nuevo.» queda para cuando el tilde llega y es rechazado; ahí el ítem vuelve a como estaba. Cambia compras S26 y su flujo 11. Porque con señal que va y viene, perder el tilde según el instante en que se tocó sería justo lo que se quiso evitar.
- D28 (2026-12-25, orquestador): los tildes sin mandar se descartan sin aviso cuando se borra lo guardado (D13): al cerrar sesión, cambiar de grupo o ser sacado. Nunca se mandan a otro grupo ni con otra cuenta. Porque son del grupo y de la persona que los hizo.
- D29 (2026-12-25, orquestador): crear un grupo no se apaga sin conexión: como dice D9, en las pantallas sin grupo lo que se intente falla con el aviso de siempre. Corrige D5. Porque ahí no hay aviso fijo que explique un botón apagado.
- D30 (2026-12-25, orquestador): quien no tiene grupo y abre la app sin conexión ve la pantalla sin grupo, sin aviso de arriba, si la app ya sabía en ese dispositivo que no tenía grupo; si no lo sabía, vale D11. Lo hace `ui`, sin escenario. Porque es lo mismo que ve con la app ya abierta (D9).
- D31 (2026-12-25, orquestador): si la persona pasó a otro grupo desde otro dispositivo y la app está abierta al enterarse, se borra lo guardado del grupo anterior y se ve el grupo nuevo con el mismo comportamiento que la app ya tiene hoy con conexión. Lo hace `ui`, sin escenario. Porque no hace falta una regla nueva.
- D32 (2026-12-25, orquestador): si `ui` hace la migración de `tildar_item` y `destildar_item`, las llamadas de la versión ya publicada de la app, sin el grupo esperado, tienen que seguir funcionando. Porque la base se actualiza antes que la app y hay teléfonos que siguen un rato con la versión anterior.

## Artifacts

- Gherkin: `features/lo-guardado.feature` (S2, S3, S4, S5, S7, S8, S9, S10, S11, S12, S30, S31, S41, S43), `features/aviso-sin-conexion.feature` (S1, S6, S13, S14, S15, S19, S40), `features/cambios-sin-conexion.feature` (S8, S16, S17, S19, S36, S37), `features/tildes-pendientes.feature` (S1, S20, S21, S22, S23, S24, S31, S34, S38, S42), `features/borrar-lo-guardado.feature` (S18, S25, S26, S28, S29, S32, S33, S35), `features/al-volver-la-conexion.feature` (S3, S27, S39, S42). Cambian: `features/compras-del-grupo.feature` (S34, S38: `compras-del-grupo 6` pasa a ser el tilde que llega y es rechazado), `features/invitacion.feature` (S1, S34: en `invitacion 8`, «se corta la conexión» pasa a «la conexión se corta sin que la app lo note»).
- QA: `qa/sin-conexion.md` (14 flujos y dos apartes a mano: instalar y versión nueva). Cambian, porque sin conexión los botones ahora se apagan (D20, D23, D27, D29): `qa/entrar-y-grupos.md` (flujo 4, pasos 8 y 9; flujo 9, con dos pasos nuevos), `qa/recetas.md` (flujo 11, paso 5 nuevo), `qa/calendario.md` (flujo 14, paso 7 nuevo) y `qa/compras.md` (flujo 11, con el rechazo de tildes). Lo que antes se hacía «sin conexión» para que una acción falle ahora es un «corte sin aviso» (los pedidos a Supabase fallan y la app cree tener conexión) o, para los tildes, un «rechazo de tildes». Crear un grupo sigue fallando sin conexión (D29). Los scripts de `e2e/` de esos flujos (`flujo4-cambiar-de-grupo.spec.ts`, `flujo9-sin-conexion.spec.ts`, `recetas.spec.ts`, `calendario.spec.ts`, `compras.spec.ts`) los ajusta `qa`.

Dos formas de quedarse sin conexión, en todo el Gherkin y en QA:

- «P se queda sin conexión» (QA: el modo sin conexión del navegador): la app lo sabe. Se ve el aviso de arriba, se apaga lo que cambia algo y los tildes quedan pendientes.
- La señal se corta sin que la app lo note (S1, S23). Una acción que no es un tilde falla con «Algo falló y no se cambió nada. Probá de nuevo.» y no cambia nada: es lo que ya prueban `grupo 6`, `recetas-del-grupo 8`, `calendario-del-grupo 7` e `invitacion 8` con «la acción falla». Esos escenarios no cambian de texto; su paso tiene que modelar esta forma, no la primera. Un tilde, en cambio, no avisa y queda pendiente (`tildes-pendientes 5`). El aviso de un tilde sale solo si llega y es rechazado (`compras-del-grupo 6`, `tildes-pendientes 6`).

Solo en QA, porque en Gherkin no aporta:

- S2, S30, S43: que la app se abra sin conexión en una pestaña del navegador, sin «Cargando…» ni página de error, y que no tenga botón para instalarla (flujo 1). Instalarla, a mano (Aparte: instalar).
- S6: que no se vea «Cargando…» y que aparezca en menos de 2 segundos (flujo 14). Qué se ve antes y después de que lleguen los datos está en `aviso-sin-conexion 5`.
- S1: que con una conexión lenta lo que se manda espere con el botón bloqueado y sin aviso (flujo 14, paso 5).
- S11: la inicial cuando la foto de un miembro no carga (flujo 4, paso 8).
- S13: dónde va el aviso, debajo del encabezado, en pantalla angosta y ancha (flujo 5, pasos 2 a 7).
- S27, S42: que al volver la conexión todo llegue sin recargar (flujos 7, 11 y 13). Qué se ve después está en Gherkin.

Sin verificar por la pantalla, y quién lo verifica:

- S7 (versión nueva): no se puede provocar desde la app en modo qa. Lo garantiza `ui` con la configuración del service worker: la versión nueva se baja y queda esperando hasta que no quede ninguna pestaña ni ventana de la app abierta, sin `skipWaiting`, sin `clients.claim` que cambie la página abierta, sin recargar y sin aviso; lo guardado no vive en el caché del service worker, así que cambiar de versión no lo toca. Si puede, `ui` lo comprueba con un script de `e2e/` que sirve un build, abre la app, sirve otro build y comprueba que la página abierta no se recarga y que al cerrar y abrir se usa el nuevo con lo guardado intacto. Una persona lo prueba al publicar (Aparte: versión nueva).
- S29 (la sesión ya no sirve): no se puede provocar por la pantalla. Está en `borrar-lo-guardado 2`. `ui` tiene que distinguir un refresco de sesión rechazado por Supabase (la sesión ya no sirve) de uno que no llegó por falta de conexión (la sesión sigue), y probarlo en `tests/hardening/`.
- S25, S18 (que lo guardado se borre del dispositivo, no solo de la pantalla): por la pantalla, QA ve que otra cuenta no ve nada y que los tildes pendientes no se mandan (flujos 10 a 12). Que no quede nada en el almacenamiento del navegador lo comprueba `ui` con un script de `e2e/` que, después de cerrar sesión, de pasar a otro grupo y de ser sacado, lee el almacenamiento con `page.evaluate` (IndexedDB, `localStorage` y Cache Storage) y no encuentra datos de la persona ni del grupo, salvo la sesión vigente que guarda Supabase.
- Que el caché del service worker tenga solo archivos de la app: `ui`, en el mismo script (en Cache Storage no hay respuestas de Supabase ni fotos de miembros).

Cómo se leyó el spec donde no era literal:

- «Los demás botones y campos que cambian algo se ven apagados» (S16): los buscadores del almuerzo y la cena del detalle del día solo sirven para agregar, así que se apagan; con eso «Crear «texto»» no aparece. El buscador de la pestaña Recetas, volver, abrir una receta desde el día, los rangos y «Copiar link» siguen prendidos (`cambios-sin-conexion 1`). Crear un grupo no se apaga (D29).
- Una pregunta que ya estaba abierta cuando se perdió la conexión (cambiar de grupo, «Sacar», «Salir del grupo», «Borrar» una receta): su botón de confirmar también se apaga, y cancelar sigue. No hay escenario; lo hace `ui`.
- «Abrir un link … quien tiene grupo ve lo que había» (S19): ve la app como al abrirla, en la pestaña Calendario, con el aviso de arriba y sin pregunta (`cambios-sin-conexion 3`).
- «No hay nada guardado de la persona» (S15): la persona tiene la sesión abierta en el dispositivo pero nada guardado, como quien venía usando la versión anterior de la app, que no guardaba nada (`aviso-sin-conexion 4`).
- Qué ve al abrir la app sin conexión quien no tiene grupo no está dicho: no hay escenario. `aviso-sin-conexion 2` prueba la pantalla sin grupo con la app ya abierta.
- Un día está guardado cuando la app recibió su contenido (S5): son los días de los meses que la app pidió enteros (S4) y de los meses que se miraron. No se prueba si un cambio de otro miembro que llega sin recargar para un día de un mes no guardado cuenta como guardado; QA flujo 2 lo evita cerrando la app.
- «Los días que falten para completar «Semana que viene»» (S4): «Semana que viene» siempre cae dentro del mes de hoy y el siguiente, así que nunca faltan días; solo «Esta semana» puede necesitar días del mes anterior (`lo-guardado 7`). Ese mes no queda disponible por tener algunos días.
- Un rango al revés que tampoco está guardado muestra el error de §9, no el de sin conexión (`lo-guardado 5`).
- «De cada ítem se manda solo lo último que se hizo» (S21, S22): tildar y destildar el mismo ítem sin conexión manda el destildado, que pisa lo que otro miembro haya hecho mientras tanto (`tildes-pendientes 3`).
- Un tilde pendiente que llega cuando la cantidad ya cambió deja el ítem sin tildar, y no vuelve a tildarse si la cantidad vuelve a la de antes, igual que §9 («Volver después a la cantidad anterior no lo vuelve a tildar») (`tildes-pendientes 4`).
- «El ítem vuelve a como estaba» (S23): como está en el grupo, lo que ven los demás.
- Pasar a otro grupo desde otro dispositivo: qué ve la persona con la app abierta en el momento en que se entera no está dicho. Se prueba al abrir la app (`borrar-lo-guardado 4`).
- «P vuelve a tener conexión» con la app cerrada no manda nada: se manda al abrirla (`tildes-pendientes 2`).

### Traceability (@s ↔ test)

- S1: aviso-sin-conexion «aviso-sin-conexion 5»; tildes-pendientes «tildes-pendientes 5»; invitacion «invitacion 8»; grupo «grupo 6»; recetas-del-grupo «recetas-del-grupo 8»; calendario-del-grupo «calendario-del-grupo 7»; QA sin-conexion flujos 8 y 14
- S2: lo-guardado «lo-guardado 1, lo-guardado 3, lo-guardado 11»; QA sin-conexion flujo 1 y Aparte: instalar
- S3: lo-guardado «lo-guardado 8, lo-guardado 9»; al-volver-la-conexion «al-volver-la-conexion 4»
- S4: lo-guardado «lo-guardado 1, lo-guardado 3, lo-guardado 6, lo-guardado 7»; QA sin-conexion flujos 2 y 3
- S5: lo-guardado «lo-guardado 1, lo-guardado 2, lo-guardado 4, lo-guardado 5, lo-guardado 7»
- S6: aviso-sin-conexion «aviso-sin-conexion 5»; QA sin-conexion flujo 14
- S7: lo-guardado (ningún escenario: lo verifica `ui`, ver Artifacts); QA sin-conexion Aparte: versión nueva
- S8: lo-guardado «lo-guardado 2, lo-guardado 4, lo-guardado 9, lo-guardado 10, lo-guardado 11»; cambios-sin-conexion «cambios-sin-conexion 2»
- S9: lo-guardado «lo-guardado 2, lo-guardado 7»
- S10: lo-guardado «lo-guardado 5, lo-guardado 7»
- S11: lo-guardado (ningún escenario); QA sin-conexion flujo 4
- S12: lo-guardado «lo-guardado 10»; QA sin-conexion flujo 4
- S13: aviso-sin-conexion «aviso-sin-conexion 1»; QA sin-conexion flujo 5
- S14: aviso-sin-conexion «aviso-sin-conexion 2, aviso-sin-conexion 3»
- S15: aviso-sin-conexion «aviso-sin-conexion 3, aviso-sin-conexion 4»
- S16: cambios-sin-conexion «cambios-sin-conexion 1»
- S17: cambios-sin-conexion «cambios-sin-conexion 1, cambios-sin-conexion 2»
- S18: borrar-lo-guardado «borrar-lo-guardado 1»
- S19: cambios-sin-conexion «cambios-sin-conexion 3»; aviso-sin-conexion «aviso-sin-conexion 3»
- S20: tildes-pendientes «tildes-pendientes 1, tildes-pendientes 7»
- S21: tildes-pendientes «tildes-pendientes 1, tildes-pendientes 2, tildes-pendientes 3»
- S22: tildes-pendientes «tildes-pendientes 3, tildes-pendientes 4»
- S23: tildes-pendientes «tildes-pendientes 5, tildes-pendientes 6»
- S24: tildes-pendientes «tildes-pendientes 1, tildes-pendientes 2, tildes-pendientes 5»
- S25: borrar-lo-guardado «borrar-lo-guardado 1, borrar-lo-guardado 2, borrar-lo-guardado 3, borrar-lo-guardado 4, borrar-lo-guardado 5, borrar-lo-guardado 6»
- S26: borrar-lo-guardado «borrar-lo-guardado 1, borrar-lo-guardado 2, borrar-lo-guardado 3, borrar-lo-guardado 4, borrar-lo-guardado 6»
- S27: al-volver-la-conexion «al-volver-la-conexion 1, al-volver-la-conexion 2, al-volver-la-conexion 3, al-volver-la-conexion 4, al-volver-la-conexion 5, al-volver-la-conexion 6»
- S28: borrar-lo-guardado «borrar-lo-guardado 3»
- S29: borrar-lo-guardado «borrar-lo-guardado 2»
- S30: lo-guardado (ningún escenario); QA sin-conexion flujo 1 y Aparte: instalar
- S31: lo-guardado «lo-guardado 1, lo-guardado 2, lo-guardado 4, lo-guardado 5, lo-guardado 6»; tildes-pendientes «tildes-pendientes 4»
- S32: borrar-lo-guardado «borrar-lo-guardado 2»
- S33: borrar-lo-guardado «borrar-lo-guardado 1»
- S34: tildes-pendientes «tildes-pendientes 5»; compras-del-grupo «compras-del-grupo 6»; invitacion «invitacion 8»
- S35: borrar-lo-guardado «borrar-lo-guardado 3»
- S36: cambios-sin-conexion «cambios-sin-conexion 1»
- S37: cambios-sin-conexion «cambios-sin-conexion 1»
- S38: compras-del-grupo «compras-del-grupo 6»; tildes-pendientes «tildes-pendientes 5, tildes-pendientes 6»
- S39: al-volver-la-conexion «al-volver-la-conexion 2»
- S40: aviso-sin-conexion «aviso-sin-conexion 1»
- S41: lo-guardado «lo-guardado 2, lo-guardado 5»
- S42: al-volver-la-conexion «al-volver-la-conexion 1, al-volver-la-conexion 2, al-volver-la-conexion 3, al-volver-la-conexion 4»; tildes-pendientes «tildes-pendientes 1»
- S43: lo-guardado «lo-guardado 1, lo-guardado 4»; QA sin-conexion flujo 1

## core
**Allowed edits**: `src/core/`, `src/App.svelte` (solo si un tipo nuevo de `core` lo pide para compilar)

Decisiones puras y textos, sincrónicas, sin Supabase, navegador ni Svelte: las usan por igual el repositorio en memoria de `acceptance` y las pantallas de `ui`. «Hoy» y si hay conexión los reciben de afuera. Ya existen y se reusan: `itemsDelRango`, `tildar`, `destildar`, `estaTildado`, `tildesQueQuedan`, `lineasDeLaLista` (`src/core/compras.ts`), los rangos de `src/core/rango.ts`, `mesDe`, `mesSiguiente`, `mesAnterior`, `diasDelMes`, `sumarDias` (`src/core/mes.ts`), `accionesEnElGrupo`, `aQuienesPuedeSacar` (`src/core/grupo.ts`) y los textos de `src/core/textos.ts`.

**Rules**:
- Qué pedir para guardar (S4): dado «hoy», los días del mes de hoy y del siguiente, más los días que falten para completar «Esta semana» y «Semana que viene»; con ellos, todas las recetas, la pantalla del grupo y los tildes de los rangos cuyos días estén todos guardados. Los meses que se miraron se suman tal como se recibieron.
- Disponible sin conexión (S5, S9, S10): un mes, si todos sus días están guardados; un rango, si todos los días de inicio a fin lo están. Un rango al revés da primero el error de §9 (`lo-guardado 5`). Los textos: «Sin conexión no se puede ver este mes.» y «Sin conexión no se puede ver la lista de estas fechas.».
- El aviso de arriba (S13): «Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras.». Se ve solo con grupo y sin conexión; sin grupo o sin sesión, nunca (S14). Con sesión y nada guardado, sin conexión se ve solo el aviso (S15).
- Prendido o apagado (S16, S17, D29): una decisión por acción y estado de conexión. Sin conexión se apagan agregar, editar y borrar recetas, «Guardar» del formulario, agregar y quitar recetas de un día (los buscadores de las comidas, las cruces y «Crear «texto»»), Personas, «Nuevo link», «Sacar», «Salir del grupo» y confirmar una pregunta que cambia algo. Siguen prendidos mirar, navegar, volver, buscar recetas, las sugerencias, elegir el rango, tildar y destildar, «Copiar link», «Cancelar», escribir en un formulario abierto, «Cerrar sesión» y crear un grupo.
- Tildes pendientes (S20 a S24, S26): son de una persona y un grupo. Por ítem de cada rango queda solo lo último que se hizo (tildar con la cantidad que se veía, o destildar). Lo que se ve es lo guardado del grupo con los pendientes encima. Al mandarlos, cada uno pisa lo que haya (queda el último que se guardó); después, un tilde cuya cantidad ya no es la que se ve se quita, como en compras S27 (`tildes-pendientes 4`). Si fueron rechazados, el ítem queda como está en el grupo. Nunca se mandan si la persona o el grupo de la sesión no son los de los pendientes.
- Cuándo se borra lo guardado (S25, S26, S28, S29): una decisión que, con la persona de la sesión, si la sesión sirve y el grupo actual de la persona (cuando se sabe), dice si lo guardado (con sus pendientes) sigue o se borra: se borra si no hay sesión, si la sesión ya no sirve, si es de otra persona o de otro grupo. Sin conexión, sin novedades, sigue.
- «Sin conexión» (S1): cuando el dispositivo dice que no hay conexión o una lectura falló por la red. Lento no es sin conexión: no hay plazo para dar algo por fallido.
- Textos literales del spec: los tres de arriba, más los que ya existen («Algo falló y no se cambió nada. Probá de nuevo.», «No se pudo entrar. Probá de nuevo.», «Ya no estás en el grupo «X».», «Esta receta se borró.», «Otro miembro cambió esta receta.»).

## acceptance
**Allowed edits**: `acceptance/steps/`, `acceptance/equivalence.ts`

**Features to connect**: `features/lo-guardado.feature`, `features/aviso-sin-conexion.feature`, `features/cambios-sin-conexion.feature`, `features/tildes-pendientes.feature`, `features/borrar-lo-guardado.feature`, `features/al-volver-la-conexion.feature`, `features/compras-del-grupo.feature`, `features/invitacion.feature`

El repositorio en memoria suma, por persona, un dispositivo: si tiene conexión (sí, no o lenta), si la sesión sirve, lo guardado (de qué persona y grupo; los días recibidos, los meses que miró, las recetas, la pantalla del grupo y los tildes) y los tildes pendientes. Con conexión y la app abierta, la persona recibe todo en el momento y lo guarda; con la app cerrada no recibe nada; sin conexión ve lo guardado. Antes de que una persona abra la app en el escenario no tiene nada guardado («P tiene abierta …» abre la app). Lo que otro miembro cambia queda en el grupo y llega a cada persona cuando corresponde. `w.conexion` global deja de alcanzar: la conexión es de cada dispositivo. Toda decisión y todo texto salen de `core`; los pasos no repiten reglas. Los pasos son sincrónicos.

**New steps** (`P` y `Q` son personas, `G` un grupo, `F` una fecha «17 de diciembre de 2026», `X` el texto de un ítem; cualquier valor puede venir de `Examples`):

Estado y acciones.
- `P se queda sin conexión` y `P vuelve a tener conexión`: el dispositivo de P pierde o recupera la conexión, y la app lo sabe. Al volver con la app abierta llega todo lo que cambió, se mandan los pendientes y se aplica lo de §5 si sacaron a P; con la app cerrada no pasa nada hasta `P abre la app`.
- `P vuelve a tener conexión y lo que manda es rechazado`: como el anterior, pero los tildes pendientes llegan y no se aceptan.
- `P quiere <accion> y no llega por falta de conexión`: `tildar "X"` o `destildar "X"`; la app cree tener conexión, el tilde no llega y queda pendiente; enseguida la señal vuelve, pero el pendiente se manda recién al abrir la app.
- `P quiere <accion> y es rechazado`: `tildar "X"` o `destildar "X"` con conexión; el tilde llega y no se acepta (`compras-del-grupo 6`, que antes era `… y la acción falla`).
- `P quiere <accion> y la acción falla` (paso existente) y el problema `la conexión se corta sin que la app lo note` de `<problema> antes de que P confirme` (reemplaza a `se corta la conexión`): lo que P manda no llega mientras la app cree tener conexión. No es `P se queda sin conexión`: no apaga nada ni muestra el aviso de arriba.
- `la conexión de P es lenta` y `a P le llegan los datos`: con la conexión lenta, P ve lo guardado y lo que pide no llega hasta el segundo paso.
- `P no tiene nada guardado en el dispositivo`: P tiene sesión y nada guardado.
- `la sesión de P deja de servir`: Supabase ya no acepta la sesión del dispositivo de P; P se entera al tener conexión.
- `P se pasa a "G" desde otro dispositivo`: abre el link de G en otro dispositivo y confirma; su dispositivo queda como estaba. No lo tiene que capturar `^(\S+) (<columna>|sale del grupo|se pasa a "…")$`.
- `Q entra con Google en el dispositivo de P` (también con `<otra>` en Q): desde ahí, lo que hace Q usa el dispositivo y lo guardado de ese dispositivo.
- `P toca "Entrar con Google"`: sin elegir cuenta; sin conexión, falla con «No se pudo entrar. Probá de nuevo.». No es `P toca "Entrar con Google" y …`.
- `P tiene abierta …` (paso existente) con valores nuevos: `la pestaña Calendario`, `la pestaña Calendario en el día F` (con el detalle de F abierto) y `la pantalla del grupo`.
- Se reusan `P abre la app`, `P cierra la app y la vuelve a abrir`, `P tiene la app cerrada`, `hoy es F`, `P toca "◀" | "▶" N veces` (también con N = 0), `P toca la pestaña …`, `P abre el día F`, `P abre el grupo desde el encabezado`, `P toca "Cerrar sesión"`, `P toca "Nuevo link"`, `P saca a Q`, `P abre el link de | el link nuevo de | el link anterior de "G"`, `P confirma`, `P crea un grupo con el nombre "…"`, `P toca "Entrar con Google" y elige su cuenta`, `P elige …`, `P tilda | destilda "X"`, `P agrega | quita "R" … del F`, los pasos de recetas y del formulario.

Resultados.
- `P ve arriba el aviso "T"`: el aviso fijo debajo del encabezado, con ese texto. `P no ve ningún aviso arriba`: no hay aviso fijo. `P ve solo el aviso "T"`: la pantalla es solo el aviso. El aviso de arriba no cuenta en `P no ve ninguna pregunta ni aviso`.
- `P ve apagados: A, B` y `P ve prendidos: A, B`: los controles de la pantalla que P tiene delante, según `core`. Valores: `"+"`, `el buscador`, `"Editar"`, `"Borrar"`, `volver`, `el buscador del almuerzo`, `el buscador de la cena`, `la cruz de "R"`, `Personas del almuerzo`, `Personas de la cena`, `la receta "R"`, `"Nuevo link"`, `"Sacar" junto a Q`, `"Salir del grupo"`, `copiar el link`, `"Cerrar sesión"`, `"Guardar"`, `"Cancelar"`, `los campos`.
- `P no ve los días del mes`: en lugar de los días, solo el mensaje.
- `P ve el link anterior de "G"`: el link que P ve es el que G tenía antes del último reemplazo.
- `P no ve un aviso de que la acción falló`.
- Se reusan `P ve el mensaje "…"` (con los textos nuevos de `core`), `P ve el mes "…"`, `P ve en el mes el F: …` (con `nada`), `P ve marcado como hoy: N`, `P ve las fechas "…"`, `P ve la lista: …` (con `nada`), `P ve la pestaña Calendario en el mes actual`, `P ve la pantalla de entrada | sin grupo | del grupo "G"`, `P ve un aviso de que …`, `P queda en …`, `P ve la pregunta "…"`, `P ve estos miembros: …`, `P ve el link nuevo de "G"`, `P no ve ninguna receta de | ningún día de | la lista de compras ni los tildes de | el nombre, los miembros ni el link de "G"` y los de recetas y formulario.

**Notes**:
- No escribir patrones `P <algo>` sueltos; revisar que `P se pasa a "G" desde otro dispositivo`, `P no ve un aviso de que …`, `P ve arriba el aviso "…"` (frente a `P ve arriba del formulario: …`) y `P toca "Entrar con Google"` no caigan en patrones existentes.
- El runtime solo reemplaza una captura que sea entera un `<columna>`: `<otra> entra con Google en el dispositivo de Ana`, `<otra> se queda sin conexión`, `Ana tiene abierta <pantalla>` y `Ana quiere <accion> y …` necesitan patrones que acepten la columna en esa captura.
- Mutaciones equivalentes para `acceptance/equivalence.ts`: `<pantalla>` en `aviso-sin-conexion 1` (el aviso es el mismo en todas las pantallas).
- Al conectarlos, sacar de `docs/pipeline/pendientes.txt` `lo-guardado`, `aviso-sin-conexion`, `cambios-sin-conexion`, `tildes-pendientes`, `borrar-lo-guardado`, `al-volver-la-conexion`, `compras-del-grupo` e `invitacion`.

## ui
**Allowed edits**: `src/ui/`, `src/App.svelte`, `src/app.css`, `src/adapters/`, `src/main.ts`, `index.html`, `public/` (el manifest, los íconos y, si hace falta, `public/_headers` de Cloudflare Pages), `vite.config.ts`, `package.json`, `package-lock.json`, `tsconfig.app.json`, `tsconfig.node.json`, `supabase/migrations/` y `supabase/tests/` (solo la migración de abajo), `tests/hardening/`, `e2e/ayuda.ts` y scripts nuevos de `e2e/` para el almacenamiento y el service worker

**Visible behavior**: las pantallas «Aviso de sin conexión» y «Mes o rango sin guardar» de `docs/spec.md`, los botones apagados sin conexión y los recorridos de `qa/sin-conexion.md`. Respeta el tema y la navegación de `AGENTS.md` (`<header class="encabezado">`, `<nav class="barra" aria-label="Pestañas">`); el aviso de arriba va debajo del encabezado, sin tapar nada, en pantalla angosta y ancha. Las decisiones y los textos salen de `core`.

**Rules**:
- Service worker (S2, S7, S30): guarda solo los archivos de la app (el build, los íconos y el manifest), para abrirla sin conexión en una pestaña o instalada. Nunca guarda respuestas de Supabase, fotos de miembros (tampoco `/avatars/` de qa) ni nada privado. La versión nueva espera a que no quede ninguna pestaña abierta: sin recargar, sin aviso y sin botón. Sin botón propio para instalar; el manifest ya está en `public/manifest.webmanifest`. Si Cloudflare Pages cachea de más el archivo del service worker o `index.html`, se agrega `public/_headers`.
- Cómo se prueba: el service worker necesita un build de producción. `playwright.config.ts` ya sirve `npm run build:qa` con `vite preview` en `127.0.0.1:4173` (un contexto seguro, donde el service worker se registra); `vite` en modo dev no sirve para probarlo. Con `reuseExistingServer: true`, hay que volver a construir después de cambiar el service worker.
- Lo guardado (S3, S25): en el navegador (por ejemplo IndexedDB), con clave de persona y grupo: recetas, días recibidos y meses mirados, tildes, la pantalla del grupo y los tildes pendientes. No se guarda ningún secreto aparte de la sesión que Supabase ya guarda. Se borra antes de mostrar otra cosa en los casos de S25, y otra cuenta nunca lo lee. Se actualiza con lo que llega sin recargar.
- Al abrir (S6, S15): con algo guardado se muestra enseguida, sin «Cargando…» (hoy está en `src/App.svelte`, `src/ui/ListaDeRecetas.svelte` y `src/ui/PestanaCompras.svelte`), y se actualiza sin aviso cuando llegan los datos.
- Conexión (S1): «sin conexión» por `navigator.onLine` y los eventos `online` y `offline` (`src/adapters/navegador.ts` ya escucha `online`), o porque una lectura falló por la red. Una conexión lenta no se da por perdida: sin plazos que den algo por fallido. Lo que se manda sigue bloqueando su botón hasta la respuesta.
- Apagados (S16, S17): `disabled` en los botones y campos que `core` apaga, también en una pregunta que ya estaba abierta. Un formulario abierto sigue abierto y «Guardar» se prende al volver la conexión.
- Tildes pendientes (S20 a S26): se guardan en el dispositivo al tocar, se ven enseguida y se mandan al volver la conexión con la app abierta o al abrirla con conexión, solo después de comprobar que la sesión sirve y que la persona sigue en el grupo de los pendientes; si no, se descartan sin aviso. Un envío que no llegó por la red no avisa y queda pendiente; uno rechazado avisa con «Algo falló y no se cambió nada. Probá de nuevo.» y el ítem vuelve a como está en el grupo. Después de mandarlos, los tildes que quedaron con otra cantidad se quitan como ya se hace (`quitar_tildes_viejos`).
- Sesión (S29, S32): sin conexión la sesión sigue abierta; un refresco que Supabase rechaza es una sesión que ya no sirve (pantalla de entrada y lo guardado se borra), uno que no llega por la red no lo es.
- Fotos (S11): si la foto de un miembro no carga, se ve la inicial (`src/ui/Avatar.svelte`), nunca una imagen rota.
- Al volver la conexión (S27, S28, S42): se lee todo de nuevo sin recargar, como ya se hace al reconectar (`escucharTablas`, `alVolverALaApp`); el formulario abierto se actualiza con las reglas que ya existen; si sacaron a la persona, pasa a la pantalla sin grupo con «Ya no estás en el grupo «X».» y lo guardado se borra.
- Base de datos: no hace falta ninguna migración para guardar ni para leer. Para S26 («nunca se mandan a otro grupo»): `tildar_item` y `destildar_item` usan el grupo actual de quien llama, así que un tilde pendiente de «Casa» mandado justo después de pasar a «Oficina» caería en «Oficina». La única migración permitida es darles el grupo esperado (por ejemplo, un parámetro `p_grupo` con el que no hacen nada si no es el de quien llama), con su prueba pgTAP en `supabase/tests/`. Si `ui` lo resuelve sin migración, tiene que explicar por qué no queda carrera.
- Los tests de `tests/hardening/` que nombran lo que cambia (`estado.test.ts`, `navegador.test.ts`, `supabase.test.ts`, `compras-ui.test.ts`, etc.) se ajustan donde haga falta, sin perder lo que prueban.

## Log

- L1 (2026-12-25): «dale, sigamos con la 5», respondiendo a «Queda la feature 5: sin conexión e instalación. ¿Seguimos con esa, o primero cargamos las porciones de las recetas?».
- L2 (2026-12-25): respuestas a P1–P4: «Sí, y se manda después», «Este mes y el que viene (Recomendada)», «Apagados (Recomendada)», «No (Recomendada)».
