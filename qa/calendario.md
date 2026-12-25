# QA: calendario

Todo se hace y se comprueba desde la pantalla, contra la app en modo qa.

## Preparación

- Cada flujo empieza con la base limpia: ninguna persona tiene grupo ni sesión abierta.
- Personas de prueba: **Ana**, **Beto**, **Caro** y **Dani**. Cada una usa su propio navegador, con su propia sesión.
- «Hoy es D» quiere decir: antes de abrir la app, el reloj simulado del navegador de esa persona se fija en el día D a las 12:00, hora local. El reloj simulado es la facilidad del navegador para fijar la fecha y la hora (en el script, el reloj de Playwright). Salvo que el paso diga otra cosa, en todos los navegadores hoy es el jueves 17 de diciembre de 2026.
- «Cambia el reloj a D» quiere decir: con la app abierta, el reloj simulado de ese navegador pasa al día D a las 12:00. La app no se recarga sola.
- Pantalla angosta es una ventana de 390 × 844, tamaño de celular: la barra de navegación queda fija abajo. Pantalla ancha es una ventana de 1280 × 800: las pestañas van en el encabezado fijo arriba y no hay barra abajo. Salvo que el paso diga otra cosa, la pantalla es angosta.
- «Entra» quiere decir: en la pantalla de entrada, completar el mail y la contraseña de prueba y confirmar. Ese formulario existe solo en modo qa.
- «Ana y Beto en «Casa»» quiere decir: Ana entra y crea «Casa», copia el link y Beto, después de entrar, lo abre. Los dos recargan y quedan en la pestaña Calendario, en «Diciembre 2026».
- «Agrega la receta X» quiere decir: toca «Recetas» en la barra de navegación, toca «+», escribe X en el nombre, toca «Guardar» y después toca «Calendario» en la barra.
- «Abre el día D» quiere decir: toca «Calendario» en la barra de navegación si no está en esa pestaña, toca ◀ o ▶ hasta que el título sea el mes de D, y toca el día D. Se abre su detalle.
- «Agrega R en el almuerzo del D» quiere decir: abre el día D, toca el buscador del almuerzo, escribe R y toca el resultado R. Queda en el detalle de D. Lo mismo con la cena.
- «Vuelve atrás» quiere decir: toca el botón para volver de la pantalla que se ve.
- «Toca afuera» quiere decir: toca un lugar vacío del detalle del día, fuera de cualquier campo.
- «Sin recargar» quiere decir que nadie toca ese navegador: el cambio tiene que aparecer solo, en menos de 10 segundos. El primer cambio sin recargar después de arrancar Supabase local puede tardar hasta 40 segundos, porque Realtime arranca en frío.
- «Sin conexión» es el modo sin conexión del navegador.
- «Corte sin aviso» quiere decir: el navegador bloquea los pedidos a Supabase sin pasar a modo sin conexión (en DevTools, bloquear los pedidos al dominio de Supabase; en el script, `route` que aborta los pedidos HTTP a Supabase). La app cree que tiene conexión y lo que manda falla. «Vuelve la señal» es quitar el bloqueo. Con el modo sin conexión, en cambio, la app sabe que no hay conexión y apaga lo que cambia algo (`qa/sin-conexion.md`).
- «·» es un espacio.

## Flujo 1: al abrir la app se ve la pestaña Calendario

1. Ana entra y crea «Casa». Ve la pantalla del grupo «Casa», no el calendario.
2. Ana recarga. Ve la pestaña Calendario con el título «Diciembre 2026» y el 17 marcado como hoy.
3. La barra de navegación, fija abajo, muestra tres pestañas, de izquierda a derecha: «Calendario», marcada como la activa, «Recetas» y «Compras».
4. Ana toca «Recetas»: ve la pestaña Recetas con «Todavía no hay recetas. Tocá + para agregar la primera.». Toca «Calendario»: ve «Diciembre 2026».
5. Ana toca el botón «Casa» del encabezado: ve la pantalla del grupo, con ella como miembro y el link.
6. Ana copia el link. Beto entra y lo abre: ve la pantalla de «Casa», no el calendario. Beto recarga: ve la pestaña Calendario en «Diciembre 2026».
7. Beto abre otra vez el link de «Casa»: ve la pestaña Calendario en «Diciembre 2026», sin pregunta ni aviso.
8. Ana cierra la pestaña del navegador y abre la app en otra: ve la pestaña Calendario en «Diciembre 2026» sin volver a entrar.
9. Ana toca el botón «Casa» del encabezado, toca «Cerrar sesión» y entra de nuevo: ve la pestaña Calendario en «Diciembre 2026».
10. Ana agranda la ventana a pantalla ancha: «Calendario», «Recetas» y «Compras» están en el encabezado, arriba, en ese orden, y no hay barra abajo.

## Flujo 2: el mes y sus flechas

1. Ana entra y crea «Casa». Recarga: ve «Diciembre 2026» con el 17 marcado.
2. Junto al título ve ◀ y ▶. No hay ningún botón «Hoy» ni otra forma de volver al mes actual de un toque.
3. Ana toca ▶: ve «Enero 2027», sin ningún día marcado. Toca ▶ otra vez: «Febrero 2027».
4. Ana toca «Recetas» y después «Calendario»: sigue en «Febrero 2027». Toca el botón «Casa» del encabezado y después «Calendario»: sigue en «Febrero 2027».
5. Ana toca ◀ tres veces: «Noviembre 2026». Toca ▶ una vez: «Diciembre 2026», con el 17 marcado.
6. Ana toca ◀ doce veces: «Diciembre 2025». Toca ▶ de a una vez y mira el título después de cada toque: tienen que salir, en este orden, «Enero 2026», «Febrero 2026», «Marzo 2026», «Abril 2026», «Mayo 2026», «Junio 2026», «Julio 2026», «Agosto 2026», «Septiembre 2026», «Octubre 2026», «Noviembre 2026» y «Diciembre 2026».
7. Ana toca ▶ 120 veces seguidas: «Diciembre 2036». Toca ◀ 240 veces seguidas: «Diciembre 2016». Las flechas nunca dejan de responder.
8. Ana recarga: ve «Diciembre 2026», con el 17 marcado.
9. Ana cambia el reloj a 1 de enero de 2027 y recarga: ve «Enero 2027» con el 1 marcado.
10. Ana cambia el reloj a 30 de noviembre de 2026 y recarga: ve «Noviembre 2026» con el 30 marcado.

## Flujo 3: la lista de días en pantalla angosta

1. Ana entra y crea «Casa». Recarga: ve «Diciembre 2026» como una lista de días, uno debajo del otro, no como una grilla.
2. Sin desplazar nada, «Jueves 17» está a la vista y marcado como hoy, y es el primer día que se ve entero arriba de la lista.
3. Ana desplaza hacia arriba: aparecen «Miércoles 16», «Martes 15» y los demás, hasta «Martes 1», que es el primero.
4. Ana desplaza hacia abajo hasta el final: el último es «Jueves 31». Hay 31 días, cada uno con el nombre del día de la semana y su número, aunque no tengan comidas.
5. Ana toca ◀ diez veces: ve «Febrero 2026», del «Domingo 1» al «Sábado 28», 28 días, sin ningún día marcado.
6. Ana cambia el reloj a 30 de agosto de 2026 y recarga: ve «Agosto 2026». Sin desplazar, «Domingo 30» está a la vista y marcado. El primer día de la lista es «Sábado 1» y el último, «Lunes 31».
7. Ana crea «Casa», agrega la receta «Tortilla» y recarga: ve «Diciembre 2026». Desplaza la lista un poco, toca «Domingo 20» y toca «Volver»: la lista queda en el mismo lugar en que estaba al tocar «Domingo 20», sin saltar a «Jueves 17».

## Flujo 4: la grilla en pantalla ancha

1. Ana entra y crea «Casa». Agranda la ventana a pantalla ancha y recarga: ve «Diciembre 2026» como una grilla de semanas de siete columnas, no como una lista.
2. Las columnas van de domingo a sábado. En la primera semana, los lugares del domingo y del lunes están vacíos, y el 1 está en la tercera columna, la del martes. La semana termina con el 5 en la columna del sábado.
3. La grilla tiene 5 semanas. La última va del 27, en la columna del domingo, al 31, en la del jueves; los lugares del viernes y del sábado están vacíos. Ningún lugar muestra un número de noviembre ni de enero. El 17 está marcado.
4. Ana toca ◀ diez veces: «Febrero 2026» tiene 4 semanas, con el 1 en la columna del domingo y el 28 en la del sábado, sin lugares vacíos.
5. Ana toca ▶ seis veces: «Agosto 2026» tiene 6 semanas. En la primera, los seis primeros lugares están vacíos y el 1 está en la columna del sábado. En la última, el 30 está en la del domingo, el 31 en la del lunes y los otros cinco lugares están vacíos.

## Flujo 5: el detalle del día y agregar recetas

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo», «Ensalada de frutas», «Limonada» y «Pollo al limón».
2. Ana toca el 17. Ve «Jueves 17 de diciembre», el almuerzo y debajo la cena, los dos sin recetas, cada uno con su buscador y su campo «Personas» vacío. No hay ningún botón para pasar al día anterior ni al siguiente.
3. En el buscador del almuerzo Ana escribe «t», «ta», «tar», «tart», «tarta», letra por letra. Los resultados cambian mientras escribe, sin tocar ningún botón. Con «tarta» queda solo «Tarta de zapallo».
4. Ana toca «Tarta de zapallo»: aparece en el almuerzo y el buscador se cierra.
5. Ana toca el buscador del almuerzo y no escribe nada: ve «Ensalada de frutas», «Limonada» y «Pollo al limón», en ese orden. «Tarta de zapallo» no está.
6. Ana toca «Ensalada de frutas»: el almuerzo muestra «Tarta de zapallo» y debajo «Ensalada de frutas».
7. Ana toca el buscador de la cena y no escribe nada: ve las cuatro recetas en orden alfabético, «Tarta de zapallo» incluida. Toca «Tarta de zapallo»: aparece en la cena.
8. Ana vuelve atrás: ve «Diciembre 2026». El 17 muestra el almuerzo con «Tarta de zapallo» y «Ensalada de frutas», en ese orden, y la cena con «Tarta de zapallo». Los demás días no muestran nada. En ningún día aparece un número de personas.
9. Ana abre el día 5 de enero de 2027: ve «Martes 5 de enero». Agrega «Limonada» en la cena. Vuelve atrás: ve «Enero 2027», no diciembre, y el 5 muestra la cena con «Limonada».
10. Ana abre el día 3 de noviembre de 2026, un día pasado: ve «Martes 3 de noviembre». Agrega «Pollo al limón» en el almuerzo: se agrega igual que en un día futuro.
11. Ana vuelve atrás, toca ▶ una vez y agranda la ventana a pantalla ancha: en la grilla, el 17 muestra lo mismo que mostraba la lista en el paso 8, con los nombres completos y sin números de personas.
12. Beto, sin recargar, ve en su calendario el 17 con lo mismo. En ninguna parte dice quién agregó cada receta.

## Flujo 6: el buscador de una comida

1. Ana y Beto en «Casa». Ana agrega «Limonada» con los ingredientes «Limón» con cantidad 4 y «Azúcar» con cantidad 1 y unidad «taza»; «Tarta de zapallo» con «Queso» con cantidad 200 y unidad «gramos» y la nota «Con masa casera»; «Ensalada de frutas» con «Banana» con cantidad 2; y «Pollo al limón». Para cargar ingredientes y nota, en el formulario de «+» se llenan esos campos antes de tocar «Guardar».
2. Ana abre el día 17 de diciembre de 2026. Escribe cada texto de esta tabla en el buscador de la cena, borrando el anterior, y comprueba los resultados, en ese orden:

| Texto | Resultados |
|---|---|
| limon | Limonada, Pollo al limón |
| LIMÓN | Limonada, Pollo al limón |
| queso | Tarta de zapallo |
| casera | Tarta de zapallo |
| nana | Ensalada de frutas |
| ada | Ensalada de frutas, Limonada |

3. Ana escribe «taza»: no ve ningún resultado y ve «No hay recetas con «taza».». Escribe «pescado»: ve «No hay recetas con «pescado».».
4. Ana borra el buscador: ve las cuatro recetas, en orden alfabético.
5. Caro entra, crea «Oficina» y recarga. Abre el día 17 de diciembre de 2026, toca el buscador del almuerzo sin escribir: ve «Todavía no hay recetas. Escribí un nombre para crear la primera.» y ningún resultado.

## Flujo 7: crear una receta desde el buscador

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo» y «Ensalada». Agrega «Tarta de zapallo» en el almuerzo del 17 de diciembre de 2026.
2. En el buscador del almuerzo Ana escribe «Milanesas»: ve «No hay recetas con «Milanesas».» y, junto, «Crear «Milanesas»».
3. Escribe «Tarta»: ve «No hay recetas con «Tarta».» y «Crear «Tarta»».
4. Escribe «tarta de zapállo»: ve «No hay recetas con «tarta de zapállo».» y ningún «Crear».
5. Escribe «ensa»: ve el resultado «Ensalada» y ningún «Crear».
6. Escribe «Milanesas» y toca «Crear «Milanesas»»: ve el formulario de receta nueva con «Milanesas» en el nombre. Toca «Cancelar»: no sale ninguna pregunta y vuelve al detalle del «Jueves 17 de diciembre», con solo «Tarta de zapallo» en el almuerzo.
7. Ana escribe «Milanesas» en el buscador del almuerzo, toca «Crear «Milanesas»», escribe «Con puré» en la nota y toca «Cancelar»: ve «¿Descartar los cambios?». Confirma: vuelve al detalle del jueves 17, con solo «Tarta de zapallo» en el almuerzo.
8. Ana escribe «Milanesas» en el buscador del almuerzo y toca «Crear «Milanesas»». Escribe «60» en porciones y toca «Guardar»: ve un error en porciones y sigue en el formulario. Borra las porciones, cambia el nombre a «ensalada» y toca «Guardar»: ve «Ya hay una receta «Ensalada».» y sigue en el formulario.
9. Ana cambia el nombre a «Milanesas de carne» y toca «Guardar»: vuelve al detalle del «Jueves 17 de diciembre», no a la receta. El almuerzo muestra «Tarta de zapallo» y debajo «Milanesas de carne».
10. En el buscador de la cena Ana escribe «··Ñoquis··»: ve «Crear «··Ñoquis··»». Lo toca: el nombre del formulario es «··Ñoquis··». Toca «Guardar»: la cena muestra «Ñoquis», sin los espacios.
11. Ana toca «Recetas»: ve «Ensalada», «Milanesas de carne», «Ñoquis» y «Tarta de zapallo». No hay ninguna «Milanesas» sola.
12. Caro entra, crea «Oficina» y recarga. Abre el día 17 de diciembre de 2026 y escribe «Milanesas» en el buscador del almuerzo: ve «Todavía no hay recetas.» y «Crear «Milanesas»». Lo toca y toca «Guardar»: el almuerzo de su jueves 17 muestra «Milanesas».

## Flujo 8: quitar con la cruz

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo» y «Ensalada». Agrega «Tarta de zapallo» y después «Ensalada» en el almuerzo del 17 de diciembre de 2026, «Tarta de zapallo» en la cena del 17 y «Tarta de zapallo» en el almuerzo del 20 de diciembre de 2026.
2. Ana abre el día 17 de diciembre de 2026 y toca la cruz de «Tarta de zapallo» en el almuerzo: desaparece del almuerzo sin ninguna pregunta. El almuerzo muestra «Ensalada» y la cena sigue con «Tarta de zapallo».
3. Ana vuelve atrás: el 20 sigue mostrando «Tarta de zapallo» en el almuerzo. Toca «Recetas»: «Tarta de zapallo» sigue en la lista.
4. Ana toca «Calendario» y abre el día 3 de noviembre de 2026. Agrega «Ensalada» en la cena y toca su cruz: se quita sin pregunta, igual que en un día futuro.

## Flujo 9: abrir una receta desde el día

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo» y «Ensalada». Agrega «Tarta de zapallo» y después «Ensalada» en el almuerzo del 17 de diciembre de 2026, y «Tarta de zapallo» en el almuerzo del 20 de diciembre de 2026.
2. Ana abre el día 17 de diciembre de 2026 y toca el nombre «Tarta de zapallo»: ve la receta, con «Editar» y «Borrar». En la receta no dice en qué días está: no aparece «17», «20» ni ninguna fecha.
3. Ana vuelve atrás: ve el detalle del «Jueves 17 de diciembre».
4. Ana toca «Tarta de zapallo», toca «Editar», cambia el nombre a «Tarta de calabaza» y toca «Guardar»: ve la receta «Tarta de calabaza». Vuelve atrás: ve el detalle del jueves 17, con «Tarta de calabaza» y «Ensalada» en el almuerzo. Vuelve atrás: el 20 muestra «Tarta de calabaza».
5. Ana abre el día 17 de diciembre de 2026, toca «Ensalada» y toca «Borrar»: ve «¿Borrar «Ensalada»? También se quita de los días del calendario donde está. No se puede deshacer.». Confirma: vuelve al detalle del «Jueves 17 de diciembre», con solo «Tarta de calabaza» en el almuerzo. Toca «Recetas»: «Ensalada» ya no está.

## Flujo 10: Personas

1. Ana y Beto en «Casa». Ana toca «Recetas», toca «+», escribe «Tarta de zapallo» en el nombre y «4» en porciones, toca «Guardar» y toca «Calendario».
2. Ana abre el día 17 de diciembre de 2026: «Personas» del almuerzo y de la cena están vacíos.
3. Ana escribe «4» en «Personas» del almuerzo y toca afuera. No hay ningún botón «Guardar». Recarga y abre el día 17 de diciembre de 2026: el almuerzo tiene «4» y la cena, vacío.
4. Ana prueba, uno por uno, «0», «51», «60», «1,5», «-4» y «muchas» en «Personas» del almuerzo, tocando afuera después de cada uno. Cada vez ve un error en ese campo. Recarga y abre el día 17 de diciembre de 2026: el almuerzo sigue con «4».
5. Ana escribe «50» en «Personas» de la cena, que no tiene recetas, y toca afuera. Recarga y abre el día: la cena tiene «50».
6. Ana agrega «Tarta de zapallo», de 4 porciones, en el almuerzo del 17, y escribe «8» en «Personas» del almuerzo. Toca afuera: no sale ningún aviso ni pregunta. Toca «Tarta de zapallo»: sigue diciendo «Rinde 4 porciones». Vuelve atrás.
7. Ana toca la cruz de «Tarta de zapallo» en el almuerzo: «Personas» del almuerzo sigue con «8».
8. Ana vuelve atrás: el 17 no muestra «8» ni «50» en el mes.
9. Ana abre el día 17 de diciembre de 2026, borra el contenido de «Personas» del almuerzo y toca afuera. Recarga y abre el día: el almuerzo tiene «Personas» vacío y la cena, «50».
10. Ana y Beto abren el día 17 de diciembre de 2026. Ana escribe «4» en «Personas» de la cena y toca afuera. Después Beto escribe «6» en el mismo campo y toca afuera. Sin recargar, Ana ve «6». Ana recarga y abre el día: sigue «6».

## Flujo 11: los cambios de otro miembro

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo», «Ensalada» y «Milanesas». Agrega «Tarta de zapallo» en el almuerzo del 17 de diciembre de 2026, vuelve atrás y se queda mirando «Diciembre 2026».
2. Beto agrega «Ensalada» en el almuerzo del 17 de diciembre de 2026. Sin recargar, el 17 de Ana muestra «Tarta de zapallo» y «Ensalada» en el almuerzo.
3. Beto toca la cruz de «Tarta de zapallo» en el almuerzo. Sin recargar, el 17 de Ana muestra solo «Ensalada».
4. Beto toca «Recetas», abre «Ensalada», toca «Editar», cambia el nombre a «Ensalada verde» y guarda. Sin recargar, el 17 de Ana muestra «Ensalada verde».
5. Ana abre el día 17 de diciembre de 2026 y se queda ahí. Beto agrega «Milanesas» en la cena del 17. Sin recargar, Ana ve «Milanesas» en la cena.
6. Beto escribe «3» en «Personas» de la cena y toca afuera. Sin recargar, Ana ve «3» en «Personas» de la cena.
7. Beto toca «Recetas», abre «Ensalada verde», toca «Borrar» y confirma. Sin recargar, el almuerzo de Ana queda sin recetas; la cena sigue con «Milanesas» y «Personas» de la cena sigue en «3».
8. Ana toca «Milanesas» y se queda en la receta. Beto borra «Milanesas» desde «Recetas». Sin recargar, Ana vuelve al detalle del «Jueves 17 de diciembre» con el aviso «Esta receta se borró.», y la cena queda sin recetas.
9. Beto agrega «Tarta de zapallo» en el almuerzo del 17. Ana toca «Tarta de zapallo», toca «Editar» y escribe «Con más queso» en la nota, sin guardar. Beto borra «Tarta de zapallo» desde «Recetas». Sin recargar, Ana vuelve al detalle del jueves 17 con el aviso «Esta receta se borró.». Ana toca «Recetas»: «Tarta de zapallo» no está.
10. En ningún momento el mes, el detalle ni la receta dicen quién agregó o quitó una receta.

## Flujo 12: borrar una receta la quita de todos sus días

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo» y «Ensalada». Agrega «Tarta de zapallo» y después «Ensalada» en el almuerzo del 3 de noviembre de 2026; «Ensalada» en el almuerzo y «Tarta de zapallo» en la cena del 17 de diciembre de 2026; y «Tarta de zapallo» en la cena del 5 de enero de 2027.
2. Ana toca «Recetas», abre «Tarta de zapallo» y toca «Borrar»: ve «¿Borrar «Tarta de zapallo»? También se quita de los días del calendario donde está. No se puede deshacer.». Confirma.
3. Ana toca «Calendario»: sigue en el detalle del 5 de enero, donde lo dejó. Vuelve atrás y toca ◀: ve «Diciembre 2026». El 17 muestra solo «Ensalada» en el almuerzo y nada en la cena.
4. Ana toca ◀: el 3 de noviembre muestra solo «Ensalada» en el almuerzo. Toca ▶ dos veces: el 5 de enero no muestra nada.
5. Beto recarga y mira los mismos días: ve lo mismo.

## Flujo 13: quien no es del grupo, salir y borrar el grupo

1. Ana y Beto en «Casa». Ana agrega la receta «Tarta de zapallo», la agrega en el almuerzo del 17 de diciembre de 2026 y escribe «4» en «Personas» del almuerzo.
2. Caro entra, crea «Oficina» y recarga: ve la pestaña Calendario en «Diciembre 2026», y el 17 no muestra nada. Abre el día 17 de diciembre de 2026: el almuerzo no tiene recetas y «Personas» está vacío.
3. Dani entra y no crea ningún grupo: ve la pantalla sin grupo, sin barra de navegación ni calendario.
4. Ana toca el botón «Casa» del encabezado, toca «Salir del grupo» y confirma: ve la pantalla sin grupo, sin calendario.
5. Beto recarga y abre el día 17 de diciembre de 2026: el almuerzo sigue con «Tarta de zapallo» y «Personas» del almuerzo con «4».
6. Beto toca el botón «Casa» del encabezado, toca «Salir del grupo»: ve el aviso «Sos la última persona de «Casa». Si salís, «Casa» y todo lo cargado se borran y no se pueden recuperar.». Confirma: ve la pantalla sin grupo.
7. Beto crea un grupo nuevo, «Casa», y recarga: el 17 no muestra nada. Abre el día 17 de diciembre de 2026: no hay recetas y los dos «Personas» están vacíos.

## Flujo 14: si falla, no cambia nada

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo» y «Ensalada». Agrega «Tarta de zapallo» en el almuerzo del 17 de diciembre de 2026 y escribe «4» en «Personas» del almuerzo. Se queda en el detalle.
2. Ana tiene un corte sin aviso. Toca el buscador de la cena y toca «Ensalada»: ve un aviso de que no se pudo hacer, y la cena no tiene recetas.
3. Con el corte, toca la cruz de «Tarta de zapallo» en el almuerzo: el mismo aviso, y «Tarta de zapallo» sigue en el almuerzo.
4. Con el corte, escribe «6» en «Personas» del almuerzo y toca afuera: el mismo aviso.
5. Con el corte, escribe «Ñoquis» en el buscador del almuerzo, toca «Crear «Ñoquis»» y toca «Guardar»: el mismo aviso.
6. Vuelve la señal y Ana recarga. Abre el día 17 de diciembre de 2026: el almuerzo tiene solo «Tarta de zapallo», la cena no tiene recetas y «Personas» del almuerzo tiene «4». Toca «Recetas»: ve «Ensalada» y «Tarta de zapallo», sin «Ñoquis». Beto, después de recargar, ve lo mismo.
7. Ana abre el día 17 de diciembre de 2026 y se queda sin conexión: los buscadores del almuerzo y de la cena, la cruz de «Tarta de zapallo» y los dos «Personas» están apagados. Vuelve la conexión: sin recargar, se prenden.
