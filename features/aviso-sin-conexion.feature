# mutation-stamp: sha256=9369b29978038d2eaad4778f1d4701a27bc413270b6eb47928c11c8a3c73fa38
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-25T16:20:40.452668868Z","feature_name":"aviso-sin-conexion","feature_path":"features/aviso-sin-conexion.feature","background_hash":"a3c3c8de59e69ba44fd048eb6488ca86f5e911cdb26b89e89f8813ae2661955d","implementation_hash":"sha256:e8f03ef5604002d311f759516313f342221c61538d320b5031f9952e109597f6","scenarios":[{"index":0,"name":"aviso-sin-conexion 1","scenario_hash":"74ac3e0b4e2acdb1789671c44a5a1317c6141620ba37c9414116ab608dbb2478","mutation_count":7,"result":{"Total":7,"Killed":7,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:20:40.452668868Z"},{"index":4,"name":"aviso-sin-conexion 5","scenario_hash":"e17462086c3036b7d59a811e9124f137a87c1ed5b605a9ca69b797376324ac8d","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:20:40.452668868Z"}]}
# acceptance-mutation-manifest-end

Feature: aviso-sin-conexion
  El aviso fijo de sin conexión: quién lo ve, dónde y hasta cuándo; qué se ve sin conexión en las pantallas de entrada y sin grupo, y con una conexión lenta.
  Todas las personas ya entraron con Google, cada una en su propio dispositivo, salvo las que «todavía no entró». «Hoy» es la fecha del dispositivo.
  «P se queda sin conexión» es que el dispositivo de P pierde la conexión y la app lo sabe. «P vuelve a tener conexión» es que la recupera.
  Lo guardado de P es lo que la app recibió en el dispositivo de P durante el escenario: antes de que P abra la app, no tiene nada guardado.
  «P no tiene nada guardado en el dispositivo» es que P tiene la sesión abierta en su dispositivo y nada guardado, como quien usaba una versión de la app que no guardaba nada.
  «El aviso de arriba» es el aviso fijo debajo del encabezado. No es uno de los avisos de «P no ve ninguna pregunta ni aviso».
  «P ve solo el aviso "T"» es que la pantalla muestra el aviso de arriba y nada más.
  «La conexión de P es lenta» es que lo que P pide y manda tarda en llegar, sin cortarse; «a P le llegan los datos» es que llega lo que P pidió.
  «P toca "Entrar con Google"» sin conexión es tocar el botón, sin llegar a elegir una cuenta.
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas».
  «P tiene abierta la pestaña Calendario en el día F» es tener abierta la pestaña Calendario con el detalle del día F.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Tortilla
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo

  # aviso-sin-conexion 1: quien tiene grupo ve el aviso arriba en todas las pantallas mientras dure la falta de conexión; al volver, el aviso desaparece
  Scenario Outline: aviso-sin-conexion 1
    Given Ana tiene abierta <pantalla>
    When Ana se queda sin conexión
    Then Ana ve arriba el aviso "Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras."
    When Ana vuelve a tener conexión
    Then Ana no ve ningún aviso arriba

    Examples:
      | pantalla                                                |
      | la pestaña Calendario                                   |
      | la pestaña Calendario en el día 17 de diciembre de 2026 |
      | la pestaña Recetas                                      |
      | la receta "Tortilla"                                    |
      | la edición de "Tortilla"                                |
      | la pestaña Compras                                      |
      | la pantalla del grupo                                   |

  # aviso-sin-conexion 2: en la pantalla sin grupo no hay aviso arriba, y crear un grupo sin conexión falla con el aviso de siempre
  Scenario: aviso-sin-conexion 2
    Given Dani no tiene grupo
    And Dani abre la app
    When Dani se queda sin conexión
    And Dani crea un grupo con el nombre "Familia"
    Then Dani ve un aviso de que la acción falló
    And Dani ve la pantalla sin grupo
    And Dani no ve ningún aviso arriba
    When Dani vuelve a tener conexión
    And Dani crea un grupo con el nombre "Familia"
    Then Dani ve la pantalla del grupo "Familia"

  # aviso-sin-conexion 3: quien nunca entró en el dispositivo ve sin conexión la pantalla de entrada, sin aviso arriba; entrar falla con el aviso de siempre y no pierde la invitación
  Scenario: aviso-sin-conexion 3
    Given Dani todavía no entró
    When Dani se queda sin conexión
    And Dani abre el link de "Casa"
    Then Dani ve la pantalla de entrada
    And Dani no ve ningún aviso arriba
    When Dani toca "Entrar con Google"
    Then Dani ve un aviso de que no pudo entrar
    When Dani vuelve a tener conexión
    And Dani toca "Entrar con Google" y elige su cuenta
    Then Dani ve la pantalla del grupo "Casa"

  # aviso-sin-conexion 4: quien tiene sesión y nada guardado ve sin conexión solo el aviso, hasta que vuelve la conexión
  Scenario: aviso-sin-conexion 4
    Given Ana no tiene nada guardado en el dispositivo
    When Ana se queda sin conexión
    And Ana abre la app
    Then Ana ve solo el aviso "Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras."
    When Ana cierra la app y la vuelve a abrir
    Then Ana ve solo el aviso "Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras."
    When Ana vuelve a tener conexión
    Then Ana ve la pestaña Calendario en el mes actual
    And Ana no ve ningún aviso arriba

  # aviso-sin-conexion 5: una conexión lenta no es estar sin conexión: al abrir se ve enseguida lo guardado, sin aviso, y se actualiza sin avisar cuando llegan los datos
  Scenario Outline: aviso-sin-conexion 5
    Given Ana abre la app
    And Ana tiene la app cerrada
    And Beto agrega "<receta>" en la cena del 17 de diciembre de 2026
    And la conexión de Ana es lenta
    When Ana abre la app
    Then Ana ve en el mes el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo
    And Ana no ve ningún aviso arriba
    When a Ana le llegan los datos
    Then Ana ve en el mes el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo / Cena: <receta>
    And Ana no ve ninguna pregunta ni aviso

    Examples:
      | receta           |
      | Tortilla         |
      | Tarta de zapallo |
