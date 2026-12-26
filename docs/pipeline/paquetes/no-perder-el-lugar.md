# no-perder-el-lugar

## Specs

- **S1** (§7): ««Guardar» guarda y vuelve a la receta. «Cancelar» vuelve sin guardar y, si se cambió algo, pide confirmación: «¿Descartar los cambios?». Esa pregunta y los errores al guardar se ven sin desplazarse, y al tocar «Guardar» con errores se va al primero (sección «Lugar en la pantalla, foco y atrás»).»
- **S2** (§7): «Al volver de una receta, la lista se ve donde estaba (sección «Lugar en la pantalla, foco y atrás»).»
- **S3** (§7): «se vuelve a la lista con el aviso «Esta receta se borró.», que se ve sin desplazarse, y lo que se estaba editando no se guarda.»
- **S4** (§8): «Al abrir la app se ve el mes actual; mientras la app sigue abierta, al volver a la pestaña se ve el mes que se estaba mirando, a la altura en que se lo dejó (sección «Lugar en la pantalla, foco y atrás»).»
- **S5** (§8): «En el mes actual la lista arranca mostrando hoy, al abrir la app y al cambiar de mes con ◀ y ▶; los días anteriores quedan arriba.»
- **S6** (§8): «Los resultados tienen un alto máximo, de unos seis a la vez, y el resto se ve deslizando dentro de la lista; lo demás del día queda debajo, en su lugar, así la cena no queda lejos del buscador del almuerzo aunque haya muchas recetas. El número exacto lo puede ajustar el diseño.»
- **S7** (§8): ««Escape» cierra el buscador y el foco queda en el campo «Buscar o crear receta».»
- **S8** (§8): ««Cancelar» vuelve al detalle del día sin crear ni agregar nada. Al volver, el detalle se ve donde estaba.»
- **S9** (§9): «al volver a la pestaña se ve el rango que se había elegido, a la altura en que se la dejó; la primera vez que se abre se ve desde arriba, con el rango (sección «Lugar en la pantalla, foco y atrás»).»
- **S10** (§9): «Al tildar o destildar, la pantalla se queda donde estaba y el foco sigue en ese ítem (sección «Lugar en la pantalla, foco y atrás»).»
- **S11** (Aspecto y navegación): «Una pantalla que se abre (un día, una receta, un formulario) se ve desde arriba.»
- **S12** (Aspecto y navegación): «Al volver a una pantalla, con «Volver», «Cancelar», «Guardar», al borrar o con el atrás, se la ve donde estaba. Vale para la lista de Recetas al volver de una receta, que conserva lo escrito en su buscador, el detalle del día al volver de una receta o del formulario de «Crear «texto»», la receta al volver del formulario, y el mes al volver de un día, en pantalla angosta y en pantalla ancha.»
- **S13** (Aspecto y navegación): «Cada pestaña recuerda a qué altura quedó mientras la app sigue abierta: al volver a una pestaña se ve donde se la dejó. La primera vez que se abre Compras o Recetas se ve desde arriba, con el rango o el buscador. El Calendario arranca como dice la sección 8 (el mes actual y, en pantalla angosta, mostrando hoy) al abrir la app y al cambiar de mes con ◀ y ▶.»
- **S14** (Aspecto y navegación): «Mover el foco nunca desplaza la pantalla por sí solo, salvo para ir al primer error al tocar «Guardar». Ejemplo: al tildar un ítem en Compras, el ítem pasa a la parte de los tildados y la pantalla se queda donde estaba, aunque el foco siga en ese ítem.»
- **S15** (Aspecto y navegación): «Las preguntas y avisos que salen por algo que tocó la persona en las pantallas de receta y del grupo se ven sin desplazarse, en el lugar que ya dice este spec: «¿Descartar los cambios?», «¿Borrar «X»?», las preguntas de salir, sacar y cambiar de grupo, y «Algo falló y no se cambió nada. Probá de nuevo.». Lo mismo vale para «Esta receta se borró.» al volver: se ve sin desplazarse y la pantalla igual queda donde estaba.»
- **S16** (Aspecto y navegación): «Al tocar «Guardar» con errores, la pantalla va al primer error del formulario, el de más arriba, y el foco queda en su campo. Los demás errores siguen junto a sus campos.»
- **S17** (Aspecto y navegación): «Al abrir un día, una receta o un formulario, el foco va al título de esa pantalla (la fecha, el nombre de la receta, el primer campo del formulario, como en «Crear un grupo»). Al volver, el foco vuelve a lo que se tocó para abrirla (el día en el mes, la receta en la lista o en el día). Si eso ya no está (la receta se borró), va al título de la pantalla a la que se volvió.»
- **S18** (Aspecto y navegación): «Al tildar o destildar en Compras, el foco sigue en el mismo ítem aunque pase a la otra parte de la lista.»
- **S19** (Aspecto y navegación): «El atrás del navegador, y el gesto o el botón de atrás del teléfono, vuelve a la pantalla anterior dentro de la app en vez de salir de ella.»
- **S20** (Aspecto y navegación): «| Un día | El mes |
| Una receta | La lista de Recetas, o el día desde donde se abrió |
| El formulario de receta | Lo mismo que «Cancelar»: la receta, la lista o el día |
| «Crear un grupo» | La pantalla sin grupo |
| La pantalla del grupo | La pestaña que se veía antes, o el Calendario si no había ninguna (al terminar de crear un grupo o de unirse) |
| Recetas o Compras, sin nada abierto | El Calendario |
| El Calendario, sin nada abierto | Sale de la app |»
- **S21** (Aspecto y navegación): «Cambiar de mes con ◀ y ▶, elegir un rango en Compras y escribir en un buscador no cuentan como pantallas. Las pestañas que se tocaron no se van guardando: el atrás desde Recetas o Compras va directo al Calendario.»
- **S22** (Aspecto y navegación): «En el formulario con cambios, el atrás hace lo mismo que «Cancelar»: pide «¿Descartar los cambios?», y si se contesta «Cancelar» se sigue en el formulario con lo escrito; sin cambios, sale sin preguntar.»
- **S23** (Aspecto y navegación): «Con una pregunta abierta («¿Descartar los cambios?», «¿Borrar «X»?», salir, sacar, cambiar de grupo), el atrás la contesta «Cancelar»: se cierra y no cambia nada. Con el buscador del día abierto, el atrás lo cierra igual que «Escape» y se queda en el día. El atrás nunca confirma nada.»
- **S24** (Aspecto y navegación): «Mientras algo se está guardando o borrando, el atrás no hace nada, como los botones bloqueados (sección 10).»
- **S25** (Aspecto y navegación): «En la primera pantalla el atrás hace lo de siempre en el navegador (sale de la app, o vuelve a la página de donde se vino); la app no agrega ninguna pregunta ni aviso. Son primera pantalla la de entrada, la sin grupo y la que se ve al abrir la app. Lo que había antes de abrir la app es del navegador y la app no lo cambia, pero el atrás nunca vuelve a la pantalla de entrada después de entrar.»
- **S26** (Aspecto y navegación): «Recargar es abrir la app: se ve el Calendario en el mes actual (secciones 7 y 8) y el atrás arranca de cero desde ahí. El atrás nunca vuelve a abrir un link de invitación ni su pregunta de cambio de grupo, y después de cerrar sesión, salir del grupo, pasar a otro grupo o ser sacado no vuelve a pantallas del grupo anterior. Las pantallas no tienen dirección propia para compartir o guardar.»

## Decisions

Pedido del usuario: «hace todo», sobre los puntos de la revisión de pantallas del 2026-12-25. El punto 1 (casillas de Compras) ya está hecho en 18a6891.

- D1 (2026-12-25, usuario, «hace todo», punto 2): al cambiar de pestaña, la pantalla nueva no queda a la altura en la que estaba la anterior. Hoy, del Calendario (que arranca corrido hasta hoy) a Compras o a Recetas, se ven los ítems del medio y no el rango ni el buscador.
- D2 (2026-12-25, usuario, «hace todo», punto 3): el «atrás» del navegador (y el gesto o botón de atrás del teléfono) vuelve a la pantalla anterior dentro de la app en vez de salir de ella. Ejemplo dado: desde un día, vuelve al mes.
- D3 (2026-12-25, usuario, «hace todo», punto 4): en el formulario de receta, la pregunta «¿Descartar los cambios?» y los errores al guardar quedan a la vista. Hoy aparecen arriba de todo, fuera de la pantalla, y los campos apagados hacen parecer que la app se trabó.
- D4 (2026-12-25, usuario, «hace todo», punto 5): al volver de una receta, la lista de Recetas queda donde estaba.
- D5 (2026-12-25, usuario, «hace todo», punto 6): los resultados del buscador del día tienen un alto máximo y se deslizan adentro, para que la cena no quede muy abajo cuando hay muchas recetas (44 en la prueba).
- D6 (2026-12-25, usuario, «hace todo», punto 7): con teclado o lector de pantalla no se pierde el lugar al abrir un día o una receta, al volver, ni al tildar en Compras; Escape cierra el buscador del día.
- D7 (2026-12-25, analyst): D1. Cada pestaña recuerda a qué altura quedó mientras la app sigue abierta: al volver a una pestaña se ve donde se la dejó, y la primera vez que se abre Compras o Recetas se ve desde arriba (el rango, el buscador). El Calendario sigue arrancando como dice §8 (en el mes actual y en pantalla angosta, mostrando hoy) al abrir la app y al cambiar de mes con ◀ y ▶. Porque §8 y §9 ya recuerdan el mes y el rango al volver a la pestaña, y D4 pide lo mismo para la lista de Recetas.
- D8 (2026-12-25, analyst): D4 se generaliza: al volver a una pantalla (con «Volver», «Cancelar», «Guardar», al borrar o con el atrás de D2) se la ve donde estaba, con lo mismo escrito en el buscador. Vale para la lista de Recetas al volver de una receta, el detalle del día al volver de una receta o del formulario de «Crear «texto»», la receta al volver del formulario y el mes al volver de un día, en pantalla angosta y en la ancha. Una pantalla que se abre (un día, una receta, un formulario) se ve desde arriba. Porque es la regla que §8 ya tiene para el mes y la que pide D4; tener una regla distinta por pantalla sería arbitrario.
- D9 (2026-12-25, analyst): si al volver aparece un aviso («Esta receta se borró.»), se ve sin tener que desplazarse, y la pantalla igual queda donde estaba. Porque es el mismo problema que D3: un aviso fuera de la pantalla no se ve.
- D10 (2026-12-25, analyst): D3 se aplica a todas las preguntas y avisos que salen por algo que tocó la persona en las pantallas de receta y del grupo: «¿Descartar los cambios?», «¿Borrar «X»?», las preguntas de salir, sacar y cambiar de grupo, y «Algo falló y no se cambió nada. Probá de nuevo.». Se ven sin desplazarse, en el lugar que ya dice el spec. Porque es el mismo problema que D3 y la misma solución.
- D11 (2026-12-25, analyst): D3. Al tocar «Guardar» con errores, la pantalla va al primer error del formulario, el de más arriba, y el foco queda en su campo. Los demás errores siguen junto a sus campos como hoy. Porque es lo convencional y el primer error puede estar lejos de «Guardar».
- D12 (2026-12-25, analyst): D2. Lo que cuenta como pantalla anterior es lo mismo que hoy deshacen «Volver» y «Cancelar»: del día se vuelve al mes; de la receta, a la lista de Recetas o al día desde donde se abrió; del formulario, como «Cancelar» (a la receta, a la lista o al día); de «Crear un grupo», a la pantalla sin grupo; de la pantalla del grupo, a la pestaña que se veía antes, o al Calendario si no había ninguna (al terminar de crear un grupo o de unirse). Cambiar de mes con ◀ y ▶, elegir un rango en Compras y escribir en un buscador no cuentan. Si cambiar de pestaña cuenta queda para el usuario. Porque son las vueltas que la app ya tiene, y el pedido es que el atrás haga eso.
- D13 (2026-12-25, analyst): D2. El atrás en el formulario con cambios hace lo mismo que «Cancelar»: pide «¿Descartar los cambios?», y si se contesta «Cancelar» se sigue en el formulario con lo escrito; sin cambios, sale sin preguntar. Porque §7 no deja perder cambios sin confirmar y no hay razón para que el atrás lo saltee.
- D14 (2026-12-25, analyst): D2. Con una pregunta abierta («¿Descartar los cambios?», «¿Borrar «X»?», salir, sacar, cambiar de grupo), el atrás la contesta «Cancelar»: se cierra y no cambia nada. Con el buscador del día abierto, el atrás lo cierra igual que Escape (D18) y se queda en el día. Porque es lo convencional en el teléfono y lo más seguro: el atrás nunca confirma nada.
- D15 (2026-12-25, analyst): D2. Mientras algo se está guardando o borrando, el atrás no hace nada, como los botones, que están bloqueados (§10). Porque irse a mitad de un guardado dejaría a la persona sin saber si se guardó.
- D16 (2026-12-25, analyst): D2. En la primera pantalla el atrás hace lo de siempre en el navegador (sale de la app, o vuelve a la página de donde se vino); la app no agrega ninguna pregunta ni aviso. Son primera pantalla: la de entrada, la sin grupo y la que se ve al abrir la app. Lo que había antes de abrir la app (otra página, la de Google al entrar) es del navegador y la app no lo cambia, pero el atrás nunca vuelve a la pantalla de entrada después de entrar. Porque nadie pidió un aviso al salir y la app no puede manejar páginas que no son suyas.
- D17 (2026-12-25, analyst): D2. Recargar es abrir la app: se ve el Calendario en el mes actual (§7, §8) y el atrás arranca de cero desde ahí. El atrás nunca vuelve a abrir un link de invitación ni su pregunta de cambio de grupo, y después de cerrar sesión, salir del grupo, pasar a otro grupo o ser sacado no vuelve a pantallas del grupo anterior. Las pantallas no tienen dirección propia para compartir o guardar. Porque §7 y §8 dicen qué se ve al abrir la app, un link ya usado no debe repetirse y lo del grupo anterior ya no es de la persona; direcciones por pantalla nadie las pidió.
- D18 (2026-12-25, analyst): D6. Escape cierra el buscador del día igual que se cierra hoy, y el foco queda en ese campo «Buscar o crear receta». Porque es lo convencional en un buscador con lista de resultados.
- D19 (2026-12-25, analyst): D6. Al abrir un día, una receta o un formulario, el foco va al título de esa pantalla (la fecha, el nombre de la receta, el primer campo del formulario como hoy en «Crear un grupo»); al volver, el foco vuelve a lo que se tocó para abrirla (el día en el mes, la receta en la lista o en el día). Si eso ya no está (la receta se borró), va al título de la pantalla a la que se volvió. Al tildar o destildar en Compras, el foco sigue en el mismo ítem aunque pase a la otra parte de la lista. Porque así el teclado y el lector de pantalla confirman qué pasó sin textos nuevos, y es lo convencional.
- D20 (2026-12-25, analyst): D5. Los resultados del buscador del día muestran como mucho unos seis a la vez y el resto se ve deslizando dentro de la lista; lo demás del día queda debajo, en su lugar. Porque con eso, en un teléfono, la cena queda a menos de media pantalla del buscador del almuerzo; el número exacto puede ajustarlo el diseño.
- D21 (2026-12-25, usuario): «Ir al Calendario (Recomendada)». Sin nada abierto, el atrás desde Recetas o Compras lleva al Calendario; desde el Calendario sale de la app. Las pestañas que se tocaron no se van guardando.
- D22 (2026-12-25, orquestador): mover el foco nunca desplaza la pantalla por sí solo, salvo para llevar al primer error (D11). Al tildar en Compras, el ítem se va a la parte de los tildados y la pantalla se queda donde estaba, aunque el foco siga en ese ítem. Porque en el súper se tildan varios seguidos y saltar al final de la lista haría perder el lugar, que es lo que se está arreglando.
- D23 (2026-12-25, orquestador): precisa D8. Lo escrito se conserva solo en el buscador de la pestaña Recetas. El buscador del día sigue como hoy: se cierra y se vacía al salir de él, también al abrir una receta. Porque así funciona hoy y nadie pidió cambiarlo.

## Artifacts

- Gherkin: `features/atras.feature` (S4, S5, S9, S13, S19, S20, S21, S23, S25, S26: a qué pantalla lleva el atrás y cuándo sale de la app; las pestañas siguen recordando su mes y su rango), `features/atras-nunca-confirma.feature` (S6, S8, S22, S23, S24: formulario con y sin cambios, preguntas abiertas, buscador del día, mientras se guarda o se borra; S6 solo en QA), `features/foco.feature` (S1, S7, S10, S11, S14, S15, S16, S17, S18: dónde queda el foco al abrir, al volver, con el primer error, con «Escape» y al tildar), `features/lo-escrito-al-volver.feature` (S2, S3, S12 y D23: el buscador de Recetas conserva lo escrito al volver de una receta; el del día se cierra). Los cuatro son nuevos.
- QA: `qa/no-perder-el-lugar.md` (8 flujos con 44 recetas y listas largas, en 390 × 844 y 1280 × 800, y un aparte a mano en teléfonos). Los demás `qa/*.md` no cambian.
- No cambian y siguen valiendo: `mes 3` y `mes 6` (S4, S5, S13: el mes que se miraba al volver a la pestaña; en el mes actual la lista arranca en hoy), `rango 6` y `rango 7` (S9: el rango al volver a la pestaña), `crear-desde-el-buscador 6` y `7` (S8: «Cancelar» vuelve al día sin crear nada), `editar-receta 6` y `7` (S1: «Cancelar» y «¿Descartar los cambios?»), `recetas-del-grupo 7`, `calendario-del-grupo 10` y `11` (S3: «Esta receta se borró.» al volver), `dia 2` y `dia 3` («Volver» del día y de la receta).

Notaciones de los features nuevos (están en sus descripciones):
- «P usa el atrás» es el atrás del navegador o el gesto o botón de atrás del teléfono; «P vuelve atrás» (paso existente) es tocar «Volver». «P sale de la app» es que el atrás queda en manos del navegador: la app no muestra otra pantalla suya ni pregunta nada. «P aprieta Escape» es la tecla Escape.
- «P tiene abierta X» es haber abierto la app y llegado a X tocando, sin el atrás. Valores nuevos: `la pantalla sin grupo`, `la pantalla «Crear un grupo»`, `la receta "R" desde el día F`, `el formulario de receta nueva`, `el formulario de «Crear «T»» en el día F` (desde el buscador del almuerzo), `la pantalla del grupo desde la pestaña Recetas | Compras`, `la pregunta de borrar "R"` (desde la lista) y `… desde el día F`, `la pregunta de salir del grupo`, `la pregunta de sacar a P`.
- «P tiene el foco en X»: `el título "T"` (la fecha del día o el nombre de la receta), `el título de la pestaña Recetas`, `el campo C` (del formulario; cantidad es la de la última fila), `el día F` (en el mes), `la receta "R"` (en la lista o en el detalle, según la pantalla), `el botón "Editar" | "+"`, `el buscador del almuerzo | de la cena` (su campo «Buscar o crear receta») y `el ítem "X"` (su tilde, tildado o no).
- «P ve <pantalla>» usa las frases de los pasos existentes: `el mes "M"`, `el detalle del día "T"`, `la receta "R"`, `la pestaña Recetas`, `la pestaña Compras en "Esta semana"`, `la pantalla del grupo "G"`, `la pantalla sin grupo`, `la pantalla de entrada`, `la pestaña Calendario en el mes actual`, y también `"T" en el campo C`.
- «P <acción>» en una tabla es el texto de otro paso: `vuelve atrás`, `usa el atrás`, `toca "Cancelar"`, `toca "Guardar"`, `toca "Cerrar sesión"`, `cancela`, `abre el link de "G"`, `crea un grupo con el nombre "G"`, además de `sale del grupo` y `se pasa a "G"`.

Decisiones de este rol, derivadas de las reglas:
- Cuando lo que se tocó para abrir ya no está, el foco va al título de la pantalla a la que se volvió (S17): pasa con la receta borrada y también con «Crear «texto»», que desaparece al cerrarse el buscador del día al volver del formulario (D23). En los dos casos el foco va a la fecha del día (`foco 2`, `foco 3`, `foco 4`).
- La lista de Recetas no tiene título visible hoy. S17 pide el foco en «el título de la pantalla» cuando la receta se borró: `foco 3` y `foco 4` lo llaman «el título de la pestaña Recetas». Ver la sección ui.
- Los resultados del buscador del día: «unos seis» es entre 4 y 8 a la vista (QA flujo 3, paso 3). D20 se mide así: con los resultados abiertos, el campo de la cena queda a menos de media pantalla (422 px en 390 × 844) del campo del almuerzo (paso 4).

Solo en QA, porque se ven solo en el navegador (alturas, desplazamiento, foco real, alto de la lista, historial del navegador):
- S2, S12: la lista de Recetas, el detalle del día, la receta y el mes (lista y grilla) se ven donde estaban al volver (flujos 1 y 3); una pantalla que se abre se ve desde arriba (S11, flujos 1, 3 y 4).
- S4, S9, S13: cada pestaña recuerda su altura; Compras y Recetas se ven desde arriba la primera vez; el Calendario arranca en hoy al abrir la app y al volver al mes actual con ◀ y ▶ (flujo 2).
- S1, S15, S16: «¿Descartar los cambios?», «¿Borrar «X»?», «Algo falló y no se cambió nada. Probá de nuevo.» y «Esta receta se borró.» se ven sin desplazarse; «Guardar» con errores lleva la pantalla al primer error (flujos 4 y 5). Las preguntas de salir, sacar y cambiar de grupo se abren en la pantalla del grupo, que es corta: el flujo 7 las abre y las cierra con el atrás.
- S6: el alto máximo de los resultados del buscador del día (flujo 3).
- S10, S14, S18: tildar no mueve la pantalla y el foco sigue en el ítem (flujo 6); «Escape» y el atrás en el buscador no mueven la pantalla (flujo 3).
- S19, S25, S26: el atrás del navegador de verdad, salir de la app, la pantalla de entrada después de entrar y los links de invitación ya usados (flujos 7 y 8); el gesto del teléfono (Aparte).

### Traceability (@s ↔ test)

- S1: foco «foco 5»; atras-nunca-confirma «atras-nunca-confirma 1»; editar-receta «editar-receta 6, editar-receta 7»; QA no-perder-el-lugar flujo 4
- S2: lo-escrito-al-volver «lo-escrito-al-volver 1, lo-escrito-al-volver 2, lo-escrito-al-volver 3»; foco «foco 2»; QA no-perder-el-lugar flujo 1
- S3: lo-escrito-al-volver «lo-escrito-al-volver 4»; foco «foco 3»; recetas-del-grupo «recetas-del-grupo 7»; calendario-del-grupo «calendario-del-grupo 10, calendario-del-grupo 11»; QA no-perder-el-lugar flujo 5
- S4: atras «atras 4»; mes «mes 3»; QA no-perder-el-lugar flujo 2
- S5: atras «atras 11»; mes «mes 6»; QA no-perder-el-lugar flujo 2
- S6: atras-nunca-confirma (ningún escenario: el alto de la lista solo se ve en el navegador); QA no-perder-el-lugar flujo 3
- S7: foco «foco 6»; QA no-perder-el-lugar flujo 3
- S8: atras-nunca-confirma «atras-nunca-confirma 2»; foco «foco 2»; crear-desde-el-buscador «crear-desde-el-buscador 6, crear-desde-el-buscador 7»; QA no-perder-el-lugar flujo 3
- S9: atras «atras 4»; rango «rango 6, rango 7»; QA no-perder-el-lugar flujo 2
- S10: foco «foco 7»; QA no-perder-el-lugar flujo 6
- S11: foco «foco 1»; QA no-perder-el-lugar flujos 1, 3 y 4
- S12: lo-escrito-al-volver «lo-escrito-al-volver 1, lo-escrito-al-volver 2, lo-escrito-al-volver 3, lo-escrito-al-volver 4, lo-escrito-al-volver 5»; atras «atras 1, atras 2»; foco «foco 2»; QA no-perder-el-lugar flujos 1 y 3
- S13: atras «atras 4, atras 11»; mes «mes 3, mes 6»; QA no-perder-el-lugar flujo 2
- S14: foco «foco 5» (la excepción: el foco en el primer error); QA no-perder-el-lugar flujos 3, 4 y 6
- S15: foco «foco 3»; lo-escrito-al-volver «lo-escrito-al-volver 4»; QA no-perder-el-lugar flujos 4 y 5
- S16: foco «foco 5»; QA no-perder-el-lugar flujo 4
- S17: foco «foco 1, foco 2, foco 3, foco 4»; QA no-perder-el-lugar flujos 1, 3, 4 y 5
- S18: foco «foco 7»; QA no-perder-el-lugar flujo 6
- S19: atras «atras 1, atras 2»; QA no-perder-el-lugar flujo 7 y Aparte: el atrás en un teléfono
- S20: atras «atras 1, atras 2, atras 3»; atras-nunca-confirma «atras-nunca-confirma 2»; QA no-perder-el-lugar flujo 7
- S21: atras «atras 4»; QA no-perder-el-lugar flujo 7
- S22: atras-nunca-confirma «atras-nunca-confirma 1, atras-nunca-confirma 2»; QA no-perder-el-lugar flujo 4
- S23: atras-nunca-confirma «atras-nunca-confirma 1, atras-nunca-confirma 3, atras-nunca-confirma 4»; atras «atras 8»; QA no-perder-el-lugar flujos 3, 4, 7 y 8
- S24: atras-nunca-confirma «atras-nunca-confirma 5, atras-nunca-confirma 6»; QA no-perder-el-lugar flujo 4
- S25: atras «atras 5, atras 6, atras 7»; QA no-perder-el-lugar flujo 8
- S26: atras «atras 3, atras 7, atras 8, atras 9, atras 10, atras 11»; QA no-perder-el-lugar flujo 8

## core
**Allowed edits**: `src/core/`

Decisiones puras, sincrónicas, sin Supabase, navegador ni Svelte; las usan por igual `acceptance` y `ui`. Lo que se ve y lo que se tocó lo reciben de afuera. Hoy existen y se reusan: `pantallaDe` y `pantallaAlAbrir` (`src/core/pantalla.ts`), `preguntaAlCancelar` (`src/core/formulario.ts`: si el formulario tiene cambios), `CampoDeReceta`, `CampoDeFila` y `ErroresDeReceta` (`src/core/receta.ts`), `abrirLink` y `confirmarCambio` (`src/core/decisiones.ts`).

**Rules**:
- Qué hace el atrás (S19 a S24), según lo que se ve, en este orden: mientras algo se guarda o se borra, nada; con una pregunta abierta («¿Descartar los cambios?», «¿Borrar «X»?», salir, sacar, cambio de grupo), cerrarla como «Cancelar»; con el buscador del día abierto, cerrarlo como «Escape»; en el formulario con cambios, pedir «¿Descartar los cambios?»; si no, ir a la pantalla anterior. El atrás nunca confirma nada.
- La pantalla anterior (S20, S21): del día, el mes que se miraba; de la receta, la lista de Recetas o el día desde donde se abrió; del formulario, lo mismo que «Cancelar» (la receta si se editaba, la lista si era «+», el día si era «Crear «texto»»); de «Crear un grupo», la sin grupo; de la pantalla del grupo, la pestaña que se veía antes, o el Calendario si no había ninguna (al terminar de crear un grupo, de unirse o de pasarse); de Recetas o Compras sin nada abierto, el Calendario en el mes que se miraba. ◀ y ▶, el rango y lo escrito en un buscador no cuentan, y las pestañas no se apilan.
- Salir de la app (S25, S26): el atrás queda para el navegador en el Calendario sin nada abierto y en las primeras pantallas: la de entrada, la sin grupo y la que se ve al abrir la app. Recargar, abrir un link (sirva o no), entrar, cerrar sesión, salir del grupo, pasarse a otro o ser sacado arrancan el atrás de cero: nunca se vuelve a la pantalla de entrada después de entrar, a un link ni a su pregunta, ni a pantallas del grupo anterior.
- Foco al abrir (S17, S11): el título de la pantalla que se abre: la fecha del día, el nombre de la receta, el campo nombre en cualquier formulario de receta.
- Foco al volver (S17): lo que se tocó para abrir la pantalla: el día en el mes, la receta en la lista o en el día, «Editar» al volver del formulario de edición, «+» al volver del de receta nueva. Si ya no está (la receta se borró, o «Crear «texto»» porque el buscador del día se cerró), el título de la pantalla a la que se volvió: la fecha del día, o el de la lista de Recetas.
- Foco en el buscador del día (S7, S23): al cerrarlo con «Escape» o con el atrás, el campo «Buscar o crear receta» de esa comida.
- Foco al tildar (S18): el mismo ítem (nombre y unidad, como el tilde) aunque pase a la otra parte de la lista.
- Primer error (S16): el campo con error de más arriba, en el orden del formulario: nombre, cada fila de ingrediente en su orden (nombre, cantidad, unidad), porciones, carbohidratos por porción, nota.
- Lo escrito al volver (S12, D23): el buscador de Recetas conserva lo escrito al volver de una receta (con «Volver», el atrás, después de «Guardar», al borrarla o si la borró otro miembro); el buscador del día se cierra y se vacía al salir de él, también al abrir una receta.

## acceptance
**Allowed edits**: `acceptance/steps/`, `acceptance/equivalence.ts`

**Features to connect**: `features/atras.feature`, `features/atras-nunca-confirma.feature`, `features/foco.feature`, `features/lo-escrito-al-volver.feature`

La aceptación es en proceso, sin navegador: la `Vista` de cada persona suma lo que hace falta para preguntarle a `core` qué hace el atrás y dónde va el foco (de dónde se abrió cada pantalla, qué se tocó para abrirla, la pestaña que se veía antes de la pantalla del grupo, si está en «Crear un grupo», si algo se está guardando o borrando, y desde dónde arranca el atrás). Toda decisión sale de `core`; los pasos no repiten reglas y son sincrónicos.

**New steps** (`P` es una persona, `F` una fecha «17 de diciembre de 2026», `R` una receta; cualquier valor puede venir de `Examples`):

Acciones.
- `P usa el atrás`: el atrás del navegador o del teléfono, según `core`. No es `P vuelve atrás`, que toca «Volver».
- `P aprieta Escape`: con el buscador del día abierto, lo cierra.
- `P tiene abierta …` (paso existente, `tenerAbierta`) con los valores nuevos de «Notaciones» en Artifacts. `la pregunta de pasar a "G"` no hace falta: el cambio de grupo se abre con `P abre el link de "G"`.
- `P <columna>` (el patrón existente `seVa` de `acciones.ts`, hoy solo con `sale del grupo` y `se pasa a "G"`) recibe valores que son el texto de otro paso y los resuelve con ese paso: `vuelve atrás`, `usa el atrás`, `toca "Cancelar"`, `toca "Guardar"`, `toca "Cerrar sesión"`, `cancela`, `abre el link de "Casa"`, `crea un grupo con el nombre "Club"`. Columnas: `<accion>`, `<respuesta>`, `<vuelve>`.
- `la conexión de P es lenta` (paso existente) también deja pendientes «Guardar» del formulario y la confirmación de «Borrar» hasta `a P le llegan los datos`; mientras tanto el atrás no hace nada y la persona sigue viendo el formulario o la receta.

Resultados.
- `P sale de la app`: el último atrás quedó para el navegador.
- `P tiene el foco en X`: lo que `core` dice que tiene el foco, con los valores de «Notaciones». Siempre viene entero de una columna (`<foco>`).
- `P ve <pantalla>`: con la columna entera, resuelve `P ve ` + el valor con el paso existente de ese texto (`ve el mes "…"`, `ve la receta "…"`, `ve la pestaña Recetas`, `ve la pantalla sin grupo`, `ve "T" en el campo C`, etc.). Columnas: `<llega>`, `<vuelta>`, `<despues>`, `<pantalla>`, `<vuelve>`.
- Se reusan `P ve la lista arrancando en "Jueves 17"`, `P ve la pestaña Compras en "<rango>"`, `P toca la pestaña Compras | Recetas`, `P elige el rango "…"`, `P busca "…"`, `P toca "◀" N veces`, `P vuelve atrás`, `P ve el mes | el detalle del día | la receta | la pestaña Recetas | la pantalla del grupo | la pestaña Calendario en el mes actual`, `P ve la pregunta "…"`, `P no ve ninguna pregunta ni aviso`, `P ve el buscador cerrado`, `P ve las recetas: …`, `P ve la lista: …`, `P ve un error en el campo …`, `P ve "T" en el campo C`, `P ve el mensaje "Esta receta se borró."`, `P ve estos miembros: …`, `P queda en "G"`, `las recetas de "G" son: …`, `la receta "R" sigue como estaba`, `en "G", el F tiene: …`, `P saca a P`, `P abre el grupo desde el encabezado`, `P toca "Entrar con Google" y elige su cuenta`, `P todavía no entró`, `P cierra la app y la vuelve a abrir`.

**Notes**:
- El runtime solo reemplaza una captura que sea entera un `<columna>`. Ninguno de los patrones de hoy captura `P ve <x>`, `P tiene el foco en <x>` ni `P usa el atrás`; `seVa` ya acepta `P <columna>` y tiene que seguir sin capturar `P ve <x>`.
- `P tiene abierta <pantalla>` arranca con `abrirLaApp`: para Dani, sin grupo, lleva a la pantalla sin grupo.
- `atras 3` usa `<persona> tiene abierta <antes>` y `<persona> <accion>` con Dani y con Ana.
- Al conectarlos, sacar de `docs/pipeline/pendientes.txt` `atras`, `atras-nunca-confirma`, `foco` y `lo-escrito-al-volver`.

## ui
**Allowed edits**: `src/ui/`, `src/App.svelte`, `src/app.css`, `src/adapters/navegador.ts`, `src/adapters/entrada.ts` y `src/adapters/invitacion.ts` (solo cómo quitan el link y la vuelta de Google del historial), un adaptador nuevo del historial en `src/adapters/` (por ejemplo `historial.ts`), `tests/hardening/` (solo para ajustar los tests que nombran lo que cambia)

**Visible behavior**: la sección «Lugar en la pantalla, foco y atrás» de Aspecto y navegación de `docs/spec.md`, lo que remite a ella en las secciones 7, 8 y 9 y en Pantallas, y los recorridos de `qa/no-perder-el-lugar.md`. Respeta el tema y la navegación de `AGENTS.md`. Qué hace el atrás, adónde va el foco y cuál es el primer error salen de `core`.

**Rules**:
- Una sola solución para todas las pantallas: `MesDelCalendario.svelte` ya guarda la altura al abrir un día y la repone al volver (`calendarioEstado.desplazamiento` en `src/ui/calendario.svelte.ts`, `abrirElDia(fecha, window.scrollY)`), pero solo en pantalla angosta. Conviene llevar esa idea a un lugar común que recuerde la altura de cada pantalla y de cada pestaña (mes en lista y en grilla, lista de Recetas, detalle del día, receta, Compras) y la reponga al volver, en lugar de repetirla en cada componente. La pista del calendario que llega tarde (`qa/primeros-pasos.md` flujo 3, pasos 8 y 9) tiene que seguir igual.
- Abrir una pantalla (S11): desde arriba. Primera vez de Compras o Recetas en la sesión: desde arriba. Calendario: como hoy, en hoy al abrir la app y al volver al mes actual con ◀ y ▶.
- Preguntas y avisos (S1, S3, S15): «¿Descartar los cambios?», «¿Borrar «X»?», las preguntas de salir, sacar y cambio de grupo, «Algo falló y no se cambió nada. Probá de nuevo.» y «Esta receta se borró.» se ven sin desplazarse aunque la pantalla esté abajo (hoy salen arriba del formulario, fuera de la vista), sin mover el lugar de la pantalla de atrás. Los componentes son `PreguntaDeRecetas.svelte`, `Confirmacion.svelte`, `Avisos.svelte`, `FormularioDeReceta.svelte`, `RecetaAbierta.svelte`, `ListaDeRecetas.svelte` y `DetalleDelDia.svelte`.
- Primer error (S16): al tocar «Guardar» con errores, llevar a la vista el campo que dice `core` y darle el foco; es el único movimiento de foco que desplaza la pantalla (S14). Los demás `focus()` no desplazan (por ejemplo, `preventScroll`).
- Foco (S17): el título que recibe el foco tiene que poder recibirlo sin ser un control (por ejemplo, `tabindex="-1"` en el `h2` de `DetalleDelDia.svelte` y `RecetaAbierta.svelte`). La lista de Recetas (`ListaDeRecetas.svelte`) no tiene título hoy: hace falta uno, por ejemplo un `h2` «Recetas» que se lea con el lector de pantalla y no cambie el aspecto.
- Buscador del día (S6, S7, S23, `ComidaDelDetalle.svelte`): los resultados con un alto máximo de unas seis recetas y desplazamiento propio; lo demás del día queda debajo. «Escape» lo cierra y deja el foco en el campo.
- Compras (S10, S14, S18, `PestanaCompras.svelte`): al tildar o destildar, el foco sigue en el tilde de ese ítem en su nuevo lugar, sin desplazar la pantalla.
- El atrás (S19 a S26): con el historial del navegador (`pushState` al abrir cada pantalla que cuenta y `popstate` para el atrás, preguntando a `core` qué hacer), sin direcciones propias por pantalla: la dirección queda la de la app. Las primeras pantallas no agregan entradas; recargar, entrar, abrir un link, cerrar sesión, salir, pasarse o ser sacado arrancan de cero; `entrada.ts` e `invitacion.ts` ya usan `history.replaceState` para sacar la vuelta de Google y el link de la dirección, y eso tiene que seguir así para que el atrás no los vuelva a abrir. Mientras algo se guarda o se borra, el atrás no cambia nada (la entrada del historial se repone).
- `tests/hardening/` comprueba el marcado en servidor y el estado de las pantallas (por ejemplo `calendario.test.ts` llama a `abrirElDia(fecha, 40)`, y `primeros-pasos-ui.test.ts` y `pantallas-sin-conexion.test.ts` montan `MesDelCalendario.svelte`): si cambia esa firma o ese marcado, se ajustan esos tests.

## qa
**Allowed edits**: `e2e/` (el script nuevo `e2e/no-perder-el-lugar.spec.ts`, sus ayudas en `e2e/ayuda.ts`, `e2e/recetas-ayuda.ts`, `e2e/calendario-ayuda.ts` y `e2e/compras-ayuda.ts`, y los specs que hoy dependan de que la lista de Recetas vuelva arriba o del atrás)

## Log

- L1 (2026-12-25): hace todo
- L2 (2026-12-25): respuesta del usuario a la pregunta del analyst: D21.
- L3 (2026-12-25): el usuario aprobó los escenarios y el procedimiento QA: «si».
