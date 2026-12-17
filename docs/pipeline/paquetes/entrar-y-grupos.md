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

- Gherkin: `features/entrar.feature` (S1, S2, S3, S4, S7, S11, S16, S32), `features/grupo.feature` (S4, S6, S8, S9, S10, S11, S12, S13, S23, S24), `features/invitacion.feature` (S5, S6, S11, S14, S15, S16, S17, S18, S19, S20, S21, S22, S31, S32, S33), `features/sacar.feature` (S6, S14, S23, S25, S26, S27, S28, S33, S34), `features/salir.feature` (S22, S28, S29, S30, S31, S32)
- QA: `qa/entrar-y-grupos.md` (un procedimiento para los cinco features; su script es `e2e/entrar-y-grupos.spec.ts`)

Solo en QA, porque en Gherkin no aporta:

- S3: que «Cerrar sesión» valga solo para ese dispositivo (flujo 8).
- S13: la foto o la inicial de cada miembro (flujos 1 y 2). El orden de llegada sí está en Gherkin.
- S33 y S34: que el cambio aparezca sin recargar (flujos 2 a 6). Qué ve cada persona después del cambio sí está en Gherkin.
- S4: crear un grupo sin conexión (flujo 9).

Sin verificar en esta feature:

- S27, S29, S30: «lo cargado» todavía no existe, porque recetas, calendario y compras llegan con las features 2 a 4. Acá se verifica que el grupo queda o desaparece.
- S1 y S4 con Google de verdad: en modo qa no hay Google. Es una prueba manual al final de `qa/entrar-y-grupos.md`.

Cómo se leyó el spec donde no era literal:

- El spec no fija el texto de los avisos de entrada fallida y de acción fallida, ni el del error del nombre. Los elige `core`, en castellano rioplatense.
- S30: el aviso de borrado reemplaza a la pregunta común de «Salir del grupo», que promete poder volver. En el cambio de grupo (S19) se muestran las dos: la pregunta y el aviso.
- S6: sin sesión no se muestra nada del grupo del link, ni el nombre ni si el link sirve. El link se resuelve después de entrar.
- S27: el aviso «Ya no estás en el grupo «X».» es solo para quien fue sacado, no para quien salió o se cambió desde otro dispositivo.

### Traceability (@s ↔ test)

- S1: entrar «entrar 1»
- S2: entrar «entrar 3»
- S3: entrar «entrar 4»; QA flujo 8
- S4: entrar «entrar 2»; grupo «grupo 6»; QA flujo 9
- S5: invitacion «invitacion 5, invitacion 7»
- S6: grupo «grupo 5»; invitacion «invitacion 5»; sacar «sacar 3»
- S7: entrar «entrar 1»
- S8: grupo «grupo 1, grupo 2, grupo 3»
- S9: grupo «grupo 4»
- S10: grupo «grupo 1, grupo 4»
- S11: entrar «entrar 2»; grupo «grupo 1»; invitacion «invitacion 1, invitacion 5»
- S12: grupo «grupo 4»
- S13: grupo «grupo 4»; QA flujos 1 y 2
- S14: invitacion «invitacion 1, invitacion 3»; sacar «sacar 1, sacar 5»
- S15: invitacion «invitacion 3»
- S16: entrar «entrar 2»; invitacion «invitacion 1»
- S17: invitacion «invitacion 2»
- S18: invitacion «invitacion 5, invitacion 6»
- S19: invitacion «invitacion 7»
- S20: invitacion «invitacion 7, invitacion 8»
- S21: invitacion «invitacion 4»
- S22: invitacion «invitacion 4, invitacion 7»; salir «salir 3»
- S23: grupo «grupo 4»; sacar «sacar 6»
- S24: grupo «grupo 4»
- S25: sacar «sacar 2»
- S26: sacar «sacar 1, sacar 5»
- S27: sacar «sacar 3, sacar 4»
- S28: sacar «sacar 6, sacar 7»; salir «salir 4»
- S29: salir «salir 1, salir 2»
- S30: salir «salir 3»
- S31: invitacion «invitacion 9, invitacion 10»; salir «salir 4, salir 5»
- S32: entrar «entrar 4»; invitacion «invitacion 7»; salir «salir 3»
- S33: invitacion «invitacion 3»; sacar «sacar 1»; QA flujos 2 a 6
- S34: sacar «sacar 3»; QA flujo 5

## core
**Allowed edits**: `src/core/`

Decisiones puras y textos. Sin Supabase, navegador ni Svelte, y sincrónicas: las usan por igual el repositorio en memoria de `acceptance` y las pantallas de `ui`.

**Rules**:
- Nombre del grupo (S8): se recorta al principio y al final, y después tiene que tener entre 1 y 40 caracteres. Devuelve el nombre recortado o el error.
- Qué pantalla se ve (S7, S11): entrada sin sesión; sin grupo con sesión y sin grupo; la del grupo si tiene uno.
- Qué pasa al abrir un link, según la persona y el link:

| Persona | Link | Resultado |
|---|---|---|
| Sin sesión | cualquiera | Pantalla de entrada. La invitación se guarda, también si la entrada falla o se cancela, y se resuelve al entrar (S4, S16) |
| Sin grupo | válido | Queda unida, sin preguntar (S16) |
| En «X» | de «X» | Pantalla de «X», sin pregunta ni aviso (S17) |
| En «X» | de «Y» | Pregunta de cambio (S18), con el aviso de borrado si es la última de «X» (S19) |
| Con o sin grupo | inexistente, reemplazado o de un grupo borrado | Mensaje de S21, y su grupo no cambia |

- Salir y cambiar de grupo (S20, S30, S31): se decide con los miembros que hay al confirmar y con lo que se le avisó a la persona.

| Al confirmar | ¿Vio el aviso de borrado? | Resultado |
|---|---|---|
| Quedan otros miembros | sí o no | Se va; el grupo sigue |
| Es la última | sí | Se va y el grupo se borra. En un cambio, solo si el pase se concretó |
| Es la última | no | No cambia nada; se le muestra el aviso de borrado y tiene que confirmar otra vez |

- Miembros (S13): orden de llegada. Quien vuelve llega de nuevo, al final. Inicial del nombre para quien no tiene foto.
- Permiso de sacar (S10, S23, S24, S28): lo tiene quien creó el grupo; si se va, pasa a quien lleva más tiempo de los que quedan. Volver no lo devuelve. «Sacar» va junto a cada otro miembro y solo lo ve quien tiene el permiso.
- Sacar (S26) genera un link nuevo. Salir y cambiar de grupo no lo cambian.
- Textos literales, con las comillas «» y la puntuación del spec: la pregunta de S18, los avisos de borrado de S19 y S30, el mensaje de S21, la pregunta de S25, el aviso de S27 y la pregunta de S29. Los que el spec no fija (entrada fallida, acción fallida, error del nombre y la línea de S7) los escribe `core`.

## acceptance
**Allowed edits**: `acceptance/steps/`, `acceptance/equivalence.ts`

**Features to connect**: `features/entrar.feature`, `features/grupo.feature`, `features/invitacion.feature`, `features/sacar.feature`, `features/salir.feature`

Repositorio en memoria con personas, sesiones, grupos, links y la pantalla que ve cada persona. Toda decisión y todo texto salen de `core`; los pasos no repiten reglas. Los pasos son sincrónicos.

**New steps** (`P` es una persona, `G` un grupo; cualquier valor puede venir de `Examples`):

Estado inicial. Quien se nombra ya entró y tiene la app abierta, salvo que el paso diga otra cosa.
- `el grupo "G" con P, P…`: en orden de llegada; la primera lo creó y tiene el permiso.
- `P no tiene grupo`; `P todavía no entró`; `P tiene la app abierta`; `P tiene la app cerrada`.

Acciones.
- `P abre la app`; `P cierra la app y la vuelve a abrir`.
- `P toca "Entrar con Google" y elige su cuenta`, `… y cancela`, `… y Google falla`.
- `P crea un grupo con el nombre "N"`: cada «·» del valor es un espacio.
- `P abre el link de "G"`: el vigente. `P abre el link nuevo de "G"`: el vigente después de un cambio. `P abre el link anterior de "G"`: el reemplazado.
- `P abre un link que no existe`; `P abre un link reemplazado de "G"` (el paso reemplaza el link y abre el viejo); `P abre el link de un grupo borrado` (el paso crea el grupo y lo borra).
- `P toca "Nuevo link"`, `"Salir del grupo"`, `"Cerrar sesión"`; `P toca "Sacar" junto a P`. Las acciones con pregunta no se concretan hasta `P confirma`; `P cancela` las descarta.
- `P saca a P`, `P sale del grupo`, `P se pasa a "G"`: la acción completa, con su confirmación.
- `P quiere generar un link nuevo | sacar a P | salir del grupo y la acción falla`: la acción completa, confirmada, con el repositorio fallando.
- `… antes de que P confirme`, con P mirando la pregunta: `se corta la conexión`, `P genera un link nuevo`, `P se suma a "G"`, `P sale de "G"`.

Resultados.
- `P ve la pantalla de entrada`, `P ve la pantalla sin grupo`, `P ve la pantalla del grupo "G"`.
- `P ve la opción "Crear un grupo"`; `P ve que para sumarse a un grupo existente tiene que abrir su link` (la línea de `core`).
- `P ve estos miembros: P, P…`: la lista completa, en orden, como la ve P en su grupo.
- `P queda en "G"`, `P queda en ningún grupo`; `el grupo "G" ya no existe`: no está en el repositorio y su link ya no sirve.
- `P ve la pregunta "…"`, `P ve el aviso de borrado "…"`, `P ve el mensaje "…"`: texto exacto.
- `P no ve ningún aviso de borrado`; `P no ve ninguna pregunta ni aviso`.
- `P ve un aviso de que no pudo entrar | la acción falló | el link ya no sirve`: el último es el mensaje de S21.
- `P ve un error en el nombre`.
- `P ve el link nuevo de "G"`: ve el vigente, y es distinto del que había al empezar el escenario. `el link de "G" sigue siendo el mismo`; `P y P ven links de invitación distintos`.
- `P ve el botón "Sacar" junto a: P, P… | nadie`; `en "G" solo P puede sacar a otros`.
- `P puede copiar el link, generar uno nuevo y salir del grupo`; `P no puede cambiar el nombre del grupo`: según las acciones que ofrece la pantalla del grupo.
- `P no ve el nombre, los miembros ni el link de "G"`: nada de lo que recibe P trae datos de «G».

**Notes**:
- El runtime busca el patrón en el texto sin reemplazar y solo reemplaza una captura que sea entera un `<columna>`. En estos pasos la columna es una frase y el patrón tiene que aceptarla: `<persona> abre <link>`, `<persona> <se_va>`, `<persona> queda en <grupo>` (la celda puede ser `ningún grupo` o `"Oficina"`, con comillas), `<problema> antes de que Caro confirme`, `Caro ve un aviso de que <aviso>`, `Ana quiere <accion> y la acción falla`, `Ana toca "Entrar con Google" y <problema>`. Un valor desconocido hace fallar el paso.
- `acceptance/equivalence.ts` no existe y `acceptance-mutate` lo necesita. Son equivalentes las mutaciones de `escrito` que dejan el mismo resultado: en `grupo 1`, las que recortadas dan el mismo `guardado`; en `grupo 2`, las que siguen siendo inválidas.

## ui
**Allowed edits**: `src/ui/`, `src/App.svelte`, `src/main.ts`, `src/app.css`, `src/adapters/`, `index.html`, `public/`, `supabase/migrations/`, `supabase/tests/`, `supabase/seed.sql`, `supabase/config.jsonc`, `.env.example`, `package.json`, `package-lock.json`, `vite.config.ts`, `tests/hardening/grupos.test.ts`, `tests/hardening/estado.test.ts`

**Visible behavior**: las cuatro pantallas de «Pantallas» en `docs/spec.md` y los recorridos de `qa/entrar-y-grupos.md`. Las decisiones y los textos salen de `core`.

**Rules**:
- El link es `<url de la app>/?unirse=<código>`, con un código aleatorio imposible de adivinar y sin vencimiento. La invitación pendiente sobrevive a la ida a Google y a una entrada fallida o cancelada. Se descarta al resolverse o al cancelar la pregunta: recargar no vuelve a preguntar.
- La base garantiza las reglas; la pantalla sola no alcanza:
  - Una persona está en un solo grupo (S5), y el nombre cumple S8 también en la base.
  - Con Row Level Security, cada persona lee solo su grupo y sus miembros (S6). Las tablas no se escriben directo: crear, unirse o cambiar, generar link, sacar y salir son funciones de la base que comprueban quién llama.
  - El nombre de un grupo ajeno se obtiene solo con su código vigente y con sesión, para la pregunta de S18.
  - Solo quien tiene el permiso puede sacar, y sacar cambia el link en la misma operación (S23, S26).
  - Salir y cambiar de grupo son atómicos y reciben si la persona vio el aviso de borrado. La función bloquea el grupo, cuenta los miembros en ese momento y aplica la tabla de `core` (S20, S31). Dos personas que salen a la vez, o una que sale mientras otra se suma, no dejan un grupo vacío ni borran uno con miembros.
  - Al irse quien tiene el permiso, pasa a quien lleva más tiempo en la misma operación (S28).
  - Borrar el grupo borra todo lo suyo. Las tablas de las features siguientes cuelgan del grupo con borrado en cascada.
- Pruebas pgTAP en `supabase/tests/` (`npm run test:db`) para cada garantía: que alguien de otro grupo, alguien sin grupo y alguien sin sesión no lean ni cambien nada; quién puede sacar; link reemplazado y de grupo borrado; un solo grupo por persona; última persona con y sin aviso, al salir y al cambiar; a quién pasa el permiso.
- Sincronización (S33, S34): miembros, link y permiso se actualizan sin recargar. A quien sacan, el aviso tiene que llegarle aunque ya no tenga permiso de leer el grupo, y solo a quien sacan. Al recuperar la conexión o volver a la app se lee todo de nuevo.
- «Cerrar sesión» cierra solo la sesión de ese dispositivo (S3).
- Si una acción falla, la pantalla muestra el aviso de `core` y queda como estaba (S4). No se muestra un cambio antes de que la base lo confirme.
- Modo qa: la pantalla de entrada ofrece además mail y contraseña para usuarios de prueba. Una contraseña incorrecta sigue el mismo camino que una entrada fallida con Google: aviso y la invitación se conserva. Los usuarios son Ana (con foto, servida por la app), Beto, Caro y Dani (sin foto), con su nombre en los mismos datos de perfil que completa Google. El formulario no existe en el build de producción.
- `.env.example` lista las variables de Supabase. `.env.*` está ignorado por git: el modo qa tiene que andar con el Supabase local sin un archivo sin commitear.
- El documento de diseño (`docs/superpowers/specs/`) dice que un grupo sin miembros queda guardado y que no hay permisos distintos. Ya no vale: manda `docs/spec.md`.

## Log

- L1 (2026-12-16): «quiero q se puedan crear "grupos", entonces todos podrian loguearse con sus gmail pero solo verian o podrian modificar lo de su grupo»
- L2 (2026-12-17, usuario): «sí, apruebo los escenarios, arrancá con core» (aprueba los 32 escenarios y el procedimiento de QA).
- L3 (2026-12-17, orquestador): retrabajo de `ui` por un error de S33: los cambios entre el `SUBSCRIBED` del canal y el «Subscribed to PostgreSQL» de la base se perdían. Se autoriza a `ui` a actualizar `tests/hardening/grupos.test.ts`, que fija las llamadas del canal.
- L4 (2026-12-17, orquestador): segundo retrabajo de `ui`, por un error que encontró `hardener`: una lectura en curso cuando la sesión se cierra o cambia de persona dejaba en pantalla el grupo de la sesión anterior. Se autoriza a `ui` a agregar `tests/hardening/estado.test.ts`, que lo reproduce.
- L5 (2026-12-17, orquestador): causa de la falla intermitente del flujo 2, paso 6 (1 en 57 vueltas). Realtime local estaba dormido y arrancó durante esa corrida (registro del servicio, 18:47:16). Forzando el arranque en frío, con la espera de 10 s falla 2 de 2 y con 60 s pasa 3 de 3: Ana ve a Beto sin recargar a los 40 s, así que el cambio no se pierde. Se autoriza a `qa` a esperar hasta 75 s solo en ese paso. Pendiente: medir el arranque en frío en el proyecto de Supabase real.
