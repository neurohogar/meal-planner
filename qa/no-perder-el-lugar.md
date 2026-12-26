# QA: no perder el lugar

Todo se hace y se comprueba desde la pantalla, contra la app en modo qa. La app se sirve como en producción (`npm run build:qa` y `vite preview`), igual que en `qa/sin-conexion.md`.

Los problemas aparecían con muchas recetas y listas largas, así que casi todos los flujos usan «Casa con muchas recetas». Medidas de la revisión anterior, en 390 × 844, que estos flujos tienen que dar distinto: «¿Descartar los cambios?» quedaba 419 px por encima de la pantalla; la lista de Recetas volvía arriba de todo al volver de una receta; el atrás desde un día salía de la app; y con el buscador del almuerzo abierto y todas las recetas, el detalle del día medía 2703 px.

## Preparación

- Cada flujo empieza con la base limpia: ninguna persona tiene grupo ni sesión abierta, y ningún navegador tiene nada guardado de la app.
- Personas de prueba: **Ana**, **Beto**, **Caro**, **Dani** y **Eli**. Cada una usa su propio navegador, con su propia sesión.
- «Hoy es D» quiere decir: antes de abrir la app, el reloj simulado del navegador de esa persona se fija en el día D a las 12:00, hora local. El reloj simulado es la facilidad del navegador para fijar la fecha y la hora (en el script, el reloj de Playwright). En todos los navegadores hoy es el jueves 17 de diciembre de 2026, y «Esta semana» va del domingo 13 al sábado 19 de diciembre.
- Pantalla angosta es una ventana de 390 × 844, tamaño de celular: la barra de navegación queda fija abajo. Pantalla ancha es una ventana de 1280 × 800: las pestañas van en el encabezado fijo arriba y no hay barra abajo. Salvo que el paso diga otra cosa, la pantalla es angosta. Los flujos 1, 2, 3, 4 y 6 terminan repitiendo lo principal en pantalla ancha.
- «La página de antes»: cada navegador arranca en una página en blanco (`about:blank`) y desde ahí se escribe la dirección de la app. «Sale de la app» quiere decir que se ve otra vez la página de antes.
- «Atrás» quiere decir: el botón de atrás del navegador (en el script, `page.goBack()`). El gesto y el botón de atrás del teléfono usan el mismo historial del navegador; probarlos en un teléfono de verdad está en el Aparte.
- «Atrás hasta salir» quiere decir: toca atrás, una vez por vez, hasta que sale de la app, como mucho 6 veces, y anota cada pantalla que ve en el camino. Si después de 6 veces sigue en la app, el paso falla.
- «Entra» quiere decir: en la pantalla de entrada, completar el mail y la contraseña de prueba y confirmar. Ese formulario existe solo en modo qa.
- «Ana y Beto en «Casa»» quiere decir: Ana entra y crea «Casa», copia el link y Beto, después de entrar, lo abre. Los dos recargan y quedan en la pestaña Calendario, en «Diciembre 2026». «Copia el link» es tocar el botón de copiar en la pantalla del grupo; «abre el link» es escribirlo en la barra de direcciones de su navegador.
- «Casa con muchas recetas» quiere decir: Ana y Beto en «Casa»; Ana agrega 44 recetas, «Receta 01» a «Receta 44», cada una desde «Recetas» con «+», su nombre y «Guardar». «Receta 01» tiene además 30 ingredientes, «Ingrediente 01» a «Ingrediente 30», cada uno con cantidad 1 y sin unidad. Ana agrega «Receta 01» al almuerzo y «Receta 02» a la cena del 17 de diciembre de 2026, y «Receta 03» al almuerzo de cada día del 1 al 31 de diciembre de 2026, menos el 17. Al terminar, recarga. Así, en Compras, «Esta semana» tiene más de 30 ítems.
- «Agrega la receta X» quiere decir: toca «Recetas» en la barra de navegación, toca «+», escribe X en el nombre y toca «Guardar». «La agrega al almuerzo del D» es abrir el día D, tocar el buscador del almuerzo, escribir X y tocar el resultado X; lo mismo con la cena.
- «Abre el día D» quiere decir: toca «Calendario» en la barra de navegación; si se ve el detalle de un día, toca «Volver» hasta ver el mes; toca ◀ o ▶ hasta que el título sea el mes de D, y toca el día D.
- «Anota el lugar» quiere decir: anota cuánto está desplazada la pantalla (en el script, `window.scrollY`, o el `scrollTop` de lo que se desplaza) y cuál es el primer elemento de la lista que se ve entero debajo de la parte fija de arriba. «Ve donde estaba» quiere decir: la pantalla está desplazada lo mismo que lo anotado, con 2 px de diferencia como mucho, y el primer elemento que se ve entero es el mismo.
- «Se ve desde arriba» quiere decir: la pantalla no está desplazada (desplazamiento 0) y lo primero de esa pantalla (el título, el rango o el buscador) se ve entero.
- «Se ve sin desplazarse» quiere decir: sin tocar el desplazamiento, ese texto, con sus botones si los tiene, se ve entero dentro de la ventana, sin quedar tapado por el encabezado fijo ni por la barra de abajo (en el script, su rectángulo queda entre el borde de abajo del encabezado y el borde de arriba de la barra, o el de la ventana en pantalla ancha).
- «La pantalla no se movió» quiere decir: el desplazamiento es el mismo que justo antes de tocar, con 2 px de diferencia como mucho.
- «El foco está en X» quiere decir: X es el elemento que tiene el foco (en el script, `document.activeElement`), y al apretar Tab el foco pasa a lo que sigue después de X. «El título» de un día es su fecha («Jueves 17 de diciembre»), el de una receta es su nombre, y el de la lista de Recetas es el de esa pestaña. Un lector de pantalla lee X.
- «Recetas lentas», «conexión lenta» y «corte sin aviso» son como en `qa/primeros-pasos.md` y `qa/calendario.md`: «conexión lenta» es que cada pedido a Supabase tarda 5 segundos en salir; «corte sin aviso» es que el navegador bloquea los pedidos a Supabase sin pasar a modo sin conexión. «Termina» es quitarlo.

## Flujo 1: la lista de Recetas queda donde estaba

1. Casa con muchas recetas. Ana, en el Calendario, ve «Jueves 17» a la vista. Toca «Recetas»: se ve desde arriba, con el buscador entero, aunque el Calendario estaba desplazado hasta hoy.
2. Ana baja hasta que «Receta 30» se ve entera en la mitad de la pantalla y anota el lugar. Toca «Receta 30»: la receta se ve desde arriba y el foco está en el título «Receta 30».
3. Ana toca «Volver»: ve la lista donde estaba (no arriba de todo) y el foco está en «Receta 30» de la lista.
4. Ana toca «Receta 31» y toca atrás: ve la lista donde estaba y el foco está en «Receta 31».
5. Ana escribe «3» en el buscador: ve 15 recetas, «Receta 01» (por su «Ingrediente 03»), «Receta 03», «Receta 13», «Receta 23», «Receta 30» a «Receta 39» y «Receta 43». Baja hasta el final de la lista y anota el lugar. Toca «Receta 38» y toca «Volver»: el buscador sigue diciendo «3», ve las mismas recetas y la lista donde estaba.
6. Ana toca «Receta 35», toca «Editar», escribe «Al horno» en la nota y toca «Guardar»: ve la receta «Receta 35» con la nota y el foco está en «Editar». Toca «Volver»: el buscador sigue diciendo «3» y ve la lista donde estaba.
7. Ana toca «Receta 39» y toca «Borrar»: «¿Borrar «Receta 39»? También se quita de los días del calendario donde está. No se puede deshacer.» se ve sin desplazarse. Confirma: ve la lista con «3» en el buscador, sin «Receta 39», en el mismo lugar o, si la lista quedó más corta que ese lugar, lo más abajo que se puede. El foco está en el título de la lista de Recetas.
8. Ana borra lo escrito en el buscador. Agranda la ventana a pantalla ancha y repite los pasos 2 a 4 con «Receta 40» y «Receta 41»: lo mismo. Vuelve a pantalla angosta.

## Flujo 2: cada pestaña recuerda a qué altura quedó

1. Casa con muchas recetas. Ana, en el Calendario en «Diciembre 2026», ve «Jueves 17» a la vista, con los días anteriores arriba.
2. Ana toca «Compras» por primera vez: se ve desde arriba, con los rangos y «Del 13 al 19 de diciembre» enteros.
3. Ana baja hasta el final de la lista de Compras y anota el lugar. Toca «Recetas» por primera vez: se ve desde arriba, con el buscador. Baja hasta que «Receta 40» se ve entera y anota el lugar.
4. Ana toca «Calendario»: ve «Diciembre 2026» donde lo dejó, con «Jueves 17» a la vista. Baja hasta «Jueves 31» y anota el lugar.
5. Ana toca «Compras»: ve la lista donde la dejó, en «Esta semana». Toca «Recetas»: ve la lista donde la dejó. Toca «Calendario»: ve el mes donde lo dejó, con «Jueves 31».
6. Ana toca ▶: ve «Enero 2027». Toca ◀: ve «Diciembre 2026» mostrando hoy otra vez, con «Jueves 17» a la vista y los días anteriores arriba.
7. Ana toca «Compras», toca «Este mes» y baja hasta la mitad de la lista; anota el lugar. Toca «Recetas» y vuelve a «Compras»: ve «Este mes» donde lo dejó.
8. Ana recarga. Ve la pestaña Calendario en «Diciembre 2026» con «Jueves 17» a la vista. Toca «Compras»: se ve desde arriba, en «Esta semana». Toca «Recetas»: se ve desde arriba.
9. Ana agranda la ventana a pantalla ancha y repite los pasos 2 a 5, con la grilla en lugar de la lista de días: lo mismo. Vuelve a pantalla angosta.

## Flujo 3: el día, el mes y el buscador del día

1. Casa con muchas recetas. Ana, en el Calendario, baja hasta que «Domingo 27» se ve entero en la mitad de la pantalla y anota el lugar. Toca «Domingo 27»: el detalle se ve desde arriba y el foco está en el título «Domingo 27 de diciembre».
2. Ana toca «Volver»: ve el mes donde estaba y el foco está en el día 27. Toca el día 27 otra vez y toca atrás: ve el mes donde estaba, con el foco en el día 27.
3. Ana abre el día 17 de diciembre de 2026. Toca el buscador del almuerzo sin escribir: los resultados se ven en una lista con alto máximo, de unas seis recetas a la vista (entre 4 y 8); el resto se ve deslizando dentro de esa lista. Deslizar dentro de la lista no mueve el resto de la pantalla.
4. Con esos resultados abiertos, el campo «Buscar o crear receta» de la cena queda a menos de 422 px (media pantalla) por debajo del campo del almuerzo, y la cena, con «Receta 02», y los dos «Personas» siguen en su lugar debajo de la lista, sin taparse.
5. Ana aprieta Escape: los resultados se cierran, el foco está en el campo «Buscar o crear receta» del almuerzo y la pantalla no se movió. Lo vuelve a tocar, escribe «receta» y toca atrás: los resultados se cierran, sigue en el detalle del día 17, el foco está en el mismo campo y la pantalla no se movió.
6. Ana baja hasta que «Receta 02» de la cena se ve entera y anota el lugar. Toca «Receta 02»: la receta se ve desde arriba, con el foco en su título. Toca «Volver»: ve el detalle donde estaba, con el foco en «Receta 02» de la cena. La toca otra vez y toca atrás: lo mismo.
7. Ana escribe «Milanesas» en el buscador de la cena y toca «Crear «Milanesas»»: el formulario se ve desde arriba, con el foco en el campo del nombre, que dice «Milanesas». Toca «Cancelar»: ve el detalle donde estaba, sin «Milanesas» en ninguna comida y con el buscador de la cena cerrado y vacío; el foco está en el título «Jueves 17 de diciembre».
8. Ana escribe otra vez «Milanesas» en la cena, toca «Crear «Milanesas»» y toca «Guardar»: ve el detalle donde estaba, con «Milanesas» al final de la cena.
9. Ana toca atrás: ve el mes donde lo había dejado, con el foco en el día 17. Toca atrás otra vez: sale de la app.
10. Ana vuelve a abrir la app y agranda la ventana a pantalla ancha. Baja hasta la última semana de la grilla, anota el lugar y toca el día 31: el detalle se ve desde arriba. Toca «Volver»: ve la grilla donde estaba, con el foco en el día 31. Repite con atrás: lo mismo. Abre el día 17 de diciembre de 2026, quita «Milanesas» de la cena con ✕ y repite los pasos 3 y 4, con media pantalla de 400 px: lo mismo. Vuelve a pantalla angosta.

## Flujo 4: el formulario de receta: preguntas y errores a la vista

1. Casa con muchas recetas. Ana toca «Recetas», toca «Receta 01» (la de los 30 ingredientes) y toca «Editar»: el formulario se ve desde arriba y el foco está en el campo del nombre.
2. Ana baja hasta el final del formulario, escribe «Al horno» en la nota y toca «Cancelar»: «¿Descartar los cambios?», con sus botones, se ve sin desplazarse. Contesta «Cancelar»: sigue en el formulario con «Al horno» en la nota, y la pantalla no se movió.
3. Ana toca atrás: ve «¿Descartar los cambios?» sin desplazarse. Toca atrás: la pregunta se cierra y sigue en el formulario con «Al horno» en la nota. Toca atrás y confirma: ve «Receta 01» sin la nota, y el foco está en «Editar».
4. Ana toca «Editar» y toca atrás sin cambiar nada: ve «Receta 01», sin ninguna pregunta.
5. Ana toca «Editar», borra el nombre, baja hasta el final, escribe «0» en porciones y toca «Guardar»: la pantalla va hasta el campo del nombre, que se ve entero con su error, y el foco está en ese campo. Al bajar, el error de porciones está junto a su campo.
6. Ana escribe «Receta 01» en el nombre, escribe «mucho» en la cantidad de «Ingrediente 25», baja hasta el final y toca «Guardar»: la pantalla va hasta la cantidad de «Ingrediente 25», que se ve entera con su error, y el foco está en ese campo. El error de porciones sigue junto a su campo.
7. Ana escribe «1» en la cantidad de «Ingrediente 25» y borra las porciones. Empieza un corte sin aviso. Ana baja hasta el final y toca «Guardar»: «Algo falló y no se cambió nada. Probá de nuevo.» se ve sin desplazarse. Termina el corte.
8. Ana tiene una conexión lenta. Escribe «Al horno» en la nota y toca «Guardar»; enseguida toca atrás: sigue en el formulario, con los botones bloqueados y sin ninguna pregunta. Cuando termina de guardar, ve «Receta 01» con la nota «Al horno». Termina la conexión lenta.
9. Ana baja hasta el final de «Receta 01» y toca «Borrar»: «¿Borrar «Receta 01»? También se quita de los días del calendario donde está. No se puede deshacer.», con sus botones, se ve sin desplazarse. Toca atrás: la pregunta se cierra, sigue viendo «Receta 01» y la receta sigue en la lista.
10. Ana agranda la ventana a pantalla ancha y repite los pasos 2, 5 y 9: lo mismo. En el paso 2 escribe «Con papas» en la nota, porque «Al horno» ya quedó guardada; y para pasar de un paso al siguiente toca «Editar» y, al salir del formulario, toca «Cancelar» y confirma. Vuelve a pantalla angosta.
11. Ana toca «Recetas», toca «Receta 01», toca «Editar», borra la nota y escribe «Con papas» con el teclado (la nota guardada es «Al horno») y toca atrás ocho veces seguidas, sin tocar nada más: sigue en la app, ve el formulario (o su pregunta «¿Descartar los cambios?», nunca una pantalla anterior) y en la nota sigue «Con papas».

## Flujo 5: «Esta receta se borró.» al volver

1. Casa con muchas recetas. Ana toca «Recetas», baja hasta que «Receta 40» se ve entera y anota el lugar. Toca «Receta 40».
2. Beto borra «Receta 40». Sin recargar, Ana ve la lista donde estaba, sin «Receta 40», y «Esta receta se borró.» se ve sin desplazarse. El foco está en el título de la lista de Recetas.
3. Ana abre el día 17 de diciembre de 2026, baja hasta que «Receta 02» de la cena se ve entera, anota el lugar y la toca. Beto borra «Receta 02». Sin recargar, Ana ve el detalle del día donde estaba, sin «Receta 02», y «Esta receta se borró.» se ve sin desplazarse. El foco está en el título «Jueves 17 de diciembre».
4. Ana toca «Recetas», toca «Receta 41», toca «Editar», baja hasta el final y escribe «Al horno» en la nota. Beto borra «Receta 41». Sin recargar, Ana ve la lista con «Esta receta se borró.» sin desplazarse, y «Receta 41» no está en la lista.

## Flujo 6: tildar en Compras no mueve la pantalla

1. Casa con muchas recetas. Ana toca «Compras»: en «Esta semana» ve más de 30 ítems. Baja hasta que «Ingrediente 15» queda en la mitad de la pantalla y anota el lugar.
2. Ana tilda «Ingrediente 15»: el ítem pasa a la parte de los tildados, al final, tachado, y la pantalla no se movió: «Ingrediente 14» y «Ingrediente 16» siguen a la vista donde estaban. El foco sigue en el tilde de «Ingrediente 15» (apretar Espacio lo destilda).
3. Ana aprieta Espacio: «Ingrediente 15» vuelve a su lugar entre los sin tildar, la pantalla no se movió y el foco sigue en su tilde.
4. Ana tilda, uno detrás del otro con el dedo, «Ingrediente 16», «Ingrediente 17» y «Ingrediente 18»: después de cada uno la pantalla no se movió.
5. Ana baja hasta los tildados y destilda «Ingrediente 17»: vuelve a su lugar entre los sin tildar y la pantalla no se movió.
6. Ana tiene una conexión lenta. Baja hasta que «Ingrediente 05» queda en la mitad de la pantalla y la tilda. Sin esperar, baja unos 500 px y anota el lugar. Cuando llega la respuesta de la conexión lenta, la pantalla sigue donde Ana la dejó y «Ingrediente 05» está entre los tildados. Termina la conexión lenta.
7. Ana tiene una conexión lenta otra vez. Tilda «Ingrediente 06» y, antes de que termine, tilda «Ingrediente 07». Cuando llegan las dos respuestas, los dos están entre los tildados, el foco está en el tilde de «Ingrediente 07» y la pantalla no se movió. Termina la conexión lenta.
8. Ana agranda la ventana a pantalla ancha y repite los pasos 1 a 3 con «Ingrediente 20»: lo mismo. Vuelve a pantalla angosta.

## Flujo 7: el atrás dentro de la app

1. Ana y Beto en «Casa». Ana agrega la receta «Tarta de zapallo» y la agrega al almuerzo del 17 de diciembre de 2026. Recarga.
2. Ana toca atrás: sale de la app. Vuelve a abrir la app.
3. Ana toca ◀ dos veces, toca «Compras», toca «Este mes», toca «Recetas» y escribe «tarta» en el buscador. Toca atrás: ve el Calendario en «Octubre 2026». Toca atrás: sale de la app. Vuelve a abrir la app.
4. Ana toca «Compras» y toca atrás: ve el Calendario. Toca «Recetas», toca el botón «Casa» del encabezado y toca atrás: ve la pestaña Recetas. Toca «Compras», toca el botón «Casa» y toca atrás: ve la pestaña Compras. Toca «Calendario», toca el botón «Casa» y toca atrás: ve el Calendario.
5. Ana abre el día 17 de diciembre de 2026, toca «Tarta de zapallo» y toca «Editar». Atrás hasta salir: ve, en ese orden, la receta «Tarta de zapallo», el detalle del día 17, el mes «Diciembre 2026» y sale de la app. Vuelve a abrir la app.
6. Ana toca «Recetas», toca «+» y toca atrás: ve la pestaña Recetas. Toca «Tarta de zapallo» y toca atrás: ve la pestaña Recetas.
7. Ana toca «Tarta de zapallo», toca «Borrar» y toca atrás: la pregunta se cierra y sigue en la receta, que sigue en la lista. Toca el botón «Casa», toca «Salir del grupo» y toca atrás: la pregunta se cierra y sigue en «Casa». Toca «Sacar» junto a Beto y toca atrás: la pregunta se cierra y Beto sigue en la lista de miembros.
8. Ana abre el día 17 de diciembre de 2026, toca el buscador del almuerzo y escribe «Milanesas». Toca atrás: el buscador se cierra, sigue en el día y no se creó ni se agregó nada. Toca atrás: ve el mes.
9. Ana abre el día 17 de diciembre de 2026 y recarga: ve el Calendario en «Diciembre 2026». Toca atrás: sale de la app.
10. Ana vuelve a abrir la app, toca «Recetas», toca «Tarta de zapallo», toca atrás y, enseguida, toca atrás otra vez: ve la pestaña Recetas y después el Calendario, y entre un atrás y el otro la app no agregó ninguna entrada al historial (en el script, ninguna llamada a `history.pushState`).
11. Ana toca «Recetas», toca «Tarta de zapallo», toca «Volver» y, enseguida, vuelve a tocar «Tarta de zapallo»; toca atrás: ve la pestaña Recetas; toca atrás: ve el Calendario. Después abre el día 17 de diciembre de 2026, toca «Volver» y, enseguida, vuelve a tocar el día 17; toca atrás: ve el mes; toca atrás: sale de la app. Vuelve a abrir la app.
12. Ana toca «Recetas», toca «Tarta de zapallo» y recarga: ve el Calendario en «Diciembre 2026». Toca atrás: sale de la app.

## Flujo 8: la primera pantalla, los links y el grupo anterior

1. Dani escribe la dirección de la app: ve la pantalla de entrada. Toca atrás: sale de la app.
2. Dani abre la app y entra: ve la pantalla sin grupo. Toca atrás: sale de la app, sin ver la pantalla de entrada.
3. Dani abre la app, toca «Crear un grupo» y toca atrás: ve la pantalla sin grupo. Toca «Crear un grupo», escribe «Club» y confirma: ve la pantalla de «Club». Atrás hasta salir: ve el Calendario y sale de la app; en el camino no ve «Crear un grupo», la pantalla sin grupo ni la de entrada.
4. Ana y Beto en «Casa». Ana copia el link. Eli, sin haber entrado, abre el link de «Casa» y entra: ve la pantalla de «Casa». Atrás hasta salir: ve el Calendario y sale de la app; en el camino no ve la pantalla de entrada ni ninguna pregunta, y no vuelve a sumarse (Ana sigue viendo a Ana, Beto y Eli, una vez cada uno).
5. Eli vuelve a abrir la app y abre el día 17 de diciembre de 2026. Ana, que creó «Casa» y tiene el permiso de sacar, saca a Eli. Sin recargar, Eli ve la pantalla sin grupo con «Ya no estás en el grupo «Casa».». Atrás hasta salir: en el camino no ve ninguna pantalla de «Casa».
6. Dani copia el link de «Club». Ana abre el día 17 de diciembre de 2026 y abre el link de «Club»: ve «Vas a dejar «Casa» y pasar a «Club». ¿Seguro?». Toca atrás: la pregunta se cierra y sigue en «Casa». Atrás hasta salir: en el camino no vuelve a ver la pregunta y sigue en «Casa».
7. Beto abre el día 17 de diciembre de 2026, toca el botón «Casa» del encabezado y toca «Cerrar sesión»: ve la pantalla de entrada. Atrás hasta salir: en el camino no ve ninguna pantalla de «Casa».
8. Beto entra de nuevo, abre el día 17 de diciembre de 2026, toca el botón «Casa», toca «Salir del grupo» y confirma: ve la pantalla sin grupo. Atrás hasta salir: en el camino no ve ninguna pantalla de «Casa».
9. Ana, que quedó sola en «Casa», abre el día 17 de diciembre de 2026, abre otra vez el link de «Club» y confirma el cambio (la pregunta avisa además que «Casa» se borra): ve la pantalla de «Club». Atrás hasta salir: ve el Calendario de «Club» y sale de la app; en el camino no ve el día 17 de «Casa» ni nada de «Casa», ni la pregunta de cambio de grupo.
   Ana abrió el link en la misma pestaña donde tenía la app: después del Calendario de «Club» puede verse un segundo Calendario de «Club» solo si viene de una carga nueva del documento (recargar es abrir la app); dos Calendarios seguidos dentro del mismo documento son una falla. Lo mismo vale en el paso 6 para el Calendario de «Casa». Después, Caro (en «Oficina») toca el link de «Club» en una pestaña nueva, como desde WhatsApp, y confirma: atrás = Calendario de «Club», atrás = fuera, exacto.

## Aparte: el atrás en un teléfono

Esto lo prueba una persona, una vez, en la app publicada, en un teléfono Android y en un iPhone. No va en el script.

1. En el navegador del teléfono, con un grupo con recetas: abrir un día y usar el gesto o el botón de atrás: se ve el mes donde estaba. Otra vez atrás: sale de la app.
2. Abrir una receta desde Recetas y usar el gesto de atrás: se ve la lista donde estaba.
3. Con la app instalada («Agregar a pantalla de inicio»), repetir los pasos 1 y 2: lo mismo; el último atrás cierra la app.
