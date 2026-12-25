# QA: recetas

Todo se hace y se comprueba desde la pantalla, en tamaño de celular y contra la app en modo qa.

## Preparación

- Cada flujo empieza con la base limpia: ninguna persona tiene grupo ni sesión abierta.
- Personas de prueba: **Ana**, **Beto**, **Caro** y **Dani**. Cada una usa su propio celular: un navegador con su propia sesión.
- «Entra» quiere decir: en la pantalla de entrada, completar el mail y la contraseña de prueba y confirmar. Ese formulario existe solo en modo qa.
- «Ana y Beto en «Casa»» quiere decir: Ana entra y crea «Casa», copia el link y Beto, después de entrar, lo abre. Los dos recargan, ven la pestaña Calendario y tocan «Recetas» en la barra de navegación: quedan en la pestaña Recetas.
- «Agrega la receta X» quiere decir: en la pestaña Recetas toca «+», escribe X en el nombre y toca «Guardar».
- «Sin recargar» quiere decir que nadie toca ese celular: el cambio tiene que aparecer solo, en menos de 10 segundos. El primer cambio sin recargar después de arrancar Supabase local puede tardar hasta 40 segundos, porque Realtime arranca en frío.
- «Toca «Editar» en X» quiere decir: abre X desde la lista y toca «Editar».
- «Sin conexión» es el modo sin conexión del navegador.
- «Corte sin aviso» quiere decir: el navegador bloquea los pedidos a Supabase sin pasar a modo sin conexión (en DevTools, bloquear los pedidos al dominio de Supabase; en el script, `route` que aborta los pedidos HTTP a Supabase). La app cree que tiene conexión y lo que manda falla. «Vuelve la señal» es quitar el bloqueo. Con el modo sin conexión, en cambio, la app sabe que no hay conexión y apaga lo que cambia algo (`qa/sin-conexion.md`).
- «·» es un espacio. Los textos largos se escriben con una sola letra repetida: «81 letras» es «a» 81 veces.
- Ningún paso necesita cambiar la hora.

## Flujo 1: la pestaña Recetas y el encabezado

1. Ana entra y crea «Casa». Ve la pantalla del grupo, como antes.
2. Ana recarga. Ve la pestaña Calendario (`qa/calendario.md`), no la pestaña Recetas.
3. La barra de navegación (fija abajo en celular) muestra tres pestañas, de izquierda a derecha: «Calendario», «Recetas» y «Compras».
4. Ana toca «Recetas». Ve la pestaña Recetas, con el buscador, «Todavía no hay recetas. Tocá + para agregar la primera.» y el botón «+».
5. Ana toca el grupo en el encabezado. Ve la pantalla de «Casa», con ella como miembro y el link. Toca «Recetas» en la barra y vuelve a la pestaña Recetas.
6. Ana copia el link. Beto entra y lo abre. Ve la pantalla de «Casa», no una pestaña.
7. Beto recarga. Ve la pestaña Calendario. Toca «Recetas»: ve la pestaña Recetas, con «Todavía no hay recetas. Tocá + para agregar la primera.».
8. Ana cierra la app y la abre en otra pestaña del navegador. Ve la pestaña Calendario sin volver a entrar.

## Flujo 2: agregar una receta completa

1. Ana y Beto en «Casa». Ana toca «+». Ve el formulario vacío, con «Guardar» y «Cancelar».
2. Escribe «··Tarta de zapallo··» en el nombre.
3. Carga cinco ingredientes, en este orden: «··Zapallo··» con cantidad «1.5» y unidad «kg»; «Cebolla» con cantidad «2» y sin unidad; «Sal» sin cantidad y con unidad «a gusto»; «Pimienta» sin cantidad ni unidad; «Cebolla» otra vez, con cantidad «0,5» y unidad «taza».
4. Deja una fila de ingrediente vacía entre «Pimienta» y la segunda «Cebolla».
5. Escribe «4» en porciones, «45» en carbohidratos por porción y «··Al horno 40 minutos··» en la nota. Toca «Guardar».
6. Ve la receta «Tarta de zapallo», sin espacios, con los ingredientes en el orden en que los cargó: Zapallo 1,5 kg; Cebolla 2; Sal a gusto; Pimienta; Cebolla 0,5 taza. No aparece la fila vacía. Ve «Rinde 4 porciones», 45 de carbohidratos por porción, la nota «Al horno 40 minutos» y los botones «Editar» y «Borrar».
7. En ninguna parte de la receta dice quién la cargó ni cuándo.
8. Ana vuelve a la lista. Ve solo el nombre «Tarta de zapallo», sin ingredientes ni nota.
9. Ana agrega la receta «Ensalada». Ve la receta con el nombre y nada más: sin ingredientes, sin «Rinde», sin carbohidratos por porción y sin nota.
10. Beto, sin recargar, ve «Ensalada» y «Tarta de zapallo» en su lista, en ese orden.
11. Ana agrega «Pan casero» con «1» en porciones y «3000» en carbohidratos por porción. Se guarda, ve «Rinde 1 porción», en singular, y no sale ningún aviso ni pregunta sobre los carbohidratos.
12. Ana toca «Editar» en «Pan casero», pone «50» en porciones y guarda. Ve «Rinde 50 porciones».

## Flujo 3: errores al guardar

1. Ana y Beto en «Casa». Ana toca «+», escribe «Pan casero» en el nombre y carga «Harina» con cantidad «500» y unidad «gramos».
2. Ana prueba, uno por uno, cada valor de esta tabla en su campo, toca «Guardar» y vuelve a poner el valor bueno antes del siguiente. Cada vez ve un error en ese campo, sigue en el formulario y la receta no aparece en la lista de Beto. En las filas de largo, si el campo no deja escribir más del máximo, también está bien.

| Campo | Valor |
|---|---|
| Nombre | vacío |
| Nombre | «···» |
| Nombre | 81 letras (con 80 se guarda: ver el paso 4) |
| Nombre del ingrediente | 61 letras |
| Cantidad | «0», «-2» y «mucho» |
| Unidad | 21 letras |
| Porciones | «0», «51», «60», «1,5», «-4» y «muchas» |
| Carbohidratos por porción | «-1», «12,5» y «muchos» |
| Nota | 1001 letras |

3. Ana borra «Harina» del nombre del ingrediente y deja «500 gramos». Toca «Guardar»: ve un error en el nombre del ingrediente. Repite dejando solo la unidad «gramos»: el mismo error.
4. Ana pone «··» + 80 letras + «··» en el nombre, «··» + 60 letras + «··» en el nombre del ingrediente, 20 letras en la unidad y 1000 letras en la nota, y toca «Guardar». Se guarda y ve la receta con el nombre de 80 letras, sin los espacios.
5. Ana toca «+», escribe «Limonada», toca «Cancelar». Ve la pregunta «¿Descartar los cambios?». Cancela: sigue en el formulario con «Limonada» escrito.
6. Toca «Cancelar» otra vez y confirma. Vuelve a la lista y no hay ninguna «Limonada».
7. Toca «+» y enseguida «Cancelar». Vuelve a la lista sin ninguna pregunta.

## Flujo 4: nombre único

1. Ana y Beto en «Casa». Ana agrega «Tarta de zapallo» y «Limonada».
2. Ana agrega «tarta de zapállo·». Ve «Ya hay una receta «Tarta de zapallo».» y la lista sigue con dos recetas.
3. Repite con «··TARTA DE ZAPALLO»: el mismo mensaje.
4. Ana abre «Tarta de zapallo», toca «Editar», cambia el nombre a «Tarta de Zapállo··» y guarda. Ve la receta «Tarta de Zapállo». La lista sigue con dos recetas.
5. Ana abre «Limonada», toca «Editar», cambia el nombre a «tarta de zapallo» y guarda. Ve «Ya hay una receta «Tarta de Zapállo».». Cancela y descarta: «Limonada» sigue igual.
6. Ana y Beto tocan «+» y escriben, Ana «Guiso de lentejas» y Beto «guiso de lentejas». Ana toca «Guardar» y, después, Beto. Ana ve su receta; Beto ve «Ya hay una receta «Guiso de lentejas».». En la lista hay un solo guiso.
7. Caro entra, crea «Oficina» y agrega «Tarta de zapallo». Se guarda sin error.

## Flujo 5: lista y buscador

1. Ana y Beto en «Casa». Ana agrega, en este orden: «Tarta de zapallo», «ensalada César», «Arroz con leche», «Éclair de chocolate» y «limonada».
2. La lista muestra: Arroz con leche, Éclair de chocolate, ensalada César, limonada, Tarta de zapallo.
3. Ana edita «limonada»: le carga «Limón» con cantidad «4» y «Azúcar» con unidad «taza». Edita «Tarta de zapallo»: le carga «Queso» con cantidad «200» y unidad «gramos», 6 porciones, 30 de carbohidratos por porción y la nota «Con masa casera». Agrega «Pollo al limón».
4. En el buscador escribe «l», «li», «lim», «limo», «limon», letra por letra. La lista se achica mientras escribe, sin tocar ningún botón. Con «limon» quedan limonada y Pollo al limón, en ese orden y solo con el nombre.
5. Borra el buscador y escribe «LIMÓN»: el mismo resultado.
6. Prueba «queso» y «casera»: aparece solo Tarta de zapallo. Prueba «ada»: aparecen ensalada César y limonada, en ese orden.
7. Prueba «taza», «gramos», «200», «6», «porciones» y «30». Cada vez ve «No hay recetas con «taza».», con el texto que escribió.
8. Borra el buscador. Vuelven a verse las seis recetas.
9. Toca «Tarta de zapallo». Ve todos sus datos y los botones «Editar» y «Borrar».

## Flujo 6: sugerencias

1. Ana y Beto en «Casa». Ana agrega «Limonada» con «Limón» 4, «Azúcar» 1 taza y «Agua» 1 litro, y «Tarta de zapallo» con «Zapallo» 1 kg, «Queso crema» 200 gramos, «Cebolla de verdeo» 2 tallos y «Sal» a gusto.
2. Ana toca «+» y escribe «LIMON» en el nombre del primer ingrediente. Ve la sugerencia «Limón». Escribe «al»: ve «Zapallo» y «Sal». Escribe «taza»: no ve sugerencias.
3. En la unidad escribe «ta»: ve «taza» y «tallos». Escribe «lim»: no ve sugerencias.
4. En el nombre del ingrediente escribe «queso» y elige «Queso crema»: el campo dice «Queso crema». En la unidad escribe «TA» y elige «taza»: el campo dice «taza».
5. En otra fila escribe «Queso»: ve la sugerencia «Queso crema» y no la elige; completa «Queso rallado» y la sugerencia desaparece. Guarda con el nombre «Ensalada»: el ingrediente queda «Queso rallado».
6. Beto agrega «Pollo al limón» con «limon» 2. Ana toca «+» y escribe «limo»: ve una sola sugerencia, «Limón» o «limon».
7. Beto borra «Tarta de zapallo». Ana toca «+»: «al» sugiere solo «Queso rallado» (de «Ensalada»), ya no «Zapallo» ni «Sal», y «ta» en la unidad sugiere solo «taza».

## Flujo 7: editar

1. Ana y Beto en «Casa». Ana agrega «Tarta de zapallo» con «Zapallo» 1 kg, «Cebolla» 2 y «Sal» a gusto, 4 porciones, 45 de carbohidratos por porción y la nota «Al horno 40 minutos».
2. Ana toca «Editar». Ve los datos cargados. No hay forma de mover un ingrediente de lugar.
3. Quita «Cebolla», agrega «Queso» 200 gramos y cambia «Zapallo» a 1.5 kg. Guarda. Ve la receta con Zapallo 1,5 kg; Sal a gusto; Queso 200 gramos.
4. Toca «Editar» y cambia las porciones a «8». Guarda. Ve «Rinde 8 porciones»; las cantidades de los ingredientes y los 45 de carbohidratos por porción siguen iguales.
5. Toca «Editar», borra las porciones y los carbohidratos por porción y deja la nota con «···». Guarda. No ve «Rinde», ni carbohidratos por porción, ni nota.
6. Toca «Editar» y «Cancelar» sin cambiar nada. Vuelve a la receta sin ninguna pregunta.
7. Toca «Editar», escribe «-1» en carbohidratos por porción y guarda. Ve un error y la receta no cambia. Repite con «1,5» en porciones: el mismo resultado, con el error en porciones.

## Flujo 8: borrar

1. Ana y Beto en «Casa». Ana agrega «Limonada» y «Tarta de zapallo».
2. Ana abre «Tarta de zapallo» y toca «Borrar». Ve «¿Borrar «Tarta de zapallo»? También se quita de los días del calendario donde está. No se puede deshacer.»
3. Cancela. Sigue en la receta, que no cambió.
4. Toca «Borrar» otra vez y confirma. Vuelve a la lista, que tiene solo «Limonada». Beto, sin recargar, también.

## Flujo 9: cambios de otro miembro

1. Ana y Beto en «Casa». Ana agrega «Limonada» y «Tarta de zapallo» con «Zapallo» 1 kg y «Cebolla» 2, 4 porciones, 30 de carbohidratos por porción y la nota «Al horno 40 minutos». Ana se queda en la lista.
2. Beto agrega «Ensalada». Sin recargar, aparece en la lista de Ana, en orden.
3. Beto cambia el nombre de «Limonada» a «Limonada de menta». Sin recargar, la lista de Ana cambia.
4. Ana abre «Tarta de zapallo» y no toca nada. Beto toca «Editar» en «Tarta de zapallo», cambia el nombre a «Tarta de calabaza», cambia «Cebolla» a «Cebolla morada» con cantidad 3, pone 6 porciones, 28 de carbohidratos por porción y la nota «Al horno 30 minutos», y guarda. Sin recargar, Ana ve todo eso junto: «Tarta de calabaza», Zapallo 1 kg; Cebolla morada 3, «Rinde 6 porciones», 28 y «Al horno 30 minutos».
5. Ana toca «Editar» en «Tarta de calabaza» y escribe algo en la nota sin guardar. Beto borra «Tarta de calabaza». Sin recargar, Ana vuelve a la lista con el aviso «Esta receta se borró.» y la receta no está.
6. Ana abre «Ensalada». Beto la borra. Sin recargar, Ana vuelve a la lista con «Esta receta se borró.».

## Flujo 10: quien no es del grupo

1. Ana y Beto en «Casa». Ana agrega «Limonada».
2. Caro entra y crea «Oficina». Recarga: ve la pestaña Calendario. Toca «Recetas»: ve «Todavía no hay recetas. Tocá + para agregar la primera.». Busca «limo»: no ve «Limonada» y sigue viendo «Todavía no hay recetas. Tocá + para agregar la primera.».
3. Dani entra y no crea ningún grupo. Ve la pantalla sin grupo, sin barra de navegación: no hay pestaña Calendario, Recetas ni Compras.
4. Beto, que no creó «Casa», agrega «Tarta de zapallo», edita «Limonada» y borra «Tarta de zapallo»: todo se guarda igual que para Ana.

## Flujo 11: si falla, no cambia nada

1. Ana y Beto en «Casa». Ana agrega «Limonada».
2. Ana toca «+», escribe «Tarta de zapallo», tiene un corte sin aviso y toca «Guardar». Ve un aviso de que no se pudo hacer.
3. Con el corte, abre «Limonada», toca «Editar», cambia el nombre a «Jugo» y guarda: el mismo aviso. Toca «Borrar» y confirma: el mismo aviso.
4. Vuelve la señal y Ana recarga: ve la pestaña Calendario. Toca «Recetas»: la lista tiene solo «Limonada», sin cambios. Beto ve lo mismo.
5. Ana se queda sin conexión: «+» está apagado. Abre «Limonada»: «Editar» y «Borrar» están apagados. Vuelve la conexión: sin recargar, se prenden.

## Flujo 12: el formulario abierto cuando otro miembro guarda la misma receta

Ana edita y Beto guarda la misma receta mientras tanto. Ana no toca «Guardar» hasta que el paso lo dice, y no recarga en ningún momento: lo que cambia en su formulario tiene que aparecer solo.

1. Ana y Beto en «Casa». Ana agrega «Tarta de zapallo» con «Zapallo» 1 kg, «Cebolla» 2 y «Sal» a gusto, 4 porciones, 30 de carbohidratos por porción y la nota «Horno fuerte».
2. Ana toca «Editar» en «Tarta de zapallo» y cambia los carbohidratos por porción a «35». No guarda.
3. Beto toca «Editar» en «Tarta de zapallo», pone 6 porciones y 28 de carbohidratos por porción, y guarda.
4. Sin recargar, el formulario de Ana muestra 6 porciones y sigue con 35 de carbohidratos por porción, la nota «Horno fuerte» y los mismos tres ingredientes. Arriba del formulario ve el aviso «Otro miembro cambió esta receta.».
5. Ana guarda. Ve «Rinde 6 porciones» y 35 de carbohidratos por porción. Beto, sin recargar, ve lo mismo en su receta.
6. Ana toca «Editar» y cambia la nota a «Horno a 200». Beto toca «Editar», cambia la nota a «Horno suave» y guarda. El formulario de Ana sigue con «Horno a 200» y no sale ningún aviso, porque no cambió nada de lo que ella ve. Ana guarda: la receta queda con la nota «Horno a 200», y Beto, sin recargar, la ve así.
7. Ana toca «Editar», escribe «Horno a 150» en la nota y después vuelve a dejar «Horno a 200», como estaba. Beto toca «Editar», cambia la nota a «Horno a 180» y guarda. El formulario de Ana muestra «Horno a 180» y el aviso. Ana guarda: la nota queda «Horno a 180».
8. Ana toca «Editar» y cambia «Zapallo» a 1,5 kg. Beto toca «Editar», cambia «Cebolla» a «Cebolla morada» con cantidad 3 y guarda. El formulario de Ana muestra Zapallo 1,5 kg; Cebolla morada 3; Sal a gusto, con el aviso.
9. Sin cerrar el formulario de Ana: Beto toca «Editar», carga «Queso» 200 gramos al final y guarda. El formulario de Ana suma Queso 200 gramos al final, con el aviso.
10. Sin cerrar el formulario de Ana: Beto toca «Editar», quita «Sal» y guarda. «Sal» desaparece del formulario de Ana, con el aviso. Ana sigue con Zapallo 1,5 kg. Ana guarda: la receta queda con Zapallo 1,5 kg; Cebolla morada 3; Queso 200 gramos.
11. Ana toca «Editar» y cambia «Cebolla morada» a cantidad 4. Beto toca «Editar», cambia «Cebolla morada» a «Cebolla» con unidad «unidades» y guarda. El formulario de Ana sigue con Cebolla morada 4, entera, y no sale ningún aviso.
12. Sin cerrar el formulario de Ana: Beto toca «Editar», quita «Cebolla» y guarda. El formulario de Ana sigue con Cebolla morada 4 y no sale ningún aviso. Ana guarda: la receta tiene Cebolla morada 4, y Beto, sin recargar, también la ve.
13. Ana toca «Editar» y quita «Queso». Beto toca «Editar», cambia «Queso» a 300 gramos y guarda. En el formulario de Ana «Queso» sigue sin estar y no sale ningún aviso. Ana guarda: la receta no tiene «Queso», y Beto, sin recargar, tampoco la ve.
14. Ana toca «Editar» y carga «Pimienta» al final, sin guardar. Beto cambia la nota a «Horno suave» y guarda. El formulario de Ana sigue con «Pimienta» al final y muestra la nota «Horno suave», con el aviso.
15. Sin cerrar el formulario de Ana: Beto toca «Editar», carga «Limón» al final y guarda. El formulario de Ana muestra, en este orden, Zapallo 1,5 kg; Cebolla morada 4; Limón; Pimienta, con el aviso: la fila de Beto queda después de las que ya tenía la receta y la de Ana, al final. Ana guarda: la receta queda en ese orden, y Beto, sin recargar, la ve igual.
16. Ana toca «Editar» y no cambia nada. Beto toca «Editar», cambia la nota a «Horno a 220» y guarda. El formulario de Ana muestra «Horno a 220», con el aviso. Ana toca «Cancelar»: no sale ninguna pregunta y vuelve a la receta, con la nota «Horno a 220».
17. Ana toca «Editar» y cambia los carbohidratos por porción a «40». Beto toca «Editar», pone 8 porciones y guarda. El formulario de Ana muestra 8 porciones y sigue con 40. Ana toca «Cancelar»: sale «¿Descartar los cambios?». Contesta que no: sigue en el formulario con 8 porciones y 40. Toca «Cancelar» otra vez y confirma: vuelve a la receta, con «Rinde 8 porciones» y 35 de carbohidratos por porción.
