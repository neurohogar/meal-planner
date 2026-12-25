# mutation-stamp: sha256=0a76e21a1db5e59e9dedf3e920d560a3806ab266e99f310b86f746c186e7e64b
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-25T16:21:01.465448644Z","feature_name":"lo-guardado","feature_path":"features/lo-guardado.feature","background_hash":"2a98c2bc65c715afdb7d662d93f3fdfd23bd30c73fce10913f6ec67bf9d4b431","implementation_hash":"sha256:06ebf975e71ea3df5e29cdf275778e4caec3f09c9b318ed2c7e7f75c5a53f672","scenarios":[{"index":0,"name":"lo-guardado 1","scenario_hash":"cd6318828ba5dd77442946a533f034b8fb5f87490509558368d6ead455272851","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:01.465448644Z"},{"index":1,"name":"lo-guardado 2","scenario_hash":"7aeb302dd7557be47a12f9757a52fc4f8e144176468f43b7fc2266c51649da41","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:01.465448644Z"},{"index":2,"name":"lo-guardado 3","scenario_hash":"76c1b1a654d911f4032985c63e82bc80817703e0656ab353b203d7704fe51bbc","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:01.465448644Z"},{"index":3,"name":"lo-guardado 4","scenario_hash":"cbd811ed9a95525f939cfe907be0f33364dc3a8dbf53680b583e376b05657aea","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:01.465448644Z"},{"index":4,"name":"lo-guardado 5","scenario_hash":"f90f98175b354ef6bb24b27827092e9ae9513b7131d915238cd675d70d9815c0","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:01.465448644Z"},{"index":5,"name":"lo-guardado 6","scenario_hash":"1f476a771b4a51a4c04d623cecec1b505004f3f39687e04ebf717255f39e8c32","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:01.465448644Z"},{"index":6,"name":"lo-guardado 7","scenario_hash":"8c103afc4a933157559acb5c4824aab4f9fbf0685c1b7b6545c4ef2406d5e6ca","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:01.465448644Z"},{"index":7,"name":"lo-guardado 8","scenario_hash":"a857c0731ff303b42a26ead0f37bd5835f73344ace67664c1b4961776f20a81e","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:01.465448644Z"},{"index":8,"name":"lo-guardado 9","scenario_hash":"efdf9c62ba75253b8888c9b53661b43bf0a8b756a5d14c52eb7579a99d8caaab","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:01.465448644Z"},{"index":10,"name":"lo-guardado 11","scenario_hash":"18fd9222b4be27208a018decab28b0f7dd02ed4c5287e2a0588717df68c2e0f6","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:01.465448644Z"}]}
# acceptance-mutation-manifest-end

Feature: lo-guardado
  Qué guarda la app en el dispositivo y qué se puede mirar sin conexión.
  Todas las personas ya entraron con Google, cada una en su propio dispositivo. «Hoy» es la fecha del dispositivo.
  «P se queda sin conexión» es que el dispositivo de P pierde la conexión y la app lo sabe. «P vuelve a tener conexión» es que la recupera.
  Lo guardado de P es lo que la app recibió en el dispositivo de P durante el escenario: antes de que P abra la app, no tiene nada guardado.
  «P abre la app» o «P cierra la app y la vuelve a abrir» sin conexión es abrirla en su dispositivo, con lo guardado.
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas»; «nada» es un día sin recetas.
  Un ingrediente se anota «nombre (cantidad unidad)»: «Papa (1 kg)», «Lechuga (1)», «Huevos». Varios se separan con «; ».
  La lista de compras se anota con cada ítem tal como se ve, en el orden en que se ven, separados con «; »; «nada» es la lista sin ítems.
  Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P toca "▶" N veces» es tocar la flecha N veces en la pestaña Calendario; con 0, no tocarla.
  «P no ve los días del mes» es que en lugar de los días del mes se ve solo el mensaje.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Ensalada, Tortilla
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Cebolla (300 g); Huevos (2)
    And la receta "Ensalada" tiene los ingredientes: Lechuga (1); Huevos
    And la receta "Tortilla" tiene los ingredientes: Huevos (3); Papa (1 kg)
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo / Cena: Ensalada
    And "Casa" tiene el 22 de diciembre de 2026: Almuerzo: Tortilla
    And "Casa" tiene el 2 de enero de 2027: Cena: Ensalada

  # lo-guardado 1: quien abrió la app con conexión la vuelve a abrir sin conexión y ve el mes de hoy y el siguiente completos, también los días sin recetas
  Scenario Outline: lo-guardado 1
    Given Ana abre la app
    When Ana se queda sin conexión
    And Ana cierra la app y la vuelve a abrir
    And Ana toca "▶" <veces> veces
    Then Ana ve el mes "<mes>"
    And Ana ve en el mes el <fecha>: <comidas>

    Examples:
      | veces | mes            | fecha                   | comidas                                     |
      | 0     | Diciembre 2026 | 17 de diciembre de 2026 | Almuerzo: Tarta de zapallo / Cena: Ensalada |
      | 0     | Diciembre 2026 | 31 de diciembre de 2026 | nada                                        |
      | 1     | Enero 2027     | 2 de enero de 2027      | Cena: Ensalada                              |
      | 1     | Enero 2027     | 31 de enero de 2027     | nada                                        |

  # lo-guardado 2: sin conexión, un mes que no está guardado muestra su título con ◀ y ▶ y el mensaje en lugar de los días
  Scenario Outline: lo-guardado 2
    Given Ana abre la app
    When Ana se queda sin conexión
    And Ana toca "<flecha>" <veces> veces
    Then Ana ve el mes "<mes>"
    And Ana ve el mensaje "Sin conexión no se puede ver este mes."
    And Ana no ve los días del mes
    When Ana toca "<vuelta>" 1 veces
    Then Ana ve el mes "<guardado>"

    Examples:
      | flecha | veces | mes            | vuelta | guardado       |
      | ▶      | 2     | Febrero 2027   | ◀      | Enero 2027     |
      | ◀      | 1     | Noviembre 2026 | ▶      | Diciembre 2026 |

  # lo-guardado 3: un mes que se miró con conexión queda guardado como se recibió, aunque se cierre la app
  Scenario Outline: lo-guardado 3
    Given "Casa" tiene el 28 de noviembre de 2026: Almuerzo: Tortilla
    And Ana abre la app
    When Ana toca "◀" <veces> veces
    And Ana se queda sin conexión
    And Ana cierra la app y la vuelve a abrir
    And Ana toca "◀" <veces> veces
    Then Ana ve el mes "<mes>"
    And Ana ve en el mes el <fecha>: <comidas>

    Examples:
      | veces | mes            | fecha                   | comidas            |
      | 1     | Noviembre 2026 | 28 de noviembre de 2026 | Almuerzo: Tortilla |
      | 2     | Octubre 2026   | 1 de octubre de 2026    | nada               |

  # lo-guardado 4: sin conexión se elige el rango de Compras y se ve la lista de los rangos con todos sus días guardados
  Scenario Outline: lo-guardado 4
    Given Ana abre la app
    When Ana se queda sin conexión
    And Ana toca la pestaña Compras
    And Ana elige <rango>
    Then Ana ve las fechas "<fechas>"
    And Ana ve la lista: <lista>

    Examples:
      | rango                                                        | fechas                                            | lista                                                             |
      | el rango "Esta semana"                                       | Del 13 al 19 de diciembre                         | Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg            |
      | el rango "Semana que viene"                                  | Del 20 al 26 de diciembre                         | Huevos 3; Papa 1 kg                                               |
      | el rango "Este mes"                                          | Del 1 al 31 de diciembre                          | Cebolla 300 g; Huevos 5 y más; Lechuga 1; Papa 1 kg; Zapallo 1 kg |
      | las fechas del 28 de diciembre de 2026 al 3 de enero de 2027 | Del 28 de diciembre de 2026 al 3 de enero de 2027 | Huevos; Lechuga 1                                                 |

  # lo-guardado 5: sin conexión, un rango con algún día sin guardar muestra el mensaje en lugar de la lista; un rango al revés muestra el error de siempre, aunque tampoco esté guardado
  Scenario Outline: lo-guardado 5
    Given Ana abre la app
    When Ana se queda sin conexión
    And Ana toca la pestaña Compras
    And Ana elige las fechas del <inicio> al <fin>
    Then Ana ve el mensaje "<mensaje>"
    And Ana ve la lista: nada

    Examples:
      | inicio                  | fin                     | mensaje                                                |
      | 30 de noviembre de 2026 | 6 de diciembre de 2026  | Sin conexión no se puede ver la lista de estas fechas. |
      | 31 de enero de 2027     | 1 de febrero de 2027    | Sin conexión no se puede ver la lista de estas fechas. |
      | 18 de diciembre de 2026 | 17 de diciembre de 2026 | La fecha de fin no puede ser anterior a la de inicio.  |
      | 3 de febrero de 2027    | 1 de febrero de 2027    | La fecha de fin no puede ser anterior a la de inicio.  |

  # lo-guardado 6: un rango con días de un mes que se miró con conexión sí se ve sin conexión
  Scenario Outline: lo-guardado 6
    Given "Casa" tiene el 30 de noviembre de 2026: Almuerzo: <receta>
    And Ana abre la app
    When Ana toca "◀" 1 veces
    And Ana se queda sin conexión
    And Ana toca la pestaña Compras
    And Ana elige las fechas del 30 de noviembre de 2026 al 6 de diciembre de 2026
    Then Ana ve la lista: <lista>

    Examples:
      | receta   | lista               |
      | Tortilla | Huevos 3; Papa 1 kg |
      | Ensalada | Huevos; Lechuga 1   |

  # lo-guardado 7: se guardan los días del mes anterior que faltan para completar «Esta semana»; ese mes no queda disponible
  Scenario Outline: lo-guardado 7
    Given hoy es <hoy>
    And "Casa" tiene el <domingo>: Almuerzo: Tortilla
    And Ana abre la app
    When Ana se queda sin conexión
    And Ana toca la pestaña Compras
    Then Ana ve las fechas "<fechas>"
    And Ana ve la lista: <lista>
    When Ana elige las fechas del <sabado_anterior> al <hoy>
    Then Ana ve el mensaje "Sin conexión no se puede ver la lista de estas fechas."
    When Ana toca la pestaña Calendario
    And Ana toca "◀" 1 veces
    Then Ana ve el mes "<mes_anterior>"
    And Ana ve el mensaje "Sin conexión no se puede ver este mes."

    Examples:
      | hoy                | domingo                 | fechas                                            | lista                                | sabado_anterior         | mes_anterior   |
      | 1 de enero de 2027 | 27 de diciembre de 2026 | Del 27 de diciembre de 2026 al 2 de enero de 2027 | Huevos 3 y más; Lechuga 1; Papa 1 kg | 26 de diciembre de 2026 | Diciembre 2026 |
      | 3 de marzo de 2027 | 28 de febrero de 2027   | Del 28 de febrero al 6 de marzo                   | Huevos 3; Papa 1 kg                  | 27 de febrero de 2027   | Febrero 2027   |

  # lo-guardado 8: queda guardado lo último que llegó, también lo que otro miembro cambió y llegó sin recargar; lo que cambió con la app cerrada, no
  Scenario Outline: lo-guardado 8
    Given Ana abre la app
    When Beto agrega "<primera>" en el almuerzo del 18 de diciembre de 2026
    And Ana tiene la app cerrada
    And Beto agrega "<segunda>" en la cena del 18 de diciembre de 2026
    And Ana se queda sin conexión
    And Ana abre la app
    Then Ana ve en el mes el 18 de diciembre de 2026: Almuerzo: <primera>
    When Ana vuelve a tener conexión
    Then Ana ve en el mes el 18 de diciembre de 2026: Almuerzo: <primera> / Cena: <segunda>

    Examples:
      | primera  | segunda          |
      | Tortilla | Ensalada         |
      | Ensalada | Tarta de zapallo |

  # lo-guardado 9: sin conexión se mira todo lo guardado: el buscador de recetas, una receta, el detalle de un día y la pantalla del grupo
  Scenario Outline: lo-guardado 9
    Given Ana abre la app
    When Ana se queda sin conexión
    And Ana toca la pestaña Recetas
    And Ana busca "<texto>"
    Then Ana ve las recetas: <encontradas>
    When Ana toca la receta "<receta>"
    Then Ana ve los ingredientes: <ingredientes>
    When Ana abre el día 17 de diciembre de 2026
    Then Ana ve el detalle del día "Jueves 17 de diciembre"
    And Ana ve en el detalle: Almuerzo: Tarta de zapallo / Cena: Ensalada
    When Ana abre el grupo desde el encabezado
    Then Ana ve la pantalla del grupo "Casa"
    And Ana ve estos miembros: Ana, Beto

    Examples:
      | texto  | encontradas                          | receta   | ingredientes            |
      | papa   | Tortilla                             | Tortilla | Huevos (3); Papa (1 kg) |
      | huevos | Ensalada, Tarta de zapallo, Tortilla | Ensalada | Lechuga (1); Huevos     |

  # lo-guardado 10: sin conexión se ve el link guardado; si mientras tanto se reemplazó, quien lo abre ve que ya no sirve
  Scenario: lo-guardado 10
    Given Caro no tiene grupo
    And Ana abre la app
    When Ana se queda sin conexión
    And Beto toca "Nuevo link"
    And Ana abre el grupo desde el encabezado
    Then Ana ve el link anterior de "Casa"
    When Caro abre el link anterior de "Casa"
    Then Caro ve el mensaje "Este link de invitación ya no sirve. Pedí uno nuevo."
    And Caro queda en ningún grupo

  # lo-guardado 11: sin conexión, «hoy» sigue siendo la fecha del dispositivo, en el calendario y en Compras
  Scenario Outline: lo-guardado 11
    Given Ana abre la app
    When Ana se queda sin conexión
    And hoy es <nuevo_hoy>
    And Ana cierra la app y la vuelve a abrir
    Then Ana ve el mes "Diciembre 2026"
    And Ana ve marcado como hoy: <dia>
    When Ana toca la pestaña Compras
    Then Ana ve las fechas "<fechas>"
    And Ana ve la lista: <lista>

    Examples:
      | nuevo_hoy               | dia | fechas                                            | lista               |
      | 20 de diciembre de 2026 | 20  | Del 20 al 26 de diciembre                         | Huevos 3; Papa 1 kg |
      | 27 de diciembre de 2026 | 27  | Del 27 de diciembre de 2026 al 2 de enero de 2027 | Huevos; Lechuga 1   |
