# mutation-stamp: sha256=5fdf0e34a9ef87be79da68ae777e658df3e92a2792052dbd072e9839ddb13068
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-19T01:13:48.182783101Z","feature_name":"rango","feature_path":"features/rango.feature","background_hash":"3e588c8bb18472563afad25d15cda9f7c0e9dc50277c49b98a0a9027f7217d9e","implementation_hash":"sha256:c83a6f9d5255ad09195c2b5f0a67f0e0a99da5740d9efa25eb50b14890d288a4","scenarios":[{"index":1,"name":"rango 2","scenario_hash":"4824e2f1b72776210486ae5b242c04105cc7de6f11a6cf38048b76721150f604","mutation_count":36,"result":{"Total":36,"Killed":36,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:48.182783101Z"},{"index":2,"name":"rango 3","scenario_hash":"94846fc66a1aaad7ef16ec78047acbb8cc7597cf61a1fceb7eae9cd641df3c32","mutation_count":20,"result":{"Total":20,"Killed":20,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:48.182783101Z"},{"index":3,"name":"rango 4","scenario_hash":"ad53ad0d046107b0e7aa16593619ffff8dd77ed75b200a8e37425149a907b29a","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:48.182783101Z"},{"index":4,"name":"rango 5","scenario_hash":"6b60d56c744f0810bfde59c06a7e582a9e01a33fc7b8c2cc2f320c66b6076c72","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:48.182783101Z"},{"index":5,"name":"rango 6","scenario_hash":"711b40c0ccde86c291a07ea10986ee27c0badaf88d864834077d96bc80cb9b28","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:48.182783101Z"},{"index":6,"name":"rango 7","scenario_hash":"5ccb55c6c4740d11da81ef48a3bb2a2d6685de742e771bd560db00e72e8919f1","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:48.182783101Z"},{"index":7,"name":"rango 8","scenario_hash":"bac6a93e23bb64b7b6b13b5e56682c97241d4f90f0ae91458b52ec04f7314cf9","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:48.182783101Z"}]}
# acceptance-mutation-manifest-end

Feature: rango
  La pestaña Compras: los rangos, qué días incluye cada uno, cómo se escriben sus fechas y cuál se ve al abrir.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo.
  «P elige el rango "X"» es tocar X entre los rangos de la pestaña Compras.
  «P elige las fechas del F al F» es tocar «Elegir fechas» y elegir la fecha de inicio y la de fin.
  Un ingrediente se anota «nombre (cantidad unidad)». Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas».
  La lista se anota con cada ítem tal como se ve, separados con «; »: «Lechuga 4». Es una forma de anotarlo, no cómo lo dibuja la pantalla.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And "Casa" tiene las recetas: Ensalada
    And la receta "Ensalada" tiene los ingredientes: Lechuga (1)
    And "Casa" tiene el 30 de noviembre de 2026: Almuerzo: Ensalada
    And "Casa" tiene el 1 de diciembre de 2026: Almuerzo: Ensalada
    And "Casa" tiene el 12 de diciembre de 2026: Cena: Ensalada
    And "Casa" tiene el 13 de diciembre de 2026: Almuerzo: Ensalada
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Ensalada / Cena: Ensalada
    And "Casa" tiene el 19 de diciembre de 2026: Cena: Ensalada
    And "Casa" tiene el 20 de diciembre de 2026: Almuerzo: Ensalada
    And "Casa" tiene el 31 de diciembre de 2026: Cena: Ensalada
    And "Casa" tiene el 1 de enero de 2027: Almuerzo: Ensalada

  # rango 1: la barra de navegación muestra Calendario, Recetas y Compras, en ese orden; la pestaña Compras ofrece los cuatro rangos y muestra «Esta semana»
  Scenario: rango 1
    Given hoy es 17 de diciembre de 2026
    When Ana abre la app
    Then Ana ve en la barra de navegación las pestañas: Calendario, Recetas, Compras
    When Ana toca la pestaña Compras
    Then Ana ve la pestaña Compras en "Esta semana"
    And Ana ve los rangos: Esta semana, Semana que viene, Este mes, Elegir fechas

  # rango 2: «Esta semana» y «Semana que viene» van de domingo a sábado y «Este mes» del 1 al último día; las fechas llevan el año solo si el rango cruza de año
  Scenario Outline: rango 2
    Given hoy es <hoy>
    When Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve las fechas "<esta_semana>"
    When Ana elige el rango "Semana que viene"
    Then Ana ve las fechas "<semana_que_viene>"
    When Ana elige el rango "Este mes"
    Then Ana ve las fechas "<este_mes>"
    When Ana elige el rango "Esta semana"
    Then Ana ve las fechas "<esta_semana>"

    Examples:
      | hoy                     | esta_semana                                       | semana_que_viene                                  | este_mes                 |
      | 17 de diciembre de 2026 | Del 13 al 19 de diciembre                         | Del 20 al 26 de diciembre                         | Del 1 al 31 de diciembre |
      | 13 de diciembre de 2026 | Del 13 al 19 de diciembre                         | Del 20 al 26 de diciembre                         | Del 1 al 31 de diciembre |
      | 19 de diciembre de 2026 | Del 13 al 19 de diciembre                         | Del 20 al 26 de diciembre                         | Del 1 al 31 de diciembre |
      | 1 de diciembre de 2026  | Del 29 de noviembre al 5 de diciembre             | Del 6 al 12 de diciembre                          | Del 1 al 31 de diciembre |
      | 25 de diciembre de 2026 | Del 20 al 26 de diciembre                         | Del 27 de diciembre de 2026 al 2 de enero de 2027 | Del 1 al 31 de diciembre |
      | 29 de diciembre de 2026 | Del 27 de diciembre de 2026 al 2 de enero de 2027 | Del 3 al 9 de enero                               | Del 1 al 31 de diciembre |
      | 10 de febrero de 2027   | Del 7 al 13 de febrero                            | Del 14 al 20 de febrero                           | Del 1 al 28 de febrero   |
      | 15 de abril de 2027     | Del 11 al 17 de abril                             | Del 18 al 24 de abril                             | Del 1 al 30 de abril     |
      | 29 de febrero de 2028   | Del 27 de febrero al 4 de marzo                   | Del 5 al 11 de marzo                              | Del 1 al 29 de febrero   |

  # rango 3: «Elegir fechas» acepta un solo día y cualquier largo, hacia atrás o adelante, y escribe sus fechas igual que los demás rangos
  Scenario Outline: rango 3
    Given hoy es 17 de diciembre de 2026
    When Ana abre la app
    And Ana toca la pestaña Compras
    And Ana elige las fechas del <inicio> al <fin>
    Then Ana ve la pestaña Compras en "Elegir fechas"
    And Ana ve las fechas "<fechas>"
    And Ana ve la lista: <lista>

    Examples:
      | inicio                  | fin                     | fechas                                            | lista      |
      | 13 de diciembre de 2026 | 13 de diciembre de 2026 | Del 13 al 13 de diciembre                         | Lechuga 1  |
      | 17 de diciembre de 2026 | 17 de diciembre de 2026 | Del 17 al 17 de diciembre                         | Lechuga 2  |
      | 1 de noviembre de 2026  | 1 de diciembre de 2026  | Del 1 de noviembre al 1 de diciembre              | Lechuga 2  |
      | 31 de diciembre de 2026 | 1 de enero de 2027      | Del 31 de diciembre de 2026 al 1 de enero de 2027 | Lechuga 2  |
      | 1 de enero de 2020      | 31 de diciembre de 2030 | Del 1 de enero de 2020 al 31 de diciembre de 2030 | Lechuga 10 |

  # rango 4: si la fecha de fin es anterior a la de inicio, se avisa y no se muestra lista
  Scenario Outline: rango 4
    Given hoy es 17 de diciembre de 2026
    When Ana abre la app
    And Ana toca la pestaña Compras
    And Ana elige las fechas del <inicio> al <fin>
    Then Ana ve el mensaje "La fecha de fin no puede ser anterior a la de inicio."
    And Ana no ve ninguna lista

    Examples:
      | inicio                  | fin                     |
      | 18 de diciembre de 2026 | 17 de diciembre de 2026 |
      | 1 de enero de 2027      | 31 de diciembre de 2026 |

  # rango 5: «Esta semana» y «Este mes» incluyen los días que ya pasaron, completos, y mientras el rango sea el mismo la lista no cambia de un día al otro
  Scenario Outline: rango 5
    Given hoy es <hoy>
    When Ana abre la app
    And Ana toca la pestaña Compras
    And Ana elige el rango "<rango>"
    Then Ana ve la lista: <lista>
    When hoy es <despues>
    And Ana cierra la app y la vuelve a abrir
    And Ana toca la pestaña Compras
    And Ana elige el rango "<rango>"
    Then Ana ve la lista: <lista>

    Examples:
      | hoy                     | rango            | despues                 | lista     |
      | 13 de diciembre de 2026 | Esta semana      | 19 de diciembre de 2026 | Lechuga 4 |
      | 1 de diciembre de 2026  | Este mes         | 31 de diciembre de 2026 | Lechuga 8 |
      | 14 de diciembre de 2026 | Semana que viene | 19 de diciembre de 2026 | Lechuga 1 |

  # rango 6: mientras la app sigue abierta, al volver a la pestaña Compras se ve el rango que se había elegido; al volver a abrirla, «Esta semana»
  Scenario Outline: rango 6
    Given hoy es 17 de diciembre de 2026
    When Ana abre la app
    And Ana toca la pestaña Compras
    And Ana elige el rango "<rango>"
    And Ana toca la pestaña Recetas
    And Ana toca la pestaña Compras
    Then Ana ve la pestaña Compras en "<rango>"
    And Ana ve las fechas "<fechas>"
    When Ana abre el grupo desde el encabezado
    And Ana toca la pestaña Calendario
    And Ana toca la pestaña Compras
    Then Ana ve la pestaña Compras en "<rango>"
    And Ana ve las fechas "<fechas>"
    When Ana cierra la app y la vuelve a abrir
    And Ana toca la pestaña Compras
    Then Ana ve la pestaña Compras en "Esta semana"
    And Ana ve las fechas "Del 13 al 19 de diciembre"

    Examples:
      | rango            | fechas                    |
      | Semana que viene | Del 20 al 26 de diciembre |
      | Este mes         | Del 1 al 31 de diciembre  |

  # rango 7: las fechas elegidas también se recuerdan mientras la app sigue abierta
  Scenario Outline: rango 7
    Given hoy es 17 de diciembre de 2026
    When Ana abre la app
    And Ana toca la pestaña Compras
    And Ana elige las fechas del 1 de noviembre de 2026 al <fin>
    And Ana toca la pestaña Calendario
    And Ana toca la pestaña Compras
    Then Ana ve la pestaña Compras en "Elegir fechas"
    And Ana ve las fechas "<fechas>"
    When Ana cierra la app y la vuelve a abrir
    And Ana toca la pestaña Compras
    Then Ana ve la pestaña Compras en "Esta semana"

    Examples:
      | fin                    | fechas                                           |
      | 5 de noviembre de 2026 | Del 1 al 5 de noviembre                          |
      | 2 de enero de 2027     | Del 1 de noviembre de 2026 al 2 de enero de 2027 |

  # rango 8: «hoy» es la fecha del dispositivo: si pasa a otra semana, al volver a abrir la app «Esta semana» es la semana nueva
  Scenario Outline: rango 8
    Given hoy es 17 de diciembre de 2026
    When Ana abre la app
    And hoy es <nueva>
    And Ana cierra la app y la vuelve a abrir
    And Ana toca la pestaña Compras
    Then Ana ve las fechas "<fechas>"
    And Ana ve la lista: <lista>

    Examples:
      | nueva                   | fechas                                | lista     |
      | 20 de diciembre de 2026 | Del 20 al 26 de diciembre             | Lechuga 1 |
      | 1 de diciembre de 2026  | Del 29 de noviembre al 5 de diciembre | Lechuga 2 |
