# QA: compras

Todo se hace y se comprueba desde la pantalla, contra la app en modo qa.

## Preparación

- Cada flujo empieza con la base limpia: ninguna persona tiene grupo ni sesión abierta.
- Personas de prueba: **Ana**, **Beto**, **Caro** y **Dani**. Cada una usa su propio navegador, con su propia sesión.
- «Hoy es D» quiere decir: antes de abrir la app, el reloj simulado del navegador de esa persona se fija en el día D a las 12:00, hora local. El reloj simulado es la facilidad del navegador para fijar la fecha y la hora (en el script, el reloj de Playwright). Salvo que el paso diga otra cosa, en todos los navegadores hoy es el jueves 17 de diciembre de 2026, y «Esta semana» va del domingo 13 al sábado 19 de diciembre.
- «Cambia el reloj a D y recarga» quiere decir: con la app abierta, el reloj simulado de ese navegador pasa al día D a las 12:00 y después se recarga la página. La app no se recarga sola.
- Pantalla angosta es una ventana de 390 × 844, tamaño de celular: la barra de navegación queda fija abajo. Pantalla ancha es una ventana de 1280 × 800: las pestañas van en el encabezado fijo arriba y no hay barra abajo. Salvo que el paso diga otra cosa, la pantalla es angosta.
- «Entra» quiere decir: en la pantalla de entrada, completar el mail y la contraseña de prueba y confirmar. Ese formulario existe solo en modo qa.
- «Ana crea «Casa»» quiere decir: Ana entra, crea «Casa» y recarga. Queda en la pestaña Calendario, en «Diciembre 2026».
- «Ana y Beto en «Casa»» quiere decir: Ana entra y crea «Casa», copia el link y Beto, después de entrar, lo abre. Los dos recargan y quedan en la pestaña Calendario, en «Diciembre 2026».
- Un ingrediente se escribe «nombre (cantidad unidad)»: en «Zapallo (1 kg)» el nombre es «Zapallo», la cantidad «1» y la unidad «kg»; en «Lechuga (1)» no hay unidad; en «Perejil (atado)» no hay cantidad; en «Ajo» no hay ni cantidad ni unidad.
- «Agrega la receta X: I» quiere decir: toca «Recetas» en la barra de navegación, toca «+», escribe X en el nombre, carga cada ingrediente de I en su propia fila, en ese orden, con su nombre, cantidad y unidad (lo que no tiene queda vacío), escribe las porciones si el paso las dice, y toca «Guardar».
- «Edita X» quiere decir: toca «Recetas» en la barra de navegación, toca X en la lista y toca «Editar». El paso dice qué cambiar; después se toca «Guardar».
- «Abre el día D» quiere decir: toca «Calendario» en la barra de navegación. La pestaña Calendario recuerda el detalle del día que quedó abierto: si se ve el detalle de un día, toca el botón para volver hasta ver el mes. Después toca ◀ o ▶ hasta que el título sea el mes de D, y toca el día D. Se abre su detalle.
- «Agrega R en el almuerzo del D» quiere decir: abre el día D, toca el buscador del almuerzo, escribe R y toca el resultado R. Queda en el detalle de D. Lo mismo con la cena.
- «Quita R del almuerzo del D» quiere decir: abre el día D y toca la cruz de R en el almuerzo. Lo mismo con la cena.
- «Escribe N en Personas del almuerzo del D» quiere decir: abre el día D, escribe N en el campo «Personas» del almuerzo y toca un lugar vacío del detalle, fuera de cualquier campo. Lo mismo con la cena.
- «Abre Compras» quiere decir: toca «Compras» en la barra de navegación. Mientras la app sigue abierta, la pestaña Compras muestra el último rango que se eligió; después de recargar muestra «Esta semana».
- «Elige las fechas del D1 al D2» quiere decir: en la pestaña Compras toca «Elegir fechas», elige D1 como fecha de inicio y D2 como fecha de fin.
- «Ve la lista: A; B; ✓ C» quiere decir: la lista de compras tiene exactamente esos ítems, de arriba abajo en ese orden, y cada ítem muestra exactamente ese texto (nombre, cantidad, unidad y «y más»). Los que llevan «✓» están tildados y se ven tachados; los demás están sin tildar y no se ven tachados. Ningún ítem muestra de qué recetas viene.
- «Tilda X» quiere decir: en la pestaña Compras toca el tilde del ítem sin tildar X. «Destilda X» es tocar el tilde del ítem tildado X.
- «Sin recargar» quiere decir que nadie toca ese navegador: el cambio tiene que aparecer solo, en menos de 10 segundos. El primer cambio sin recargar después de arrancar Supabase local puede tardar hasta 40 segundos, porque Realtime arranca en frío.
- «Rechazo de tildes» quiere decir: el navegador contesta con un error a los pedidos que guardan tildes (en el script, `route` que contesta 500 a `rpc/tildar_item` y `rpc/destildar_item`). «Termina el rechazo» es quitarlo. Sin conexión, en cambio, tildar no falla: queda para mandarse después (`qa/sin-conexion.md`).

## Flujo 1: la pestaña Compras y sus rangos

1. Ana crea «Casa». La barra de navegación, fija abajo, muestra tres pestañas, de izquierda a derecha: «Calendario», marcada como la activa, «Recetas» y «Compras».
2. Ana abre Compras. «Compras» queda marcada como la pestaña activa. Ve los rangos «Esta semana», «Semana que viene», «Este mes» y «Elegir fechas», con «Esta semana» elegido; las fechas «Del 13 al 19 de diciembre»; y «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.».
3. Ana toca «Semana que viene»: ve «Del 20 al 26 de diciembre». Toca «Este mes»: ve «Del 1 al 31 de diciembre». Toca «Esta semana»: ve «Del 13 al 19 de diciembre».
4. Ana elige las fechas del 13 de diciembre de 2026 al 13 de diciembre de 2026: ve «Del 13 al 13 de diciembre», sin ningún aviso.
5. Ana elige las fechas del 29 de noviembre de 2026 al 5 de diciembre de 2026: ve «Del 29 de noviembre al 5 de diciembre».
6. Ana elige las fechas del 27 de diciembre de 2026 al 2 de enero de 2027: ve «Del 27 de diciembre de 2026 al 2 de enero de 2027».
7. Ana elige las fechas del 1 de enero de 2020 al 31 de diciembre de 2030: ve «Del 1 de enero de 2020 al 31 de diciembre de 2030», sin ningún aviso.
8. Ana elige las fechas del 18 de diciembre de 2026 al 17 de diciembre de 2026: ve «La fecha de fin no puede ser anterior a la de inicio.» y no ve ninguna lista de ítems.
9. Ana elige las fechas del 1 de noviembre de 2026 al 5 de noviembre de 2026: ve «Del 1 al 5 de noviembre». Toca «Calendario» y después «Compras»: sigue elegido «Elegir fechas», con «Del 1 al 5 de noviembre».
10. Ana toca «Este mes». Toca «Recetas» y después «Compras»: sigue «Este mes», con «Del 1 al 31 de diciembre». Toca el botón «Casa» del encabezado y después «Compras»: sigue «Este mes».
11. Ana recarga y abre Compras: ve «Esta semana» elegido, con «Del 13 al 19 de diciembre».
12. Ana agranda la ventana a pantalla ancha: «Calendario», «Recetas» y «Compras» están en el encabezado, arriba, en ese orden, y no hay barra abajo.

## Flujo 2: los días de cada rango y el reloj

1. Ana crea «Casa». Agrega la receta «Ensalada»: Lechuga (1).
2. Ana agrega «Ensalada» en el almuerzo del 12 de diciembre de 2026, en el almuerzo del 13 de diciembre de 2026, en el almuerzo y en la cena del 17 de diciembre de 2026, en la cena del 19 de diciembre de 2026, en el almuerzo del 20 de diciembre de 2026, en la cena del 31 de diciembre de 2026 y en el almuerzo del 1 de enero de 2027.
3. Ana abre Compras: ve «Del 13 al 19 de diciembre» y la lista: Lechuga 4. Los días que ya pasaron, el 13, cuentan completos.
4. Ana toca «Semana que viene»: ve la lista: Lechuga 1. Toca «Este mes»: ve la lista: Lechuga 7.
5. Ana cambia el reloj a 19 de diciembre de 2026 y recarga. Abre Compras: ve «Del 13 al 19 de diciembre» y la lista: Lechuga 4, igual que el jueves.
6. Ana cambia el reloj a 20 de diciembre de 2026 y recarga. Abre Compras: ve «Del 20 al 26 de diciembre» y la lista: Lechuga 1. Toca «Semana que viene»: ve «Del 27 de diciembre de 2026 al 2 de enero de 2027» y la lista: Lechuga 2. Toca «Este mes»: ve «Del 1 al 31 de diciembre» y la lista: Lechuga 7.
7. Ana cambia el reloj a 12 de diciembre de 2026 y recarga. Abre Compras: ve «Del 6 al 12 de diciembre» y la lista: Lechuga 1.
8. Ana elige las fechas del 1 de enero de 2020 al 31 de diciembre de 2030: ve la lista: Lechuga 8.

## Flujo 3: qué entra en la lista

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo»: Zapallo (1 kg), Queso (200 g); «Ensalada»: Lechuga (1), Tomate (2); «Agua», sin ingredientes; y «Tarta de cebolla»: Cebolla (2), Queso (100 g), Cebolla (1).
2. Ana abre Compras: ve «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.» y ningún ítem.
3. Ana agrega «Agua» en el almuerzo del 17 de diciembre de 2026. Abre Compras: ve «Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.» y ningún ítem.
4. Ana agrega «Tarta de zapallo» en el almuerzo y en la cena del 14 de diciembre de 2026 y en el almuerzo del 18 de diciembre de 2026; «Ensalada» en la cena del 18 de diciembre de 2026; y «Ensalada» en el almuerzo del 12 de diciembre de 2026 y en el almuerzo del 20 de diciembre de 2026, fuera de esta semana.
5. Ana abre Compras: ve la lista: Lechuga 1; Queso 600 g; Tomate 2; Zapallo 3 kg.
6. Ana agrega «Tarta de cebolla» en la cena del 17 de diciembre de 2026. Abre Compras: ve la lista: Cebolla 3; Lechuga 1; Queso 700 g; Tomate 2; Zapallo 3 kg.
7. En la pestaña Compras no hay ninguna forma de agregar un ítem a mano, de quitar un ítem, de destildar todo, de compartir la lista ni de copiarla.
8. Ana toca «Este mes»: ve la lista: Cebolla 3; Lechuga 3; Queso 700 g; Tomate 6; Zapallo 3 kg.
9. Ana edita «Tarta de zapallo»: cambia la cantidad de «Zapallo» a «1,5». Abre Compras: sigue en «Este mes» y ve la lista: Cebolla 3; Lechuga 3; Queso 700 g; Tomate 6; Zapallo 4,5 kg.
10. Ana toca «Recetas», abre «Tarta de zapallo», toca «Borrar» y confirma. Abre Compras y toca «Esta semana»: ve la lista: Cebolla 3; Lechuga 1; Queso 100 g; Tomate 2.
11. Beto recarga y abre Compras: ve la misma lista.

## Flujo 4: cómo se juntan los ingredientes y en qué orden se ven

1. Ana crea «Casa». Agrega la receta «Tarta»: Limón (2), Azúcar (1 Taza), Lechuga (1), Huevo (1), Morrón (1), Harina (500 g), Leche (500 ml), Cebolla (300 g), Zapallo (1 kg), Eneldo (atado), ajo, Échalote (2).
2. Ana agrega la receta «Guiso»: limon (1), AZUCAR (2 taza), Lechuga (1), Huevos (2), Pimiento (1), Harina (1 kg), Leche (1 l), Cebolla (1), cebolla (2 kg).
3. Ana agrega «Tarta» y después «Guiso» en el almuerzo del 15 de diciembre de 2026.
4. Ana abre Compras: ve la lista: ajo; Azúcar 3 Taza; Cebolla 1; Cebolla 300 g; cebolla 2 kg; Échalote 2; Eneldo atado; Harina 500 g; Harina 1 kg; Huevo 1; Huevos 2; Leche 1 l; Leche 500 ml; Lechuga 2; Limón 3; Morrón 1; Pimiento 1; Zapallo 1 kg.

## Flujo 5: cantidades según las personas y cómo se ve cada ítem

1. Ana crea «Casa». Agrega la receta «Pollo al horno»: Pechuga de pollo (400 g), Sal (a gusto), con 4 porciones; y la receta «Ensalada»: Lechuga (1), Tomate (2), sin porciones.
2. Ana agrega «Pollo al horno» en el almuerzo del 17 de diciembre de 2026 y escribe 3 en Personas del almuerzo del 17 de diciembre de 2026. Agrega «Pollo al horno» en la cena del 18 de diciembre de 2026, sin Personas.
3. Ana abre Compras: ve la lista: Pechuga de pollo 700 g; Sal a gusto. Nada en la lista dice que una cantidad se ajustó.
4. Ana agrega «Ensalada» en el almuerzo del 17 de diciembre de 2026. Abre Compras: ve la lista: Lechuga 1; Pechuga de pollo 700 g; Sal a gusto; Tomate 2.
5. Ana escribe 8 en Personas de la cena del 18 de diciembre de 2026. Abre Compras: ve la lista: Lechuga 1; Pechuga de pollo 1100 g; Sal a gusto; Tomate 2.
6. Ana agrega la receta «Brotes»: Rúcula (1), con 3 porciones. Agrega «Brotes» en la cena del 16 de diciembre de 2026 y escribe 1 en Personas de la cena del 16 de diciembre de 2026. Abre Compras: el ítem de la rúcula es «Rúcula 0,33».
7. Ana agrega «Brotes» en el almuerzo y en la cena del 19 de diciembre de 2026, y escribe 1 en Personas del almuerzo y en Personas de la cena del 19 de diciembre de 2026. Abre Compras: el ítem es «Rúcula 1», no «Rúcula 0,99».
8. Ana agrega la receta «Aderezo»: Aceite (1 l), Vinagre (2,01 ml), Pimienta (0,01 g), con 8 porciones. Agrega «Aderezo» en el almuerzo del 16 de diciembre de 2026 y escribe 4 en Personas del almuerzo del 16 de diciembre de 2026.
9. Ana abre Compras: ve la lista: Aceite 0,5 l; Lechuga 1; Pechuga de pollo 1100 g; Pimienta 0,01 g; Rúcula 1; Sal a gusto; Tomate 2; Vinagre 1,01 ml.
10. Ana agrega la receta «Tortilla»: Huevos (3), Perejil (1 atado), Ajo; y la receta «Revuelto»: Huevos, Perejil (atado), Ajo. Agrega «Tortilla» en la cena del 13 de diciembre de 2026 y «Revuelto» en el almuerzo del 14 de diciembre de 2026.
11. Ana abre Compras: ve la lista: Aceite 0,5 l; Ajo; Huevos 3 y más; Lechuga 1; Pechuga de pollo 1100 g; Perejil 1 atado y más; Pimienta 0,01 g; Rúcula 1; Sal a gusto; Tomate 2; Vinagre 1,01 ml. «Ajo» aparece una sola vez.
12. Ana agrega la receta «Flan»: HUEVOS (4). Agrega «Flan» en el almuerzo del 13 de diciembre de 2026. Abre Compras: el ítem de los huevos es «HUEVOS 7 y más», escrito como en «Flan», que es la primera aparición de la semana.

## Flujo 6: tildar, destildar y para qué rango vale

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g), Huevos (2), Ajo; y «Ensalada»: Lechuga (1), Huevos, Ajo.
2. Ana agrega «Tarta de zapallo» en el almuerzo del 17 de diciembre de 2026, «Ensalada» en la cena del 17 de diciembre de 2026 y «Tarta de zapallo» en el almuerzo del 22 de diciembre de 2026.
3. Ana y Beto abren Compras. Los dos ven la lista: Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg. Cada ítem tiene su tilde, sin tildar.
4. Ana tilda «Zapallo 1 kg»: enseguida pasa al final de la lista, tachado. No sale ninguna pregunta ni aviso y no hay ningún botón «Guardar». Ana tilda «Cebolla 300 g»: ve la lista: Ajo; Huevos 2 y más; Lechuga 1; ✓ Cebolla 300 g; ✓ Zapallo 1 kg.
5. Ana destilda «Zapallo 1 kg»: vuelve a su lugar entre los sin tildar. Ve la lista: Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g.
6. Beto, sin recargar, ve la misma lista. En ninguna parte dice quién tildó un ítem ni cuándo.
7. Ana recarga y abre Compras: ve la lista: Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g.
8. Ana toca «Este mes»: ve la lista: Ajo; Cebolla 600 g; Huevos 4 y más; Lechuga 1; Zapallo 2 kg, sin ningún tildado.
9. Ana elige las fechas del 17 de diciembre de 2026 al 17 de diciembre de 2026: ve la lista: Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg, sin ningún tildado.
10. Ana elige las fechas del 13 de diciembre de 2026 al 19 de diciembre de 2026: ve la lista: Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g, igual que «Esta semana».
11. Ana toca «Semana que viene»: ve la lista: Ajo; Cebolla 300 g; Huevos 2; Zapallo 1 kg, sin ningún tildado. Tilda «Zapallo 1 kg»: ve la lista: Ajo; Cebolla 300 g; Huevos 2; ✓ Zapallo 1 kg.
12. Ana cambia el reloj a 19 de diciembre de 2026 y recarga. Abre Compras: ve «Del 13 al 19 de diciembre» y la lista: Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g.
13. Ana cambia el reloj a 20 de diciembre de 2026 y recarga. Abre Compras: ve «Del 20 al 26 de diciembre» y la lista: Ajo; Cebolla 300 g; Huevos 2; ✓ Zapallo 1 kg. Es el mismo rango que era «Semana que viene» el jueves y tiene sus tildes; el tilde de la cebolla de la semana anterior no está.
14. Ana elige las fechas del 13 de diciembre de 2026 al 19 de diciembre de 2026: ve la lista: Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g.

## Flujo 7: un ítem se destilda cuando cambia lo que se ve

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g), Huevos (2), Ajo; «Ensalada»: Lechuga (1), Huevos, Ajo; «Tortilla»: Huevos (3), Papa (1 kg); y «Pan de ajo»: Pan (1), Ajo (1).
2. Ana agrega «Tarta de zapallo» en el almuerzo del 17 de diciembre de 2026 y «Ensalada» en la cena del 17 de diciembre de 2026.
3. Ana abre Compras y tilda «Ajo», «Cebolla 300 g» y «Huevos 2 y más». Ve la lista: Lechuga 1; Zapallo 1 kg; ✓ Ajo; ✓ Cebolla 300 g; ✓ Huevos 2 y más.
4. Beto agrega «Tortilla» en el almuerzo del 19 de diciembre de 2026. Sin recargar, Ana ve la lista: Huevos 5 y más; Lechuga 1; Papa 1 kg; Zapallo 1 kg; ✓ Ajo; ✓ Cebolla 300 g. No sale ningún aviso.
5. Beto quita «Tortilla» del almuerzo del 19 de diciembre de 2026. Sin recargar, Ana ve la lista: Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo; ✓ Cebolla 300 g. Los huevos vuelven a la cantidad de antes, pero sin tildar.
6. Ana tilda «Lechuga 1». Ana agrega «Ensalada» en el almuerzo del 18 de diciembre de 2026. Abre Compras: sigue en «Esta semana» y ve la lista: Huevos 2 y más; Lechuga 2; Zapallo 1 kg; ✓ Ajo; ✓ Cebolla 300 g.
7. Ana quita «Ensalada» del almuerzo del 18 de diciembre de 2026. Abre Compras: ve la lista: Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo; ✓ Cebolla 300 g.
8. Ana tilda «Zapallo 1 kg». Beto edita «Tarta de zapallo»: escribe 2 en porciones. Sin recargar, Ana sigue viendo la lista: Huevos 2 y más; Lechuga 1; ✓ Ajo; ✓ Cebolla 300 g; ✓ Zapallo 1 kg, porque el almuerzo no tiene Personas.
9. Beto escribe 4 en Personas del almuerzo del 17 de diciembre de 2026. Sin recargar, Ana ve la lista: Cebolla 600 g; Huevos 4 y más; Lechuga 1; Zapallo 2 kg; ✓ Ajo.
10. Beto escribe 2 en Personas del almuerzo del 17 de diciembre de 2026. Sin recargar, Ana ve la lista: Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo.
11. Ana tilda «Cebolla 300 g» y «Zapallo 1 kg». Beto edita «Tarta de zapallo»: cambia la cantidad de «Zapallo» a «1,001» y el nombre «Cebolla» a «cebolla». Sin recargar, Ana ve la lista: Huevos 2 y más; Lechuga 1; ✓ Ajo; ✓ cebolla 300 g; ✓ Zapallo 1 kg. Los dos siguen tildados.
12. Ana tilda «Huevos 2 y más». Beto edita «Ensalada»: quita el ingrediente «Huevos». Sin recargar, Ana ve la lista: Huevos 2; Lechuga 1; ✓ Ajo; ✓ cebolla 300 g; ✓ Zapallo 1 kg.
13. Hasta acá «Ajo» siguió tildado. Beto agrega «Pan de ajo» en la cena del 18 de diciembre de 2026. Sin recargar, Ana ve la lista: Ajo 1 y más; Huevos 2; Lechuga 1; Pan 1; ✓ cebolla 300 g; ✓ Zapallo 1 kg. El ajo pasó a verse con cantidad y quedó sin tildar.
14. En todo el flujo no salió ningún aviso.

## Flujo 8: un ítem que desaparece y vuelve

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g), Huevos (2), Ajo; «Ensalada»: Lechuga (1), Huevos, Ajo; y «Ensalada grande»: Lechuga (2).
2. Ana agrega «Tarta de zapallo» en el almuerzo del 17 de diciembre de 2026 y «Ensalada» en la cena del 17 de diciembre de 2026.
3. Ana abre Compras y tilda «Lechuga 1»: ve la lista: Ajo; Cebolla 300 g; Huevos 2 y más; Zapallo 1 kg; ✓ Lechuga 1.
4. Beto quita «Ensalada» de la cena del 17 de diciembre de 2026. Sin recargar, Ana ve la lista: Ajo; Cebolla 300 g; Huevos 2; Zapallo 1 kg.
5. Beto agrega «Ensalada» en la cena del 18 de diciembre de 2026. Sin recargar, Ana ve la lista: Ajo; Cebolla 300 g; Huevos 2 y más; Zapallo 1 kg; ✓ Lechuga 1.
6. Beto quita «Ensalada» de la cena del 18 de diciembre de 2026 y agrega «Ensalada grande» en la cena del 18 de diciembre de 2026. Sin recargar, Ana ve la lista: Ajo; Cebolla 300 g; Huevos 2; Lechuga 2; Zapallo 1 kg.
7. Beto quita «Ensalada grande» de la cena del 18 de diciembre de 2026 y agrega «Ensalada» en la cena del 18 de diciembre de 2026. Sin recargar, Ana ve la lista: Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg, sin ningún tildado.

## Flujo 9: los cambios de otro miembro

1. Ana y Beto en «Casa». Ana agrega las recetas «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g), Huevos (2), Ajo; «Ensalada»: Lechuga (1), Huevos, Ajo; y «Tortilla»: Huevos (3), Papa (1 kg), con 2 porciones.
2. Ana agrega «Tarta de zapallo» en el almuerzo del 17 de diciembre de 2026 y «Ensalada» en la cena del 17 de diciembre de 2026. Abre Compras y se queda ahí.
3. Beto abre Compras y tilda «Cebolla 300 g». Sin recargar, Ana ve la lista: Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g. Beto destilda «Cebolla 300 g». Sin recargar, Ana ve la cebolla sin tildar.
4. Beto agrega «Tortilla» en el almuerzo del 18 de diciembre de 2026. Sin recargar, Ana ve la lista: Ajo; Cebolla 300 g; Huevos 5 y más; Lechuga 1; Papa 1 kg; Zapallo 1 kg.
5. Beto, que sigue en el detalle del 18, escribe 4 en Personas del almuerzo y toca afuera. Sin recargar, Ana ve la lista: Ajo; Cebolla 300 g; Huevos 8 y más; Lechuga 1; Papa 2 kg; Zapallo 1 kg.
6. Beto quita «Tarta de zapallo» del almuerzo del 17 de diciembre de 2026. Sin recargar, Ana ve la lista: Ajo; Huevos 6 y más; Lechuga 1; Papa 2 kg.
7. Beto edita «Ensalada»: cambia el nombre del ingrediente «Lechuga» a «Rúcula» y su unidad a «atado». Sin recargar, Ana ve la lista: Ajo; Huevos 6 y más; Papa 2 kg; Rúcula 1 atado.
8. Beto toca «Recetas», abre «Tortilla», toca «Borrar» y confirma. Sin recargar, Ana ve la lista: Ajo; Huevos; Rúcula 1 atado.
9. En ningún momento la lista dice quién tildó o cambió algo, ni cuándo.

## Flujo 10: quien no es del grupo, salir y borrar el grupo

1. Ana y Beto en «Casa». Ana agrega la receta «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g). La agrega en el almuerzo del 17 de diciembre de 2026, abre Compras y tilda «Cebolla 300 g».
2. Caro crea «Oficina». Abre Compras: ve «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.», sin ningún ítem de «Casa».
3. Dani entra y no crea ningún grupo: ve la pantalla sin grupo, sin barra de navegación ni pestaña Compras.
4. Ana toca el botón «Casa» del encabezado, toca «Salir del grupo» y confirma: ve la pantalla sin grupo, sin pestaña Compras.
5. Beto recarga y abre Compras: ve la lista: Zapallo 1 kg; ✓ Cebolla 300 g.
6. Beto toca el botón «Casa» del encabezado y toca «Salir del grupo»: ve el aviso «Sos la última persona de «Casa». Si salís, «Casa» y todo lo cargado se borran y no se pueden recuperar.». Confirma: ve la pantalla sin grupo.
7. Beto crea un grupo nuevo, «Casa», y recarga. Abre Compras: ve «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.». Agrega la receta «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g), y la agrega en el almuerzo del 17 de diciembre de 2026. Abre Compras: ve la lista: Cebolla 300 g; Zapallo 1 kg, sin ningún tildado.

## Flujo 11: si el tilde es rechazado, no cambia nada

1. Ana y Beto en «Casa». Ana agrega la receta «Tarta de zapallo»: Zapallo (1 kg), Cebolla (300 g), Ajo. La agrega en el almuerzo del 17 de diciembre de 2026, abre Compras y tilda «Ajo»: ve la lista: Cebolla 300 g; Zapallo 1 kg; ✓ Ajo.
2. Ana tiene un rechazo de tildes. Tilda «Cebolla 300 g»: ve un aviso de que no se pudo hacer, y la lista sigue: Cebolla 300 g; Zapallo 1 kg; ✓ Ajo.
3. Con el rechazo, Ana destilda «Ajo»: el mismo aviso, y «Ajo» sigue tildado.
4. Termina el rechazo y Ana recarga. Abre Compras: ve la lista: Cebolla 300 g; Zapallo 1 kg; ✓ Ajo. Beto recarga y abre Compras: ve lo mismo.
