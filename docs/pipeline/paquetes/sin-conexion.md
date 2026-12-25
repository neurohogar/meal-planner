# sin-conexion

## Specs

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

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## ui
Allowed edits:

## Log

- L1 (2026-12-25): «dale, sigamos con la 5», respondiendo a «Queda la feature 5: sin conexión e instalación. ¿Seguimos con esa, o primero cargamos las porciones de las recetas?».
