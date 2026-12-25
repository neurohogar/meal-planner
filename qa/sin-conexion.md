# QA: sin conexión

Todo se hace y se comprueba desde la pantalla, contra la app en modo qa. La app se sirve como en producción (`npm run build:qa` y `vite preview`), así que el navegador la deja lista para abrir sin conexión.

## Preparación

- Cada flujo empieza con la base limpia: ninguna persona tiene grupo ni sesión abierta, y ningún navegador tiene nada guardado de la app.
- Personas de prueba: **Ana**, **Beto**, **Caro** y **Dani**. Cada una usa su propio navegador, con su propia sesión. «El segundo navegador de Ana» es otro navegador, también de Ana, con su propia sesión.
- «Hoy es D» quiere decir: antes de abrir la app, el reloj simulado del navegador de esa persona se fija en el día D a las 12:00, hora local. El reloj simulado es la facilidad del navegador para fijar la fecha y la hora (en el script, el reloj de Playwright). Salvo que el paso diga otra cosa, en todos los navegadores hoy es el jueves 17 de diciembre de 2026, y «Esta semana» va del domingo 13 al sábado 19 de diciembre.
- «Cambia el reloj a D y recarga» quiere decir: el reloj simulado de ese navegador pasa al día D a las 12:00 y después se recarga la página. La app no se recarga sola.
- Pantalla angosta es una ventana de 390 × 844, tamaño de celular: la barra de navegación queda fija abajo. Pantalla ancha es una ventana de 1280 × 800: las pestañas van en el encabezado fijo arriba. Salvo que el paso diga otra cosa, la pantalla es angosta.
- «Entra» quiere decir: en la pantalla de entrada, completar el mail y la contraseña de prueba y confirmar. Ese formulario existe solo en modo qa.
- «Ana y Beto en «Casa»» quiere decir: Ana entra y crea «Casa», copia el link y Beto, después de entrar, lo abre. Los dos recargan y quedan en la pestaña Calendario, en «Diciembre 2026».
- «Abre la app con conexión» o «recarga con conexión» incluye esperar a ver la pestaña Calendario y a que el navegador termine de dejar la app lista para abrir sin conexión (en el script, esperar `navigator.serviceWorker.ready`) y a que lleguen los datos del grupo: a mano, unos 5 segundos; en el script, que no queden pedidos en curso. Si la conexión se corta antes, esos datos no están guardados y la app lo dice; no es una falla.
- «Sin conexión» es el modo sin conexión del navegador (en DevTools, «Offline»; en el script, `setOffline(true)` del contexto): el navegador sabe que no hay conexión. «Se queda sin conexión» es pasar a ese modo; «vuelve la conexión» es salir de él, sin recargar.
- «Corte sin aviso» quiere decir: el navegador bloquea los pedidos a Supabase sin pasar a modo sin conexión (en DevTools, bloquear los pedidos al dominio de Supabase; en el script, `route` que aborta los pedidos HTTP a Supabase y deja la conexión de Realtime como está). La app cree que tiene conexión. «Vuelve la señal» es quitar el bloqueo.
- «Rechazo de tildes» quiere decir: el navegador contesta con un error a los pedidos que guardan tildes (en el script, `route` que contesta 500 a `rpc/tildar_item` y `rpc/destildar_item`). «Termina el rechazo» es quitarlo.
- «Conexión lenta» quiere decir: cada pedido a Supabase tarda 5 segundos en salir (en DevTools, una red limitada con 5 s de latencia; en el script, `route` que espera 5 s antes de seguir).
- «Cierra la app» quiere decir: cierra la pestaña de la app. «Abre la app» quiere decir: abre una pestaña nueva en la dirección de la app. «Recarga» es recargar la pestaña.
- «El aviso de arriba» es el aviso «Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras.», debajo del encabezado.
- «Apagado» quiere decir que el botón o el campo se ve, se nota que no se puede usar y tocarlo no hace nada. «Prendido», que se puede usar.
- Un ingrediente se escribe «nombre (cantidad unidad)»: en «Zapallo (1 kg)» el nombre es «Zapallo», la cantidad «1» y la unidad «kg»; en «Lechuga (1)» no hay unidad; en «Ajo» no hay ni cantidad ni unidad.
- «Agrega la receta X: I» quiere decir: toca «Recetas» en la barra de navegación, toca «+», escribe X en el nombre, carga cada ingrediente de I en su propia fila, en ese orden, y toca «Guardar».
- «Abre el día D» quiere decir: toca «Calendario» en la barra de navegación. La pestaña Calendario recuerda el detalle del día que quedó abierto: si se ve el detalle de un día, toca el botón para volver hasta ver el mes. Después toca ◀ o ▶ hasta que el título sea el mes de D, y toca el día D. Se abre su detalle.
- «Agrega R en el almuerzo del D» quiere decir: abre el día D, toca el buscador del almuerzo, escribe R y toca el resultado R. Lo mismo con la cena. «Quita R del almuerzo del D» es abrir el día D y tocar la cruz de R en el almuerzo.
- «Abre Compras» quiere decir: toca «Compras» en la barra de navegación. «Elige las fechas del D1 al D2» quiere decir: en la pestaña Compras toca «Elegir fechas» y elige D1 como inicio y D2 como fin.
- «Ve la lista: A; B; ✓ C» quiere decir: la lista de compras tiene exactamente esos ítems, de arriba abajo en ese orden, con ese texto. Los que llevan «✓» están tildados y tachados; los demás, sin tildar.
- «Tilda X» es tocar el tilde del ítem sin tildar X; «destilda X», el del ítem tildado X.
- «Sin recargar» quiere decir que nadie toca ese navegador: el cambio tiene que aparecer solo, en menos de 10 segundos. «Sigue sin ver» quiere decir que durante 10 segundos no aparece. El primer cambio sin recargar después de arrancar Supabase local puede tardar hasta 40 segundos, porque Realtime arranca en frío.

## Flujo 1: se abre sin conexión, en una pestaña, sin botón para instalar

1. Ana y Beto en «Casa». Ana agrega la receta «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g), Huevos (2). La agrega en el almuerzo del 17 de diciembre de 2026.
2. Ana recarga con conexión. En ninguna pantalla (pestañas Calendario, Recetas y Compras, y la pantalla del grupo) hay un botón, un aviso ni una pregunta para instalar la app.
3. Ana se queda sin conexión y recarga. La app se abre: ve el encabezado, el aviso de arriba y la pestaña Calendario en «Diciembre 2026», con el 17 marcado y «Tarta de zapallo» en el almuerzo del 17. No ve «Cargando…» ni una página de error del navegador.
4. Ana, sin conexión, cierra la app y la abre: ve lo mismo que en el paso 3.
5. Vuelve la conexión. Sin recargar, el aviso de arriba desaparece.

## Flujo 2: qué meses y qué rangos se ven sin conexión

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g), Huevos (2); «Ensalada»: Lechuga (1), Huevos; y «Tortilla»: Huevos (3), Papa (1 kg).
2. Ana agrega «Tarta de zapallo» en el almuerzo y «Ensalada» en la cena del 17 de diciembre de 2026, «Tortilla» en el almuerzo del 22 de diciembre de 2026 y «Ensalada» en la cena del 2 de enero de 2027.
3. Ana cierra la app. Beto agrega «Tortilla» en el almuerzo del 30 de noviembre de 2026.
4. Ana abre la app con conexión y queda en «Diciembre 2026», sin mirar noviembre. Se queda sin conexión.
5. Ana toca ▶: ve «Enero 2027» con todos sus días; el 2 tiene «Ensalada» en la cena y los demás días están vacíos. Toca ▶: ve «Febrero 2027» con ◀ y ▶ y, en lugar de los días, «Sin conexión no se puede ver este mes.». Toca ◀ dos veces: ve «Diciembre 2026» con sus días. Toca ◀: ve «Noviembre 2026» y «Sin conexión no se puede ver este mes.», sin días.
6. Ana abre Compras: ve «Esta semana», «Del 13 al 19 de diciembre» y la lista: Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg. Toca «Semana que viene»: ve la lista: Huevos 3; Papa 1 kg. Toca «Este mes»: ve la lista: Cebolla 300 g; Huevos 5 y más; Lechuga 1; Papa 1 kg; Zapallo 1 kg.
7. Ana elige las fechas del 28 de diciembre de 2026 al 3 de enero de 2027: ve «Del 28 de diciembre de 2026 al 3 de enero de 2027» y la lista: Huevos; Lechuga 1.
8. Ana elige las fechas del 30 de noviembre de 2026 al 6 de diciembre de 2026: ve «Sin conexión no se puede ver la lista de estas fechas.» y ningún ítem.
9. Ana elige las fechas del 3 de febrero de 2027 al 1 de febrero de 2027: ve «La fecha de fin no puede ser anterior a la de inicio.» y ninguna lista.
10. Vuelve la conexión. Ana abre el día 30 de noviembre de 2026: ve «Tortilla» en el almuerzo. Vuelve al mes y toca ▶ hasta «Diciembre 2026».
11. Ana se queda sin conexión y recarga. Toca ◀: ve «Noviembre 2026» con sus días y «Tortilla» en el almuerzo del 30. Abre Compras y elige las fechas del 30 de noviembre de 2026 al 6 de diciembre de 2026: ve la lista: Huevos 3; Papa 1 kg.
12. Sin conexión, Ana cambia el reloj a 27 de diciembre de 2026 y recarga: ve «Diciembre 2026» con el 27 marcado. Abre Compras: ve «Del 27 de diciembre de 2026 al 2 de enero de 2027» y la lista: Huevos; Lechuga 1.

## Flujo 3: la semana que empieza en el mes anterior

1. Ana entra, crea «Casa» y recarga. Agrega la receta «Tortilla»: Huevos (3), Papa (1 kg), la agrega en el almuerzo del 27 de diciembre de 2026 y copia el link.
2. En el navegador de Dani hoy es 1 de enero de 2027. Dani entra, abre el link de «Casa» y recarga con conexión: ve «Enero 2027». No toca ◀.
3. Dani se queda sin conexión y abre Compras: ve «Del 27 de diciembre de 2026 al 2 de enero de 2027» y la lista: Huevos 3; Papa 1 kg.
4. Dani elige las fechas del 26 de diciembre de 2026 al 1 de enero de 2027: ve «Sin conexión no se puede ver la lista de estas fechas.».
5. Dani toca «Calendario» y ◀: ve «Diciembre 2026» y «Sin conexión no se puede ver este mes.», sin días. Toca ▶ dos veces: ve «Febrero 2027» con todos sus días, vacíos.

## Flujo 4: mirar sin conexión: recetas, días, el grupo y el link

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g), Huevos (2); y «Tortilla»: Huevos (3), Papa (1 kg). Agrega «Tarta de zapallo» en el almuerzo del 17 de diciembre de 2026.
2. Beto recarga con conexión y se queda sin conexión.
3. Beto toca «Recetas»: ve «Tarta de zapallo» y «Tortilla». Busca «papa»: ve solo «Tortilla». La toca: ve Huevos 3 y Papa 1 kg. Vuelve a la lista.
4. Beto abre el día 17 de diciembre de 2026: ve «Jueves 17 de diciembre» y «Tarta de zapallo» en el almuerzo. Toca «Tarta de zapallo»: ve la receta. Vuelve: ve el detalle del día.
5. Beto toca el botón «Casa» del encabezado: ve «Casa», con Ana y Beto, y el link. Toca «Copiar link»: lo que queda copiado es el link que se ve.
6. Ana, con conexión, toca el botón «Casa» del encabezado y toca «Nuevo link». Beto, sin conexión, sigue viendo el link anterior y lo copia.
7. Dani entra y abre el link que copió Beto: ve «Este link de invitación ya no sirve. Pedí uno nuevo.» y la pantalla sin grupo.
8. En el navegador de Beto se bloquea la foto de Ana (en el script, `route` que aborta `/avatars/ana.svg`; así se ve una foto que no está disponible). Sin conexión, Beto recarga y toca el botón «Casa»: junto a Ana ve la inicial «A» y junto a Beto la inicial «B». No se ve ninguna imagen rota.

## Flujo 5: el aviso de arriba y lo que se apaga

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo»: Zapallo (1 kg); y «Tortilla»: Huevos (3). Agrega «Tarta de zapallo» en el almuerzo del 17 de diciembre de 2026 y toca «Calendario» hasta ver el mes.
2. Ana se queda sin conexión. Sin recargar, ve el aviso de arriba, debajo del encabezado, en la pestaña Calendario.
3. Ana toca «Recetas»: ve el aviso de arriba; «+» está apagado; el buscador funciona. Toca «Tortilla»: ve el aviso; «Editar» y «Borrar» están apagados; el botón para volver está prendido.
4. Ana abre el día 17 de diciembre de 2026: ve el aviso; los buscadores del almuerzo y de la cena, la cruz de «Tarta de zapallo» y los dos campos «Personas» están apagados. Tocar «Tarta de zapallo» abre la receta.
5. Ana abre Compras: ve el aviso; los rangos y los tildes están prendidos.
6. Ana toca el botón «Casa» del encabezado: ve el aviso; «Nuevo link», «Sacar» junto a Beto y «Salir del grupo» están apagados; «Copiar link» y «Cerrar sesión» están prendidos.
7. Ana pasa a pantalla ancha: el aviso sigue debajo del encabezado fijo, entero, sin taparlo nada. Vuelve a pantalla angosta.
8. Vuelve la conexión. Sin recargar, el aviso desaparece y «Nuevo link», «Sacar» y «Salir del grupo» se prenden. Ana abre el día 17 de diciembre de 2026, escribe «4» en «Personas» del almuerzo y toca afuera: queda guardado, y Beto, al abrir el día, ve «4».
9. Dani entra y no crea ningún grupo. Se queda sin conexión: no ve ningún aviso arriba. Toca «Crear un grupo», escribe «Familia» y confirma: ve «Algo falló y no se cambió nada. Probá de nuevo.» y sigue sin grupo. Vuelve la conexión: crea «Familia» y ve la pantalla de «Familia».
10. Caro abre la app con conexión, sin entrar: ve la pantalla de entrada. Se queda sin conexión y recarga: ve la pantalla de entrada, sin aviso arriba. Entra: ve «No se pudo entrar. Probá de nuevo.».

## Flujo 6: el formulario que estaba abierto

1. Ana y Beto en «Casa». Ana agrega la receta «Tortilla»: Huevos (3), Papa (1 kg), con 4 porciones.
2. Ana toca «Recetas» y «+». Se queda sin conexión. Escribe «Omelette» en el nombre y «hue» en el nombre del primer ingrediente: ve la sugerencia «Huevos» y la elige. «Guardar» está apagado; los campos y «Cancelar» están prendidos.
3. Vuelve la conexión. Sin recargar, «Guardar» se prende. Ana lo toca: ve la receta «Omelette» con Huevos. Beto, sin recargar, ve «Omelette» en su lista.
4. Ana toca «Recetas», abre «Tortilla» y toca «Editar». Se queda sin conexión y cambia el nombre a «Tortilla de papas».
5. Beto edita «Tortilla»: cambia las porciones a 6 y guarda. Ana sigue viendo su formulario con «Tortilla de papas» y 4 porciones, sin ningún aviso del formulario.
6. Vuelve la conexión. Sin recargar, el formulario de Ana muestra «Tortilla de papas» y 6 porciones, con «Otro miembro cambió esta receta.» arriba. Ana toca «Guardar»: ve «Tortilla de papas» y «Rinde 6 porciones». Beto ve lo mismo.
7. Ana abre «Omelette» y toca «Editar». Se queda sin conexión y cambia el nombre a «Omelette de queso». Beto abre «Omelette», toca «Borrar» y confirma. Ana sigue en el formulario, con lo que escribió.
8. Vuelve la conexión. Sin recargar, Ana vuelve a la lista de recetas con «Esta receta se borró.». La lista no tiene «Omelette» ni «Omelette de queso».

## Flujo 7: tildar en el súper

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g), Huevos (2), Ajo; «Ensalada»: Lechuga (1), Huevos, Ajo; y «Tortilla»: Huevos (3), Papa (1 kg).
2. Ana agrega «Tarta de zapallo» en el almuerzo y «Ensalada» en la cena del 17 de diciembre de 2026. Ana y Beto abren Compras: los dos ven la lista: Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg.
3. Ana se queda sin conexión. Tilda «Huevos 2 y más» y «Zapallo 1 kg»: los ve tildados enseguida, sin ningún aviso de falla: Ajo; Cebolla 300 g; Lechuga 1; ✓ Huevos 2 y más; ✓ Zapallo 1 kg. Destilda «Zapallo 1 kg»: ve la lista: Ajo; Cebolla 300 g; Lechuga 1; Zapallo 1 kg; ✓ Huevos 2 y más.
4. Beto sigue sin ver ningún tildado.
5. Ana, sin conexión, cierra la app, la abre y abre Compras: ve la lista: Ajo; Cebolla 300 g; Lechuga 1; Zapallo 1 kg; ✓ Huevos 2 y más. Cierra la app.
6. Beto agrega «Tortilla» en el almuerzo del 19 de diciembre de 2026 y abre Compras: ve la lista: Ajo; Cebolla 300 g; Huevos 5 y más; Lechuga 1; Papa 1 kg; Zapallo 1 kg.
7. Vuelve la conexión de Ana, con la app cerrada. Beto sigue sin ver ningún tildado.
8. Ana abre la app y abre Compras: ve la lista: Ajo; Cebolla 300 g; Huevos 5 y más; Lechuga 1; Papa 1 kg; Zapallo 1 kg, sin ningún tildado ni aviso. Beto ve lo mismo.
9. Beto quita «Tortilla» del almuerzo del 19 de diciembre de 2026. Los dos ven, sin recargar: Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg. «Huevos 2 y más» no vuelve a tildarse.
10. Ana se queda sin conexión y tilda «Cebolla 300 g». Beto sigue sin verlo. Vuelve la conexión de Ana, sin recargar: Beto ve, sin recargar, la lista: Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g.
11. Ana se queda sin conexión, tilda «Ajo» y lo destilda. Beto tilda «Ajo». Vuelve la conexión de Ana: los dos ven, sin recargar, la lista: Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g.
12. Ana se queda sin conexión, toca «Este mes» y tilda «Lechuga 1». Toca «Esta semana»: «Lechuga 1» está sin tildar. Vuelve la conexión. Beto toca «Este mes»: ve «✓ Lechuga 1».

## Flujo 8: un corte sin aviso y un tilde rechazado

1. Ana y Beto en «Casa». Ana agrega la receta «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g), Ajo, y la agrega en el almuerzo del 17 de diciembre de 2026. Ana y Beto abren Compras. Ana tilda «Ajo»: ve la lista: Cebolla 300 g; Zapallo 1 kg; ✓ Ajo.
2. Ana tiene un corte sin aviso. Tilda «Cebolla 300 g» y destilda «Ajo»: ve la lista: Ajo; Zapallo 1 kg; ✓ Cebolla 300 g, sin ningún aviso de falla.
3. Beto sigue viendo la lista: Cebolla 300 g; Zapallo 1 kg; ✓ Ajo.
4. Vuelve la señal y Ana recarga con conexión. Abre Compras: ve la lista: Ajo; Zapallo 1 kg; ✓ Cebolla 300 g. Beto, sin recargar, ve lo mismo.
5. Ana tiene un rechazo de tildes. Tilda «Zapallo 1 kg»: ve «Algo falló y no se cambió nada. Probá de nuevo.» y «Zapallo 1 kg» vuelve a estar sin tildar.
6. Con el rechazo todavía activo, Ana se queda sin conexión y tilda «Ajo»: lo ve tildado, sin aviso. Vuelve la conexión: ve «Algo falló y no se cambió nada. Probá de nuevo.» y la lista: Ajo; Zapallo 1 kg; ✓ Cebolla 300 g. Termina el rechazo. Beto ve la misma lista.

## Flujo 9: links de invitación sin conexión

1. Ana y Beto en «Casa». Caro entra, crea «Oficina» y copia el link. Ana copia el link de «Casa». Dani abre la app con conexión, sin entrar.
2. Ana se queda sin conexión y abre el link de «Oficina»: ve la pestaña Calendario con el aviso de arriba y ninguna pregunta.
3. Vuelve la conexión. Sin recargar, no aparece ninguna pregunta; Ana sigue en «Casa».
4. Ana abre el link de «Oficina» con conexión: ve «Vas a dejar «Casa» y pasar a «Oficina». ¿Seguro?». Cancela: sigue en «Casa».
5. Dani se queda sin conexión y abre el link de «Casa»: ve la pantalla de entrada, sin aviso arriba. Entra: ve «No se pudo entrar. Probá de nuevo.».
6. Vuelve la conexión. Dani entra: ve la pantalla de «Casa», con Ana, Beto y Dani.

## Flujo 10: cerrar sesión sin conexión y otra cuenta en el mismo navegador

1. Ana y Beto en «Casa». Ana agrega la receta «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g), Ajo, y la agrega en el almuerzo del 17 de diciembre de 2026.
2. Caro entra, crea «Oficina» y recarga. Agrega la receta «Pan de ajo»: Pan (1), Ajo, y la agrega en el almuerzo del 17 de diciembre de 2026.
3. Ana abre Compras y se queda sin conexión. Tilda «Ajo». Toca el botón «Casa» del encabezado y «Cerrar sesión»: ve la pantalla de entrada.
4. Ana, sin conexión, recarga: ve la pantalla de entrada, sin aviso arriba.
5. Vuelve la conexión. En el navegador de Ana entra Caro: ve la pestaña Calendario de «Oficina». Caro espera a que la app quede lista y se queda sin conexión.
6. Sin conexión, en el navegador de Ana, Caro abre Compras: ve la lista: Ajo; Pan 1, sin tildados. Toca «Recetas»: ve solo «Pan de ajo». Toca el botón del encabezado: ve «Oficina», con Caro. No aparece nada de «Casa».
7. Vuelve la conexión. Caro toca «Cerrar sesión». Ana entra en su navegador y abre Compras: ve la lista: Ajo; Cebolla 300 g; Zapallo 1 kg, sin tildados. Beto ve lo mismo.

## Flujo 11: a quien sacan sin conexión

1. Ana y Beto en «Casa». Ana agrega la receta «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g), Ajo, y la agrega en el almuerzo del 17 de diciembre de 2026.
2. Beto abre Compras, se queda sin conexión y tilda «Ajo».
3. Ana toca el botón «Casa» del encabezado, toca «Sacar» junto a Beto y confirma.
4. Beto, sin conexión, sigue viendo la pestaña Compras con la lista: Cebolla 300 g; Zapallo 1 kg; ✓ Ajo y el aviso de arriba.
5. Vuelve la conexión de Beto. Sin recargar, ve la pantalla sin grupo con «Ya no estás en el grupo «Casa».», sin «Algo falló y no se cambió nada. Probá de nuevo.».
6. Ana abre Compras: ve la lista: Ajo; Cebolla 300 g; Zapallo 1 kg, sin tildados.
7. Ana copia el link nuevo y Beto lo abre: ve la pantalla de «Casa». Abre Compras: ve la lista: Ajo; Cebolla 300 g; Zapallo 1 kg, sin tildados.

## Flujo 12: pasar a otro grupo

1. Ana y Beto en «Casa». Ana agrega la receta «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g), Ajo, y la agrega en el almuerzo del 17 de diciembre de 2026. Caro entra, crea «Oficina», recarga, agrega la receta «Pan de ajo»: Pan (1), Ajo, la agrega en el almuerzo del 17 de diciembre de 2026 y copia el link.
2. Ana abre Compras, se queda sin conexión, tilda «Ajo» y cierra la app.
3. En el segundo navegador de Ana, con conexión, Ana entra, abre el link de «Oficina» y confirma: ve «Oficina», con Caro y Ana.
4. En el primer navegador de Ana vuelve la conexión. Ana abre la app: ve la pestaña Calendario con «Pan de ajo» en el almuerzo del 17. Abre Compras: ve la lista: Ajo; Pan 1, sin tildados. Caro ve lo mismo. Beto ve la lista: Ajo; Cebolla 300 g; Zapallo 1 kg, sin tildados.
5. En el primer navegador, Ana se queda sin conexión y recarga. Toca «Recetas»: ve solo «Pan de ajo». Toca el botón del encabezado: ve «Oficina». No aparece nada de «Casa».
6. Beto abre el link de «Oficina»: ve la pregunta y el aviso de que es la última persona de «Casa». Confirma: ve «Oficina». Toca «Calendario»: ve «Pan de ajo» en el almuerzo del 17, y espera a que lleguen los datos. Se queda sin conexión y recarga: ve la pestaña Calendario con «Pan de ajo» en el almuerzo del 17; en «Recetas», solo «Pan de ajo». No aparece nada de «Casa».

## Flujo 13: al volver la conexión con la app abierta

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g); y «Tortilla»: Huevos (3), Papa (1 kg). Agrega «Tarta de zapallo» en el almuerzo del 17 de diciembre de 2026 y toca «Calendario» hasta ver el mes. Caro entra y no crea ningún grupo.
2. Ana se queda sin conexión.
3. Beto agrega «Tortilla» en la cena del 17 de diciembre de 2026, agrega la receta «Milanesas» y toca «Nuevo link» en la pantalla del grupo. Copia el link nuevo y Caro lo abre: queda en «Casa».
4. Ana sigue sin ver nada de eso: el 17 tiene solo «Tarta de zapallo».
5. Vuelve la conexión de Ana. Sin recargar: el aviso de arriba desaparece y el 17 muestra «Tortilla» en la cena. Ana toca «Recetas»: ve «Milanesas», «Tarta de zapallo» y «Tortilla». Abre Compras: ve la lista: Cebolla 300 g; Huevos 3; Papa 1 kg; Zapallo 1 kg. Toca el botón «Casa»: ve Ana, Beto y Caro, y el link nuevo.

## Flujo 14: una conexión lenta

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo» y «Tortilla», sin ingredientes, y agrega «Tarta de zapallo» en el almuerzo del 17 de diciembre de 2026. Ana recarga con conexión y cierra la app.
2. Beto agrega «Tortilla» en la cena del 17 de diciembre de 2026.
3. Ana tiene una conexión lenta y abre la app. En menos de 2 segundos ve la pestaña Calendario con «Tarta de zapallo» en el almuerzo del 17 y nada en la cena, sin «Cargando…» y sin el aviso de arriba.
4. Sin recargar y sin ningún aviso, el 17 pasa a mostrar «Tortilla» en la cena.
5. Con la conexión lenta, Ana agrega «Tortilla» en el almuerzo del 18 de diciembre de 2026. Mientras espera la respuesta no puede volver a tocar el resultado ni sale ningún aviso; cuando llega, «Tortilla» queda en el almuerzo del 18. Beto, al abrir el día, ve lo mismo.

## Aparte: instalar la app

En modo qa no hace falta instalarla. Esto lo prueba una persona, una vez, en la app publicada. No va en el script.

1. En Chrome de escritorio y en Chrome de Android, el menú del navegador ofrece «Instalar» (o «Agregar a pantalla de inicio»). En el iPhone, Safari ofrece «Agregar a pantalla de inicio».
2. La app instalada se abre en su propia ventana, con el ícono y el nombre «Menú», y funciona igual que en la pestaña.
3. Después de abrirla una vez con conexión, en modo avión, la app instalada se abre y muestra lo último que se cargó, con el aviso de arriba.

## Aparte: versión nueva

Esto lo prueba una persona al publicar una versión nueva. No va en el script.

1. Con la app abierta en la versión anterior, se publica la nueva. La app no se recarga sola ni muestra ningún aviso o botón de versión.
2. Se cierran todas las pestañas o ventanas de la app y se abre de nuevo con conexión: se usa la versión nueva.
3. En modo avión, la app se abre en la versión nueva y muestra lo que se había cargado antes, incluidos los tildes pendientes.
