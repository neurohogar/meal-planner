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
- D23 (2026-12-25, orquestador): precisa D8. Lo escrito se conserva solo en el buscador de la pestaña Recetas. El buscador del día sigue como hoy: se cierra y se vacía al salir de él, también al abrir una receta. Porque §8 ya lo define así y nadie pidió cambiarlo.

## Artifacts

### Traceability (@s ↔ test)

## core
Allowed edits:

## acceptance
Allowed edits:

## ui
Allowed edits:

## Log

- L1 (2026-12-25): hace todo
- L2 (2026-12-25): respuesta del usuario a la pregunta del analyst: D21.
