# QA: entrar y grupos

Todo se hace y se comprueba desde la pantalla, en tamaño de celular y contra la app en modo qa.

## Preparación

- Cada flujo empieza con la base limpia: ninguna persona tiene grupo ni sesión abierta.
- Personas de prueba: **Ana** (con foto de perfil), **Beto**, **Caro** y **Dani** (sin foto). Cada una usa su propio celular: un navegador con su propia sesión.
- «Entra» quiere decir: en la pantalla de entrada, completar el mail y la contraseña de prueba y confirmar. Ese formulario existe solo en modo qa.
- «Copia el link» quiere decir: tocar el botón de copiar en la pantalla del grupo. «Abre el link» es pegarlo en la barra de direcciones de su celular.
- «Sin recargar» quiere decir que nadie toca ese celular: el cambio tiene que aparecer solo, en menos de 10 segundos.
- «Sin conexión» es el modo sin conexión del navegador.
- «Corte sin aviso» quiere decir: el navegador bloquea los pedidos a Supabase sin pasar a modo sin conexión (en DevTools, bloquear los pedidos al dominio de Supabase; en el script, `route` que aborta los pedidos HTTP a Supabase). La app cree que tiene conexión y lo que manda falla. «Vuelve la señal» es quitar el bloqueo. Con el modo sin conexión, en cambio, la app sabe que no hay conexión y apaga lo que cambia algo (`qa/sin-conexion.md`).
- Ningún paso necesita cambiar la hora.
- Con grupo, al abrir la app, recargar, volver a entrar o abrir el link del propio grupo se ve la pestaña Calendario en el mes actual (`qa/calendario.md`). «Sigue en «Casa»» después de abrir o recargar quiere decir que ve la pestaña Calendario y que la pantalla de «Casa», abierta desde el botón del grupo en el encabezado, es la que dice el paso. Después de crear un grupo o unirse se ve directamente la pantalla del grupo.

## Flujo 1: entrar, crear un grupo y seguir adentro

1. Ana abre la app. Ve el botón «Entrar con Google» y ningún dato de grupos.
2. Ana entra. Ve «Crear un grupo» y la línea que explica que para sumarse a un grupo existente tiene que abrir su link.
3. Ana toca «Crear un grupo» y confirma con el nombre vacío. Ve un error en el nombre y sigue en la misma pantalla.
4. Repite con tres espacios: mismo resultado.
5. Escribe «Asado de los domingos en la casa de Carla» (41 caracteres) y confirma: no se crea el grupo y ve un error en el nombre. Si el campo no deja escribir el último carácter, también está bien.
6. Escribe «  Casa  », con dos espacios de cada lado, y confirma. Ve la pantalla del grupo, con el nombre «Casa» sin espacios.
7. En la pantalla ve: ella sola en la lista de miembros, con su nombre y su foto; el link de invitación; «Nuevo link», «Salir del grupo» y «Cerrar sesión». No hay ningún «Sacar» ni forma de cambiar el nombre del grupo.
8. Ana recarga la página. Sigue en «Casa» sin volver a entrar.
9. Ana cierra la pestaña y abre la app en otra. Sigue en «Casa» sin volver a entrar.

## Flujo 2: invitar con el link

1. Ana entra, crea «Casa» y copia el link.
2. Beto, sin haber entrado, abre el link. Ve la pantalla de entrada, sin el nombre del grupo.
3. Beto escribe una contraseña incorrecta. Sigue en la pantalla de entrada, con un aviso de que no pudo entrar.
4. Beto entra con la contraseña correcta, sin volver a abrir el link. Ve directamente la pantalla de «Casa», sin ninguna pregunta.
5. En la pantalla de Beto los miembros son Ana y Beto, en ese orden. Ana tiene su foto; Beto, la inicial «B».
6. En la pantalla de Ana aparece Beto sin recargar.
7. Caro entra, ve la pantalla sin grupo y después abre el mismo link. Queda en «Casa», sin ninguna pregunta.
8. Ana y Beto ven aparecer a Caro sin recargar, en tercer lugar.
9. Beto abre el link de «Casa». Ve la pestaña Calendario, sin pregunta ni aviso. Toca el botón del grupo en el encabezado: la pantalla de «Casa» sigue con tres miembros.

## Flujo 3: nuevo link

1. Ana crea «Casa» y copia el link (link 1). Beto lo abre y queda en el grupo.
2. Beto toca «Nuevo link». No hay ninguna pregunta y el link de su pantalla cambia.
3. En la pantalla de Ana cambia el link sin recargar. Ana lo copia (link 2): es el mismo que ve Beto y distinto del link 1.
4. Caro entra y abre el link 1. Ve «Este link de invitación ya no sirve. Pedí uno nuevo.» y la pantalla sin grupo.
5. Caro abre el link 2. Queda en «Casa».
6. Dani entra, crea «Oficina» y abre el link 1. Ve el mismo mensaje y sigue en «Oficina».
7. Dani abre el link 2 con los últimos caracteres cambiados. Ve el mismo mensaje y sigue en «Oficina».

## Flujo 4: cambiar de grupo

1. Ana crea «Casa» y Beto se suma con el link. Caro crea «Oficina». Las tres personas dejan la app abierta.
2. Beto abre el link de «Oficina». Ve «Vas a dejar «Casa» y pasar a «Oficina». ¿Seguro?», sin aviso de borrado.
3. Beto cancela. Sigue en «Casa», con Ana y Beto. Recarga: sigue en «Casa» y la pregunta no vuelve a aparecer.
4. Beto abre otra vez el link de «Oficina» y confirma. Ve la pantalla de «Oficina», con Caro y Beto.
5. Sin recargar, Ana queda sola en la lista de «Casa» y Caro ve aparecer a Beto.
6. Ana abre el link de «Oficina». Además de la pregunta, ve «Sos la última persona de «Casa». Si pasás a «Oficina», «Casa» y todo lo cargado se borran y no se pueden recuperar.»
7. Ana cancela. Sigue en «Casa».
8. Ana lo abre otra vez y, con la pregunta en pantalla, tiene un corte sin aviso y confirma. Ve un aviso de que no se pudo hacer.
9. Vuelve la señal y Ana abre la app. Sigue en «Casa», que conserva el mismo link.
10. Ana abre el link de «Oficina» y confirma. Ve «Oficina», con Caro, Beto y Ana, en ese orden.
11. Dani entra y abre el link que tenía «Casa». Ve «Este link de invitación ya no sirve. Pedí uno nuevo.» y la pantalla sin grupo.

## Flujo 5: sacar a alguien

1. Ana crea «Casa». Beto y después Caro se suman con el link 1. Las tres personas dejan la app abierta.
2. Ana ve «Sacar» junto a Beto y junto a Caro, pero no junto a su nombre. Beto y Caro no ven ningún «Sacar».
3. Ana toca «Sacar» junto a Beto. Ve «¿Sacar a «Beto» del grupo? Se genera un link de invitación nuevo y el anterior deja de servir. «Beto» solo puede volver si alguien le pasa el link nuevo.»
4. Ana cancela. Siguen los tres y el link no cambió.
5. Ana toca otra vez «Sacar» junto a Beto y confirma. La lista queda con Ana y Caro, y el link cambia.
6. Sin recargar, Beto pasa a la pantalla sin grupo y ve «Ya no estás en el grupo «Casa».»
7. Sin recargar, Caro ve la lista sin Beto y el link nuevo, igual al de Ana.
8. Beto abre el link 1. Ve «Este link de invitación ya no sirve. Pedí uno nuevo.» y sigue sin grupo.
9. Caro copia el link nuevo y se lo pasa a Beto, que lo abre. Queda en «Casa», en tercer lugar.
10. Beto cierra la app. Ana lo saca de nuevo.
11. Beto abre la app. Ve la pantalla sin grupo, sin ningún aviso.

## Flujo 6: quién puede sacar

1. Ana crea «Casa». Beto y después Caro se suman con el link. Las tres personas dejan la app abierta.
2. Ana toca «Salir del grupo». Ve «¿Salir de «Casa»? Vas a quedar sin grupo y vas a poder volver solo con un link de invitación.», sin aviso de borrado. Cancela: nada cambia.
3. Ana lo toca otra vez y confirma. Ve la pantalla sin grupo, sin el aviso «Ya no estás en el grupo».
4. Sin recargar, a Beto le aparece «Sacar» junto a Caro. Caro no ve ningún «Sacar».
5. Ana abre el link de «Casa». Queda tercera, después de Beto y Caro, y no ve ningún «Sacar».
6. Dani crea «Oficina» y le pasa el link a Beto, que lo abre y confirma el cambio.
7. Sin recargar, a Caro le aparece «Sacar» junto a Ana.

## Flujo 7: salir y borrar

1. Ana crea «Casa» y copia el link.
2. Ana toca «Salir del grupo». Ve «Sos la última persona de «Casa». Si salís, «Casa» y todo lo cargado se borran y no se pueden recuperar.»
3. Con el aviso en la pantalla de Ana, Beto entra y abre el link. Queda en «Casa».
4. Ana confirma. Ve la pantalla sin grupo. Beto sigue en «Casa», solo.
5. Ana abre el link y vuelve a «Casa». Beto ve «Sacar» junto a Ana; Ana no ve ningún «Sacar».
6. Beto toca «Salir del grupo». Ve la pregunta sin aviso de borrado y no confirma todavía.
7. Ana sale del grupo.
8. Beto confirma. Sigue en «Casa» y ve «Sos la última persona de «Casa». Si salís, «Casa» y todo lo cargado se borran y no se pueden recuperar.»
9. Beto confirma. Ve la pantalla sin grupo.
10. Ana abre el link de «Casa». Ve «Este link de invitación ya no sirve. Pedí uno nuevo.»

## Flujo 8: cerrar sesión

1. Ana crea «Casa» en su celular. Entra también desde un segundo dispositivo: ve la pestaña Calendario y, desde el botón del grupo en el encabezado, «Casa».
2. Ana toca «Cerrar sesión» en el celular. Ve la pantalla de entrada.
3. En el segundo dispositivo recarga: sigue adentro, en «Casa».
4. En el celular de Ana, ahora en la pantalla de entrada, entra Beto (que no tiene grupo). Ve la pantalla sin grupo: no aparece «Casa», ni Ana en una lista, ni el link de invitación.
5. Beto toca «Cerrar sesión». Ve la pantalla de entrada, sin nada de «Casa».
6. Ana entra de nuevo en el celular. Ve la pestaña Calendario. Toca el botón del grupo en el encabezado: ve «Casa», con ella como miembro y el mismo link.

## Flujo 9: si falla, no cambia nada; sin conexión, los botones se apagan

1. Ana entra y toca «Crear un grupo». Se queda sin conexión, escribe «Casa» y confirma. Ve un aviso de que no se pudo hacer.
2. Vuelve la conexión y Ana abre la app. Sigue sin grupo.
3. Ana crea «Casa» y Beto se suma con el link.
4. Ana tiene un corte sin aviso y prueba, una por una: «Nuevo link», «Sacar» junto a Beto (confirmando) y «Salir del grupo» (confirmando). Cada vez ve un aviso de que no se pudo hacer.
5. Vuelve la señal y Ana abre la app: ve la pestaña Calendario. Toca el botón del grupo en el encabezado: siguen Ana y Beto, con el mismo link, y Ana conserva «Sacar» junto a Beto.
6. Ana se queda sin conexión. Ve «Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras.» debajo del encabezado, y «Nuevo link», «Sacar» junto a Beto y «Salir del grupo» apagados: tocarlos no hace nada. «Copiar link» y «Cerrar sesión» siguen prendidos.
7. Vuelve la conexión. Sin recargar, el aviso desaparece y los tres botones se prenden.

## Aparte: con Google de verdad

En modo qa no se puede usar Google. Esto lo prueba una persona, una vez, en la app publicada. No va en el script.

1. Sin haber entrado, abrir el link de un grupo, tocar «Entrar con Google» y cancelar. Se ve la pantalla de entrada con un aviso.
2. Tocar otra vez «Entrar con Google» y elegir una cuenta que nunca se usó en la app. Se ve la pantalla del grupo, sin ninguna pregunta.
3. En la lista se ven el nombre y la foto de la cuenta de Google.
