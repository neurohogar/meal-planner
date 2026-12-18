# mutation-stamp: sha256=4eb725cea9a2d691989a8adac3daad36017bc88562702c697b2fcfb7b8857463
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T20:33:13.024360460Z","feature_name":"calendario-del-grupo","feature_path":"features/calendario-del-grupo.feature","background_hash":"90e0bacc7cc35269731249839f450850f9f5a83ccff4f2300f7a124b976ccea2","implementation_hash":"sha256:067b512bfbf4afc31f344d33497ba62dafa1d1e34b670eb0983eee56e937dfe4","scenarios":[{"index":0,"name":"calendario-del-grupo 1","scenario_hash":"d50afc27ca661a0d5d781d8e00b81378bc0b81860dfcefd4fb23a66b296b501c","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:13.024360460Z"},{"index":1,"name":"calendario-del-grupo 2","scenario_hash":"b8ca7076f2070142a4bf4ae180cec5b2237f7aa6819f1f6336504eccd5375428","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:13.024360460Z"},{"index":3,"name":"calendario-del-grupo 4","scenario_hash":"2e4acff74434a64fd293cb880594fa35c6b7878a7c9ee73cd8477573c12f4637","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:13.024360460Z"},{"index":4,"name":"calendario-del-grupo 5","scenario_hash":"a33ce238cc34170d2788eb7249abd64d1bf8013e6e906d0e53e42e1b43c67a8f","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:13.024360460Z"},{"index":5,"name":"calendario-del-grupo 6","scenario_hash":"463e9b3a3e8a22649588862938de7166fbb714e7f5a34f52d1e60ee906a55a41","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:13.024360460Z"},{"index":6,"name":"calendario-del-grupo 7","scenario_hash":"8d22b85324b7a9c728a82b7245cecd805857997cb63336e43db336be5bd30f75","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:13.024360460Z"},{"index":7,"name":"calendario-del-grupo 8","scenario_hash":"1d710285adb1ca59709b9228ecd87e64eebd8b26badf5ac07d972d588ef5d2ac","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:13.024360460Z"},{"index":8,"name":"calendario-del-grupo 9","scenario_hash":"a5c2e95395cdec7819c74d590bb44110f627e823915893a229bbee43a1bc3dba","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:13.024360460Z"},{"index":9,"name":"calendario-del-grupo 10","scenario_hash":"26a68e0cc1f432fc0ca9ea7053b09cd8a900258757de7c468af1b59f5ba36ad7","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:13.024360460Z"},{"index":10,"name":"calendario-del-grupo 11","scenario_hash":"037d17d0186107315055e638d3b1e10e1ffc48bc8193ecf7da634061cec4be08","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:13.024360460Z"}]}
# acceptance-mutation-manifest-end

Feature: calendario-del-grupo
  El calendario es del grupo: quién lo ve y lo cambia, qué le pasa cuando cambian las recetas o el grupo, y cómo llegan los cambios de los demás.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo.
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas», con las recetas en el orden en que se ven, separadas con «, ».
  Una comida sin recetas no se anota, y un día sin ninguna se anota «nada». Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P abre el día F» es, en la pestaña Calendario, ir con ◀ y ▶ al mes de F y tocar el día F.
  «P agrega "R" en el almuerzo del F» es abrir el día F, buscar R en el buscador del almuerzo y tocar el resultado R.
  «P quita "R" del almuerzo del F» es abrir el día F y tocar la cruz de R en el almuerzo.
  «P edita "R" y escribe "T" en el campo C» es abrir R desde la lista de recetas, tocar «Editar», escribir T en C y tocar «Guardar».
  «P borra la receta "R"» es abrir R desde la lista de recetas, tocar «Borrar» y confirmar.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Ensalada, Milanesas

  # calendario-del-grupo 1: todos los miembros agregan y quitan recetas de los días por igual
  Scenario Outline: calendario-del-grupo 1
    When <primero> agrega "Ensalada" en el almuerzo del 17 de diciembre de 2026
    And <primero> agrega "Milanesas" en la cena del 17 de diciembre de 2026
    And <segundo> quita "Ensalada" del almuerzo del 17 de diciembre de 2026
    And <segundo> agrega "Tarta de zapallo" en la cena del 17 de diciembre de 2026
    Then en "Casa", el 17 de diciembre de 2026 tiene: Cena: Milanesas, Tarta de zapallo
    And <primero> ve en el detalle: Cena: Milanesas, Tarta de zapallo

    Examples:
      | primero | segundo |
      | Ana     | Beto    |
      | Beto    | Ana     |

  # calendario-del-grupo 2: quien no es del grupo no ve su calendario
  Scenario Outline: calendario-del-grupo 2
    Given "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo
    And el grupo "Oficina" con Caro
    And Dani no tiene grupo
    When <persona> abre la app
    Then <persona> no ve ningún día de "Casa"

    Examples:
      | persona |
      | Caro    |
      | Dani    |

  # calendario-del-grupo 3: el calendario muestra el nombre actual de cada receta, en todos sus días
  Scenario Outline: calendario-del-grupo 3
    Given "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo, Ensalada
    And "Casa" tiene el 3 de noviembre de 2026: Cena: Tarta de zapallo
    When Beto edita "Tarta de zapallo" y escribe "<nombre>" en el campo nombre
    And Ana abre la app
    Then Ana ve en el mes el 17 de diciembre de 2026: Almuerzo: <nombre>, Ensalada
    When Ana abre el día 3 de noviembre de 2026
    Then Ana ve en el detalle: Cena: <nombre>

    Examples:
      | nombre            |
      | Tarta de calabaza |
      | Tarta de Zapállo  |

  # calendario-del-grupo 4: borrar una receta la quita de todos los días donde estaba, pasados y futuros
  Scenario Outline: calendario-del-grupo 4
    Given "Casa" tiene el 3 de noviembre de 2026: Almuerzo: Tarta de zapallo, Ensalada
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Ensalada / Cena: Tarta de zapallo
    And "Casa" tiene el 5 de enero de 2027: Cena: Tarta de zapallo
    When Ana toca "Borrar" en "<borrada>"
    Then Ana ve la pregunta "<pregunta>"
    When Ana confirma
    Then en "Casa", el 3 de noviembre de 2026 tiene: <noviembre>
    And en "Casa", el 17 de diciembre de 2026 tiene: <diciembre>
    And en "Casa", el 5 de enero de 2027 tiene: <enero>
    And las recetas de "Casa" son: <quedan>

    Examples:
      | borrada          | pregunta                                                                                                  | noviembre                  | diciembre              | enero                  | quedan                      |
      | Tarta de zapallo | ¿Borrar «Tarta de zapallo»? También se quita de los días del calendario donde está. No se puede deshacer. | Almuerzo: Ensalada         | Almuerzo: Ensalada     | nada                   | Ensalada, Milanesas         |
      | Ensalada         | ¿Borrar «Ensalada»? También se quita de los días del calendario donde está. No se puede deshacer.         | Almuerzo: Tarta de zapallo | Cena: Tarta de zapallo | Cena: Tarta de zapallo | Milanesas, Tarta de zapallo |

  # calendario-del-grupo 5: si una persona deja el grupo, los días quedan para los demás
  Scenario Outline: calendario-del-grupo 5
    Given "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo
    And "Casa" tiene Personas del almuerzo del 17 de diciembre de 2026: 4
    And el grupo "Oficina" con Caro
    When Ana <se_va>
    Then Ana no ve ningún día de "Casa"
    And en "Casa", el 17 de diciembre de 2026 tiene: Almuerzo: Tarta de zapallo
    And en "Casa", Personas del almuerzo del 17 de diciembre de 2026 es: 4
    When Beto abre el día 17 de diciembre de 2026
    Then Beto ve en el detalle: Almuerzo: Tarta de zapallo
    And Beto ve Personas del almuerzo: 4

    Examples:
      | se_va               |
      | sale del grupo      |
      | se pasa a "Oficina" |

  # calendario-del-grupo 6: si el grupo se borra, sus días se borran con él
  Scenario Outline: calendario-del-grupo 6
    Given el grupo "Oficina" con Caro
    And "Oficina" tiene las recetas: Ensalada
    And "Oficina" tiene el 17 de diciembre de 2026: Almuerzo: Ensalada
    And "Oficina" tiene Personas de la cena del 20 de diciembre de 2026: 2
    When Caro <se_va>
    Then el grupo "Oficina" ya no existe
    And no queda ningún día de "Oficina"

    Examples:
      | se_va            |
      | sale del grupo   |
      | se pasa a "Casa" |

  # calendario-del-grupo 7: si falla agregar, quitar, cambiar las personas o crear una receta desde el buscador, se avisa y no cambia nada
  Scenario Outline: calendario-del-grupo 7
    Given "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo
    And "Casa" tiene Personas del almuerzo del 17 de diciembre de 2026: 4
    When Ana abre el día 17 de diciembre de 2026
    And Ana quiere <accion> y la acción falla
    Then Ana ve un aviso de que la acción falló
    And en "Casa", el 17 de diciembre de 2026 tiene: Almuerzo: Tarta de zapallo
    And en "Casa", Personas del almuerzo del 17 de diciembre de 2026 es: 4
    And las recetas de "Casa" son: Ensalada, Milanesas, Tarta de zapallo

    Examples:
      | accion                                        |
      | agregar "Ensalada" en el almuerzo             |
      | quitar "Tarta de zapallo" del almuerzo        |
      | escribir "6" en Personas del almuerzo         |
      | crear "Ñoquis" desde el buscador del almuerzo |

  # calendario-del-grupo 8: lo que cambia otro miembro aparece sin recargar en el mes que se está mirando
  Scenario Outline: calendario-del-grupo 8
    Given "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo
    When Ana abre la app
    And Beto agrega "<agregada>" en el almuerzo del 17 de diciembre de 2026
    Then Ana ve en el mes el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo, <agregada>
    When Beto quita "Tarta de zapallo" del almuerzo del 17 de diciembre de 2026
    Then Ana ve en el mes el 17 de diciembre de 2026: Almuerzo: <agregada>
    When Beto edita "<agregada>" y escribe "<nombre_nuevo>" en el campo nombre
    Then Ana ve en el mes el 17 de diciembre de 2026: Almuerzo: <nombre_nuevo>
    When Beto borra la receta "<nombre_nuevo>"
    Then Ana ve en el mes el 17 de diciembre de 2026: nada

    Examples:
      | agregada  | nombre_nuevo       |
      | Ensalada  | Ensalada verde     |
      | Milanesas | Milanesas de pollo |

  # calendario-del-grupo 9: lo que cambia otro miembro aparece sin recargar en el detalle del día abierto, también las personas
  Scenario Outline: calendario-del-grupo 9
    Given "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo
    When Ana abre el día 17 de diciembre de 2026
    And Beto agrega "<agregada>" en la cena del 17 de diciembre de 2026
    Then Ana ve en el detalle: Almuerzo: Tarta de zapallo / Cena: <agregada>
    When Beto quita "Tarta de zapallo" del almuerzo del 17 de diciembre de 2026
    Then Ana ve en el detalle: Cena: <agregada>
    When Beto escribe "<personas>" en Personas de la cena
    Then Ana ve Personas de la cena: <personas>
    When Beto edita "<agregada>" y escribe "<nombre_nuevo>" en el campo nombre
    Then Ana ve en el detalle: Cena: <nombre_nuevo>
    When Beto borra la receta "<nombre_nuevo>"
    Then Ana ve en el detalle: nada
    And Ana ve Personas de la cena: <personas>

    Examples:
      | agregada  | nombre_nuevo       | personas |
      | Ensalada  | Ensalada verde     | 3        |
      | Milanesas | Milanesas de pollo | 12       |

  # calendario-del-grupo 10: si otro miembro borra la receta abierta desde el detalle del día, se vuelve a ese detalle con un aviso
  Scenario Outline: calendario-del-grupo 10
    Given "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo, Ensalada
    When Ana abre el día 17 de diciembre de 2026
    And Ana toca la receta "<receta>"
    And Beto borra la receta "<receta>"
    Then Ana ve el detalle del día "Jueves 17 de diciembre"
    And Ana ve el mensaje "Esta receta se borró."
    And Ana ve en el detalle: Almuerzo: <queda>

    Examples:
      | receta           | queda            |
      | Tarta de zapallo | Ensalada         |
      | Ensalada         | Tarta de zapallo |

  # calendario-del-grupo 11: si otro miembro borra la receta que se edita desde el detalle del día, se vuelve a ese detalle con un aviso y no se guarda nada
  Scenario Outline: calendario-del-grupo 11
    Given "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo, Ensalada
    When Ana abre el día 17 de diciembre de 2026
    And Ana toca la receta "<receta>"
    And Ana toca "Editar"
    And Ana escribe "Con más queso" en el campo nota
    And Beto borra la receta "<receta>"
    Then Ana ve el detalle del día "Jueves 17 de diciembre"
    And Ana ve el mensaje "Esta receta se borró."
    And Ana ve en el detalle: Almuerzo: <queda>
    And las recetas de "Casa" son: <quedan>

    Examples:
      | receta           | queda            | quedan                      |
      | Tarta de zapallo | Ensalada         | Ensalada, Milanesas         |
      | Ensalada         | Tarta de zapallo | Milanesas, Tarta de zapallo |
