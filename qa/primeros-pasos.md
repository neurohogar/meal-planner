# QA: primeros pasos

Todo se hace y se comprueba desde la pantalla, contra la app en modo qa. La app se sirve como en producción (`npm run build:qa` y `vite preview`), igual que en `qa/sin-conexion.md`.

## Preparación

- Cada flujo empieza con la base limpia: ninguna persona tiene grupo ni sesión abierta, y ningún navegador tiene nada guardado de la app.
- Personas de prueba: **Ana**, **Beto**, **Caro** y **Dani**. Cada una usa su propio navegador, con su propia sesión.
- «Hoy es D» quiere decir: antes de abrir la app, el reloj simulado del navegador de esa persona se fija en el día D a las 12:00, hora local. El reloj simulado es la facilidad del navegador para fijar la fecha y la hora (en el script, el reloj de Playwright). En todos los navegadores hoy es el jueves 17 de diciembre de 2026, y «Esta semana» va del domingo 13 al sábado 19 de diciembre.
- Pantalla angosta es una ventana de 390 × 844, tamaño de celular: la barra de navegación queda fija abajo. Pantalla ancha es una ventana de 1280 × 800: las pestañas van en el encabezado fijo arriba. Salvo que el paso diga otra cosa, la pantalla es angosta.
- «Entra» quiere decir: en la pantalla de entrada, completar el mail y la contraseña de prueba y confirmar. Ese formulario existe solo en modo qa. «Entra con la contraseña incorrecta» es lo mismo con una contraseña que no es la de prueba: es la forma de que la entrada falle en modo qa.
- «Ana crea «Casa»» quiere decir: Ana entra, toca «Crear un grupo», escribe «Casa» y confirma. Queda en la pantalla del grupo.
- «Ana y Beto en «Casa»» quiere decir: Ana crea «Casa» y copia el link, y Beto, después de entrar, lo abre. Los dos recargan y quedan en la pestaña Calendario, en «Diciembre 2026».
- «Copia el link» quiere decir: tocar el botón de copiar en la pantalla del grupo. «Abre el link» es pegarlo en la barra de direcciones de su navegador. «Cierra sesión» es tocar el botón del grupo en el encabezado y después «Cerrar sesión».
- «Destacado» quiere decir que ese texto se ve más grande o más marcado que el texto que lo acompaña.
- «La pista del grupo» es, en la pantalla del grupo, arriba de la lista de miembros: «El grupo ya está listo.» destacado, «Empezá por elegir una comida, o pasale el link de invitación a quien quieras sumar.» y el botón «Elegir la primera comida». «La pista del calendario» es «Tocá un día para elegir el almuerzo y la cena.» arriba de los días del mes. «Sin pista» quiere decir que esos textos y ese botón no están en la pantalla.
- «Abre el día D» quiere decir: toca «Calendario» en la barra de navegación; si se ve el detalle de un día, toca «Volver» hasta ver el mes; toca ◀ o ▶ hasta que el título sea el mes de D, y toca el día D. Se abre su detalle.
- «Agrega la receta X» quiere decir: toca «Recetas» en la barra de navegación, toca «+», escribe X en el nombre y toca «Guardar». «Borra la receta X» es abrir X desde la lista de Recetas, tocar «Borrar» y confirmar.
- «Agrega R en el almuerzo del D» quiere decir: abre el día D, toca el buscador del almuerzo, escribe R y toca el resultado R.
- «Abre Compras» quiere decir: toca «Compras» en la barra de navegación. «Elige las fechas del D1 al D2» quiere decir: en la pestaña Compras toca «Elegir fechas» y elige D1 como inicio y D2 como fin.
- «Recetas lentas» quiere decir: cada pedido de recetas a Supabase tarda 10 segundos en salir, y nada más se demora (en el script, `route` sobre los pedidos a `rest/v1/recetas` que espera 10 s antes de seguir). «Conexión lenta» quiere decir: cada pedido a Supabase tarda 5 segundos en salir.
- «Sin conexión» es el modo sin conexión del navegador (en DevTools, «Offline»; en el script, `setOffline(true)` del contexto). «Recarga con conexión» incluye esperar a ver la pestaña Calendario, a que el navegador deje la app lista para abrir sin conexión y a que lleguen los datos del grupo, como en `qa/sin-conexion.md`. «Vuelve la conexión» es salir del modo sin conexión, sin recargar.
- «Apagado» quiere decir que el campo o el botón se ve, se nota que no se puede usar y tocarlo no hace nada.
- «Sin recargar» quiere decir que nadie toca ese navegador: el cambio tiene que aparecer solo, en menos de 10 segundos. El primer cambio sin recargar después de arrancar Supabase local puede tardar hasta 40 segundos, porque Realtime arranca en frío.
- Lo que «se anuncia» es lo que lee un lector de pantalla: el nombre accesible de un botón, o la descripción accesible de un campo (en el script, `getByRole` con `name`, y `toHaveAccessibleDescription`).

## Flujo 1: la pantalla de entrada, sin link y con link

1. Ana abre la app. Arriba del botón «Entrar con Google» ve «Elegí qué comen en el mes y sacá la lista de compras.», destacado, y debajo «Compartilo con tu casa: todos ven y cambian el mismo menú.». No ve «Te invitaron a un grupo de Menú.».
2. Ana agranda la ventana a pantalla ancha: ve los mismos dos textos arriba del botón. Vuelve a pantalla angosta.
3. Ana entra con la contraseña incorrecta. Ve el aviso de que no pudo entrar y los mismos dos textos arriba del botón.
4. Ana entra. Crea «Casa» y copia el link.
5. Beto, sin haber entrado, abre el link. Arriba del botón «Entrar con Google» ve «Te invitaron a un grupo de Menú.», destacado, y debajo «Entrá con Google para sumarte y ver las recetas, el calendario y las compras del grupo.». No ve los textos del paso 1, ni «Casa», ni los miembros en ninguna parte de la pantalla.
6. Beto entra con la contraseña incorrecta. Ve el aviso de que no pudo entrar y los mismos textos de invitación.
7. Beto entra, sin volver a abrir el link. Ve la pantalla de «Casa», sin ninguna pregunta, con Ana y Beto como miembros.
8. Caro, sin haber entrado, abre el link de «Casa» con los últimos caracteres cambiados. Ve los textos de invitación del paso 5. Entra: ve «Este link de invitación ya no sirve. Pedí uno nuevo.» y la pantalla sin grupo.
9. Beto cierra sesión y abre el link de «Casa». Ve los textos de invitación. Entra: ve la pestaña Calendario en «Diciembre 2026», sin pregunta ni aviso.
10. Dani entra, crea «Oficina» y cierra sesión. Abre el link de «Casa»: ve los textos de invitación, sin «Casa» ni «Oficina». Entra: ve «Vas a dejar «Oficina» y pasar a «Casa». ¿Seguro?». Cancela: sigue en «Oficina».

## Flujo 2: crear un grupo: el foco y el error del nombre

1. Ana entra y toca «Crear un grupo». Sin tocar el campo, escribe «Ca» con el teclado: el texto aparece en el campo del nombre (en el script, el campo tiene el foco).
2. Ana borra lo escrito y confirma con el nombre vacío. Ve «Poné un nombre para el grupo.» y sigue en la misma pantalla. El campo del nombre se anuncia con ese error.
3. Ana escribe «Asado de los domingos en la casa de Carla» (41 caracteres) y confirma. Si el campo no deja escribir el último carácter, el paso termina acá. Si no, ve «El nombre puede tener hasta 40 caracteres.» y el campo del nombre se anuncia con ese error.
4. Ana escribe «Casa» en lugar de lo anterior y confirma. Ve la pantalla de «Casa».

## Flujo 3: la pista del grupo y «Elegir la primera comida»

1. Ana crea «Casa». Ve la pista del grupo, arriba de la lista de miembros.
2. Ana toca «Elegir la primera comida». Ve la pestaña Calendario en «Diciembre 2026», con «Calendario» marcada como la pestaña activa, y la pista del calendario arriba de la lista de días.
3. Ana toca ◀ dos veces: ve «Octubre 2026» con la pista del calendario arriba de la lista de días.
4. Ana toca el botón «Casa» del encabezado: ve la pista del grupo. Toca «Elegir la primera comida»: ve «Octubre 2026», igual que si tocara «Calendario» en la barra.
5. Ana recarga. Ve la pestaña Calendario en «Diciembre 2026» con la pista del calendario. Toca el botón «Casa» del encabezado: ve la pista del grupo. Toca «Elegir la primera comida»: ve «Diciembre 2026».
6. Ana agranda la ventana a pantalla ancha. En la pestaña Calendario, la pista del calendario está arriba de la grilla de semanas. Toca ▶: en «Enero 2027» la pista sigue arriba de la grilla. En la pantalla del grupo, la pista del grupo está arriba de la lista de miembros. Vuelve a pantalla angosta.
7. Ana copia el link. Beto entra y lo abre: ve la pantalla de «Casa» con la pista del grupo. Beto recarga y toca el botón «Casa» del encabezado: ve la pista del grupo. Toca «Elegir la primera comida»: ve la pestaña Calendario en «Diciembre 2026», con la pista del calendario.
8. Ana entra en otro navegador, con las recetas lentas (cada pedido de recetas tarda 3 segundos) y sin nada guardado de la app, y abre la app: ve «Diciembre 2026» con «Jueves 17» a la vista. Todavía no hay pista. Cuando aparece la pista del calendario, «Jueves 17» se ve entero, debajo de la parte fija de arriba (el título del mes y la pista), sin que nada lo tape.
9. Igual que el paso 8, pero antes de que llegue la pista Ana desplaza la lista hasta arriba de todo. Cuando aparece la pista, la lista sigue arriba de todo: no se la mueve.

## Flujo 4: Recetas y el buscador del día, sin recetas y con recetas

1. Ana crea «Casa» y recarga. Toca «Recetas»: ve el buscador, «Todavía no hay recetas. Tocá + para agregar la primera.» y el botón «+». El botón «+» se anuncia «Agregar receta».
2. Ana escribe «limón» en el buscador: sigue viendo «Todavía no hay recetas. Tocá + para agregar la primera.». Borra el buscador.
3. Ana abre el día 17 de diciembre de 2026. El buscador del almuerzo y el de la cena, vacíos, dicen «Buscar o crear receta». Toca el buscador del almuerzo sin escribir: ve «Todavía no hay recetas. Escribí un nombre para crear la primera.» y ningún resultado.
4. Ana escribe «Milanesas» en el buscador del almuerzo: ve «Todavía no hay recetas.» y «Crear «Milanesas»». No ve «Escribí un nombre para crear la primera.».
5. En el detalle del día, en el botón «Volver», entre el borde izquierdo del botón y la palabra «Volver» hay el mismo espacio que entre la palabra y el borde derecho (en el script, el `padding-left` y el `padding-right` calculados del botón son iguales y mayores que 0). Ana toca «Volver»: ve el mes.
6. Ana toca «Recetas» y toca «+»: ve el formulario «Agregar receta». Escribe «Tortilla» y toca «Guardar». Ve la receta «Tortilla»; en su botón «Volver» se cumple lo mismo que en el paso 5. Toca «Volver»: ve la lista con «Tortilla» y no ve «Todavía no hay recetas. Tocá + para agregar la primera.».
7. Ana escribe «pescado» en el buscador de Recetas: ve «No hay recetas con «pescado».».
8. Ana abre el día 17 de diciembre de 2026 y toca el buscador del almuerzo sin escribir: ve el resultado «Tortilla» y ningún texto de «Todavía no hay recetas». Escribe «pescado»: ve «No hay recetas con «pescado».» y «Crear «pescado»».
9. Ana toca «Volver»: ve el mes sin pista. Toca el botón «Casa» del encabezado: ve la pantalla de «Casa» sin pista.

## Flujo 5: las pistas desaparecen y vuelven sin recargar

1. Ana y Beto en «Casa». Ana toca el botón «Casa» del encabezado: ve la pista del grupo.
2. Beto agrega la receta «Tortilla». Sin recargar, en la pantalla de Ana desaparece la pista del grupo, con su botón.
3. Ana toca «Calendario»: ve el mes sin pista. Abre el día 17 de diciembre de 2026 y toca el buscador del almuerzo sin escribir: ve el resultado «Tortilla».
4. Beto borra la receta «Tortilla». Sin recargar, en el buscador de Ana desaparece «Tortilla» y aparece «Todavía no hay recetas. Escribí un nombre para crear la primera.».
5. Ana toca «Volver»: ve la pista del calendario. Toca «Recetas»: ve «Todavía no hay recetas. Tocá + para agregar la primera.».
6. Beto agrega la receta «Ensalada». Sin recargar, en la pestaña Recetas de Ana aparece «Ensalada» y desaparece «Todavía no hay recetas. Tocá + para agregar la primera.». Ana toca «Calendario»: ve el mes sin pista.
7. Beto borra la receta «Ensalada». Sin recargar, en el mes de Ana aparece la pista del calendario. Ana toca el botón «Casa» del encabezado: ve la pista del grupo.

## Flujo 6: mientras se leen las recetas

1. Ana crea «Casa» y copia el link.
2. Beto entra con recetas lentas y abre el link. Enseguida ve la pantalla de «Casa» con Ana y Beto como miembros, sin pista.
3. Antes de que lleguen las recetas: Beto toca «Recetas» y ve «Cargando…», sin «Todavía no hay recetas. Tocá + para agregar la primera.». Toca «Calendario»: ve «Diciembre 2026» sin pista. Abre el día 17 de diciembre de 2026 y toca el buscador del almuerzo sin escribir: no ve ningún texto de «Todavía no hay recetas».
4. Cuando llegan las recetas, sin recargar, el buscador del almuerzo muestra «Todavía no hay recetas. Escribí un nombre para crear la primera.». Beto toca «Volver»: ve la pista del calendario. Toca «Recetas»: ve «Todavía no hay recetas. Tocá + para agregar la primera.». Toca el botón «Casa» del encabezado: ve la pista del grupo.
5. Beto recarga, todavía con recetas lentas. Enseguida ve la pestaña Calendario con la pista del calendario, porque en su navegador quedó guardado que el grupo no tiene recetas. Toca «Recetas»: ve «Todavía no hay recetas. Tocá + para agregar la primera.», sin «Cargando…».

## Flujo 7: sin conexión

1. Ana crea «Casa» y recarga con conexión. Ve la pista del calendario.
2. Ana abre el día 17 de diciembre de 2026 y toca el buscador del almuerzo sin escribir: ve «Todavía no hay recetas. Escribí un nombre para crear la primera.».
3. Ana se queda sin conexión. El buscador del almuerzo y el de la cena se ven apagados y siguen diciendo «Buscar o crear receta». En el almuerzo ve solo «Todavía no hay recetas.», sin «Escribí un nombre para crear la primera.».
4. Ana toca «Volver»: ve «Diciembre 2026» sin pista. Toca ▶ dos veces: ve «Febrero 2027» y «Sin conexión no se puede ver este mes.», sin pista. Toca ◀ dos veces.
5. Ana toca «Recetas»: ve solo «Todavía no hay recetas.», sin «Tocá + para agregar la primera.», y el botón «+» apagado.
6. Ana toca el botón «Casa» del encabezado: ve la pantalla de «Casa» sin pista.
7. Ana abre Compras: ve «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.».
8. Vuelve la conexión. Sin recargar, Ana ve «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.» igual. Toca el botón «Casa» del encabezado: ve la pista del grupo. Toca «Calendario»: ve la pista del calendario. Toca «Recetas»: ve «Todavía no hay recetas. Tocá + para agregar la primera.».

## Flujo 8: Compras sin nada para comprar

1. Ana crea «Casa» y recarga. Abre Compras: ve «Esta semana», «Del 13 al 19 de diciembre», «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.» y ningún ítem.
2. Ana agrega la receta «Agua», sin ingredientes. Abre el día 17 de diciembre de 2026, escribe «4» en «Personas» del almuerzo y toca un lugar vacío del detalle. Abre Compras: sigue viendo «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.».
3. Ana agrega «Agua» en el almuerzo del 17 de diciembre de 2026. Abre Compras: ve «Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.» y ningún ítem.
4. Ana toca «Semana que viene»: ve «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.».
5. Ana elige las fechas del 18 de diciembre de 2026 al 17 de diciembre de 2026: ve solo «La fecha de fin no puede ser anterior a la de inicio.», sin «No hay comidas en estas fechas…» ni «Las recetas de estas fechas…».
6. Ana tiene una conexión lenta y elige las fechas del 1 de marzo de 2027 al 5 de marzo de 2027. Mientras espera ve «Cargando…», sin ninguno de los dos textos. Cuando llegan los datos ve «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.». Termina la conexión lenta.
7. Ana recarga con conexión y se queda sin conexión. Abre Compras: en «Esta semana» ve «Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.». Toca «Semana que viene»: ve «No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.».
8. Sin conexión, Ana elige las fechas del 8 de abril de 2027 al 12 de abril de 2027, que nunca miró: ve solo «Sin conexión no se puede ver la lista de estas fechas.», sin ninguno de los dos textos.
9. Vuelve la conexión. Ana toca «Recetas», abre «Agua», toca «Editar», carga el ingrediente «Hielo» con cantidad 1 y toca «Guardar». Abre Compras y toca «Esta semana»: ve la lista con el ítem «Hielo 1», sin ninguno de los dos textos.

## Flujo 9: la vista previa al compartir

1. Ana pide la dirección de la app y lee las etiquetas para compartir de la página (en el navegador, «Ver código fuente de la página»; en el script, pedir la página y leer las etiquetas `meta` de su HTML). Encuentra: el título «Menú» (`og:title`), la descripción «Elegí qué comen en el mes, compartilo con tu casa y sacá la lista de compras.» (`og:description` y `description`) y una imagen (`og:image`) con una dirección completa que empieza con `https://menu.reimon.dev/`.
2. La imagen existe: pedida en la app en modo qa, con la misma ruta, devuelve una imagen con el logo de la app.
3. Ana crea «Casa» y copia el link. Pide la dirección del link y lee las etiquetas: son exactamente las mismas del paso 1. En ninguna etiqueta aparecen «Casa», «Ana» ni el código del link.

## Aparte: la vista previa en WhatsApp

Esto lo prueba una persona, una vez, en la app publicada. No va en el script.

1. En WhatsApp, mandar la dirección de la app en un chat. La vista previa muestra el título «Menú», la descripción «Elegí qué comen en el mes, compartilo con tu casa y sacá la lista de compras.» y la imagen con el logo.
2. Mandar un link de invitación de un grupo. La vista previa es la misma y no dice el nombre del grupo ni de sus miembros.
