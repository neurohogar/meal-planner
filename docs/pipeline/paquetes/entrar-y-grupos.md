# entrar-y-grupos

## Specs

- **S1** (1. Entrar): «Se entra solo con el botón «Entrar con Google», y puede entrar cualquier cuenta de Google, sin aprobación previa.»
- **S2** (1. Entrar): «La sesión queda abierta hasta que la persona toca «Cerrar sesión».»
- **S3** (1. Entrar): ««Cerrar sesión» vale solo para ese dispositivo, no saca a la persona de su grupo y nunca borra el grupo, aunque sea la última persona. Al volver a entrar ve el mismo grupo.»
- **S4** (1. Entrar): «Si se cancela o falla la entrada con Google, se vuelve a la pantalla de entrada con un aviso y se puede reintentar sin perder la invitación que se estaba abriendo. Si falla cualquier otra acción, se avisa y no cambia nada.»
- **S5** (2. Grupo): «Cada persona está en un solo grupo, o en ninguno.»
- **S6** (2. Grupo): «Quien no pertenece a un grupo no ve su nombre, sus miembros ni sus datos. La única excepción es el nombre del grupo en la pregunta de cambio de grupo (sección 4).»
- **S7** (2. Grupo): «Quien entra sin grupo y sin link ve la opción «Crear un grupo» y una línea que explica que para sumarse a un grupo existente tiene que abrir su link.»
- **S8** (2. Grupo): «El nombre del grupo es obligatorio, sin contar espacios al principio y al final, y tiene hasta 40 caracteres. Puede repetirse entre grupos. Lo que identifica al grupo es su link.»
- **S9** (2. Grupo): «El nombre del grupo no se puede cambiar.»
- **S10** (2. Grupo): «Quien crea un grupo queda como su primer miembro y es quien puede sacar a otros miembros (sección 5).»
- **S11** (2. Grupo): «Después de crear un grupo o unirse a uno se ve la pantalla del grupo.»
- **S12** (3. Miembros): «Todos los miembros ven la lista de miembros, copian el link de invitación, generan un link nuevo y salen del grupo. La única diferencia entre miembros es que solo quien tiene el permiso de sacar puede sacar a otro (sección 5).»
- **S13** (3. Miembros): «Los miembros se muestran con nombre y foto de Google, en orden de llegada al grupo; si no tienen foto, se muestra la inicial del nombre.»
- **S14** (4. Invitación y link): «Cada grupo tiene un link de invitación. No vence y sirve para varias personas, hasta que un miembro genera uno nuevo con «Nuevo link» o se saca a alguien (sección 5): en ese momento el link anterior deja de servir y los demás miembros siguen en el grupo.»
- **S15** (4. Invitación y link): ««Nuevo link» no pide confirmación.»
- **S16** (4. Invitación y link): «Quien abre un link válido y no tiene grupo queda unido directamente, sin confirmar. Si no había entrado, entra con Google y queda unido al volver.»
- **S17** (4. Invitación y link): «Quien abre el link de su propio grupo entra normalmente, sin pregunta ni aviso.»
- **S18** (4. Invitación y link): «Quien ya tiene grupo y abre el link de otro grupo ve la pregunta «Vas a dejar «X» y pasar a «Y». ¿Seguro?», donde X es su grupo actual e Y el del link. Si cancela, sigue en su grupo sin cambios. Si confirma, pasa a «Y» y deja de tener acceso a «X».»
- **S19** (4. Invitación y link): «Si es la última persona de «X», la pregunta de cambio de grupo avisa además: «Sos la última persona de «X». Si pasás a «Y», «X» y todo lo cargado se borran y no se pueden recuperar.»»
- **S20** (4. Invitación y link): ««X» se borra solo si el pase a «Y» se concretó. Si el pase falla, «X» y sus datos quedan como estaban.»
- **S21** (4. Invitación y link): «Un link inexistente o reemplazado muestra «Este link de invitación ya no sirve. Pedí uno nuevo.» y no cambia el grupo de la persona.»
- **S22** (4. Invitación y link): «El link de un grupo borrado se comporta como un link que ya no sirve.»
- **S23** (5. Sacar a un miembro y permiso de sacar): «Solo una persona por grupo tiene el permiso de sacar a otros: al principio, quien creó el grupo.»
- **S24** (5. Sacar a un miembro y permiso de sacar): «El botón «Sacar» aparece junto a cada uno de los demás miembros, y lo ve solo quien tiene el permiso. Quien tiene el permiso, para irse, usa «Salir del grupo».»
- **S25** (5. Sacar a un miembro y permiso de sacar): ««Sacar» pide confirmación: «¿Sacar a «N» del grupo? Se genera un link de invitación nuevo y el anterior deja de servir. «N» solo puede volver si alguien le pasa el link nuevo.»»
- **S26** (5. Sacar a un miembro y permiso de sacar): «Al sacar a alguien se genera un link nuevo y el anterior deja de servir. No hay lista de bloqueados: la persona sacada puede volver con el link nuevo si alguien se lo pasa.»
- **S27** (5. Sacar a un miembro y permiso de sacar): «La persona sacada pierde el acceso en el momento. Si tiene la app abierta, pasa sin recargar a la pantalla de quien no tiene grupo con el aviso «Ya no estás en el grupo «X».»; si no, ve esa pantalla, sin el aviso, la próxima vez que entra. Lo que había cargado queda en el grupo.»
- **S28** (5. Sacar a un miembro y permiso de sacar): «Cuando quien tiene el permiso se va del grupo (sale o se pasa a otro) y quedan otros miembros, el permiso pasa solo a quien lleva más tiempo en el grupo. Si quien creó el grupo vuelve, entra como un miembro más.»
- **S29** (6. Salir y borrar el grupo): ««Salir del grupo» pide confirmación: «¿Salir de «X»? Vas a quedar sin grupo y vas a poder volver solo con un link de invitación.» Después deja a la persona sin grupo. Si quedan otros miembros, los datos quedan para ellos.»
- **S30** (6. Salir y borrar el grupo): «Si es la última persona del grupo, la confirmación de «Salir del grupo» avisa: «Sos la última persona de «X». Si salís, «X» y todo lo cargado se borran y no se pueden recuperar.» Si confirma, el grupo desaparece con todo lo cargado y no se puede recuperar.»
- **S31** (6. Salir y borrar el grupo): «Si alguien es la última persona se decide al confirmar, no al mostrar el aviso. Si mientras tanto se sumó alguien, el grupo no se borra. Si mientras tanto quedó sola, se le muestra el aviso de borrado antes de seguir. Nunca se borra un grupo con otros miembros ni sin haber avisado.»
- **S32** (6. Salir y borrar el grupo): «Un grupo solo se borra cuando su última persona sale o se pasa a otro grupo; «Cerrar sesión» nunca lo borra.»
- **S33** (Sincronización): «La lista de miembros, el link de invitación y el permiso de sacar se actualizan sin recargar cuando otro miembro los cambia, para que nadie comparta un link que ya no sirve.»
- **S34** (Sincronización): «Quien es sacado con la app abierta pasa sin recargar a la pantalla «Sin grupo» (sección 5).»

## Decisions

- D1 (2026-12-16, usuario): «dale, link de invitación y un grupo por persona». Se invita con un link, no agregando por mail, y cada persona está en un solo grupo.
- D2 (2026-12-16, usuario): «dale, arrancá con entrar y grupos». La app se divide en 5 features: 1 entrar y grupos, 2 recetas, 3 calendario, 4 compras, 5 sin conexión e instalación. Esta es la 1.
- D3 (2026-12-16, analyst): se entra solo con «Entrar con Google» y puede entrar cualquier cuenta de Google, sin aprobación. Porque L1 dice que «todos podrian loguearse con sus gmail».
- D4 (2026-12-16, analyst, ajustada por D22 y D23): todos los miembros pueden ver los miembros, copiar el link, generar uno nuevo y salir. La única diferencia es que solo quien creó el grupo puede sacar a otro (D23). Porque L1 no distingue roles y D23 agrega una sola excepción.
- D5 (2026-12-16, analyst): quien no pertenece a un grupo no ve su nombre, sus miembros ni sus datos. La única excepción es el nombre del grupo en la pregunta de D10. Porque L1 pide que cada uno vea solo lo de su grupo.
- D6 (2026-12-16, analyst): quien entra sin grupo y sin link ve la opción «Crear un grupo» y una línea que explica que para sumarse a uno existente tiene que abrir su link. Porque sin grupo no hay nada más para mostrar.
- D7 (2026-12-16, analyst): el nombre del grupo es obligatorio, sin contar espacios al principio y al final, y tiene hasta 40 caracteres. Puede repetirse entre grupos. Porque solo sirve para reconocerlo; lo que identifica al grupo es el link.
- D8 (2026-12-16, analyst): el nombre del grupo no se puede cambiar en esta feature. Porque nadie lo pidió y se puede agregar después sin romper nada.
- D9 (2026-12-16, analyst): quien abre un link válido y no tiene grupo queda unido directamente, sin confirmar. Si no había entrado, entra con Google y queda unido al volver. Porque abrir el link ya expresa la intención.
- D10 (2026-12-16, analyst, ajustada por D22 y D23): quien ya tiene grupo y abre el link de otro ve «Vas a dejar «X» y pasar a «Y». ¿Seguro?». Si es la última persona de «X», la pregunta avisa además que «X» y todo lo cargado se borran y no se pueden recuperar (D22). Si cancela, sigue en su grupo sin cambios. «X» se borra solo si el pase a «Y» se concretó. Porque D1 permite un solo grupo, cambiar le quita el acceso al anterior y nadie tiene que perder datos por un pase fallido.
- D11 (2026-12-16, analyst): quien abre el link de su propio grupo entra normalmente, sin pregunta ni aviso. Porque no hay nada que cambiar.
- D12 (2026-12-16, analyst): un link inexistente o reemplazado muestra «Este link de invitación ya no sirve. Pedí uno nuevo.» y no cambia el grupo de la persona. Porque tiene que saber qué hacer y no perder nada.
- D13 (2026-12-16, analyst, ajustada por D22 y D23): el link no vence y sirve para varias personas hasta que un miembro genera uno nuevo o se saca a alguien (D26); en ese momento el anterior deja de servir. Los demás miembros siguen en el grupo. Porque es lo más simple y «Nuevo link» alcanza para cortarlo.
- D14 (2026-12-16, analyst): «Nuevo link» no pide confirmación. Porque no se pierden datos: alcanza con volver a compartir el link.
- D15 (2026-12-16, analyst, ajustada por D22 y D23): «Salir del grupo» pide confirmación y deja a la persona sin grupo (D6). Si quedan otros miembros, los datos quedan para ellos y puede volver con un link válido. Si es la última, la confirmación avisa que el grupo y todo lo cargado se borran y no se pueden recuperar (D22). Porque los datos son del grupo, no de la persona.
- D16 (2026-12-16, analyst): «Cerrar sesión» no saca a la persona del grupo y vale solo para ese dispositivo. Al volver a entrar ve el mismo grupo. Porque cerrar sesión y salir del grupo son acciones distintas.
- D17 (2026-12-16, analyst): la sesión queda abierta hasta «Cerrar sesión». Porque pedir Google cada vez molesta en el celular.
- D18 (2026-12-16, analyst): los miembros se muestran con nombre y foto de Google, en orden de llegada al grupo; sin foto, se muestra la inicial. Porque alcanza para reconocerse y no hay que cargar un perfil.
- D19 (2026-12-16, analyst): la lista de miembros y el link se actualizan sin recargar cuando otro miembro los cambia. Porque un link viejo en pantalla se compartiría sin servir.
- D20 (2026-12-16, analyst): después de crear un grupo o unirse se ve la pantalla del grupo. Porque ahí están el link y los miembros, y las otras pantallas llegan con las features siguientes.
- D21 (2026-12-16, analyst): si se cancela o falla la entrada con Google, se vuelve a la pantalla de entrada con un aviso y se puede reintentar sin perder la invitación. Si falla otra acción, se avisa y no cambia nada. Porque nadie tiene que quedar a medias.
- D22 (2026-12-16, usuario): «Se borra todo». Si la última persona se va del grupo (sale o se pasa a otro), la app avisa antes y, si confirma, el grupo desaparece con todo lo cargado y no se puede recuperar.
- D23 (2026-12-16, usuario): «Solo quien creó el grupo». Solo quien creó el grupo puede sacar a otro miembro, con confirmación.
- D24 (2026-12-16, analyst): cuando quien puede sacar miembros se va del grupo (sale o se pasa a otro) y quedan otros, el permiso pasa solo a quien lleva más tiempo en el grupo. Si quien creó el grupo vuelve, entra como un miembro más. Porque así siempre hay exactamente una persona que puede sacar a otros, sin tener que elegirla.
- D25 (2026-12-16, analyst): el botón «Sacar» aparece junto a cada uno de los demás miembros y lo ve solo quien tiene el permiso; para irse, esa persona usa «Salir del grupo». Porque mostrarle a alguien un botón que no puede usar confunde.
- D26 (2026-12-16, analyst): al sacar a alguien se genera un link nuevo y el anterior deja de servir; la confirmación lo avisa. La persona sacada puede volver solo si alguien le pasa el link nuevo: no hay lista de bloqueados. Porque si el link vigente siguiera sirviendo, podría volver a entrar enseguida.
- D27 (2026-12-16, analyst): la persona sacada pierde el acceso en el momento. Si tiene la app abierta, pasa sin recargar a la pantalla de quien no tiene grupo (D6) con el aviso «Ya no estás en el grupo «X».»; si no, ve esa pantalla, sin el aviso, la próxima vez que entra. Lo que había cargado queda en el grupo. Porque tiene que entender qué pasó y los datos son del grupo.
- D28 (2026-12-16, analyst): si alguien es la última persona se decide al confirmar, no al mostrar el aviso. Si mientras tanto se sumó alguien, el grupo no se borra; si mientras tanto quedó sola, se le muestra el aviso de borrado antes de seguir. Porque nunca se borra un grupo con otros miembros ni sin haber avisado.
- D29 (2026-12-16, analyst): el link de un grupo borrado se comporta como un link que ya no sirve (D12), y «Cerrar sesión» nunca borra el grupo aunque sea la última persona. Porque el grupo ya no existe en el primer caso y la persona sigue siendo miembro en el segundo (D16).

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## ui
Allowed edits:

## Log

- L1 (2026-12-16): «quiero q se puedan crear "grupos", entonces todos podrian loguearse con sus gmail pero solo verian o podrian modificar lo de su grupo»
