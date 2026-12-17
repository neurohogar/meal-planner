# mutation-stamp: sha256=64bb405c6de6a85e5e6411f9b56c3394de9438e8b23c86e3b44bc992490ba4f7
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-17T20:19:00.400919053Z","feature_name":"salir","feature_path":"features/salir.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:4c2fbf8f6cedc700df4a44418e89c0f8f6ae0e39bfa0fac5727f94c3caa33764","scenarios":[{"index":0,"name":"salir 1","scenario_hash":"169305fb971c809fc9b6e10975f9061440405a75c838739430d34724c10fcb89","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-17T20:19:00.400919053Z"},{"index":1,"name":"salir 2","scenario_hash":"c551c6380f4533b07d50591261fe8f57faf78e2fd9f75e0f30695bfac86c94a0","mutation_count":1,"result":{"Total":1,"Killed":1,"Survived":0,"Errors":0},"tested_at":"2026-12-17T20:19:00.400919053Z"}]}
# acceptance-mutation-manifest-end

Feature: salir
  Salir del grupo, y cuándo se borra.
  Los miembros de un grupo se nombran en orden de llegada; el primero lo creó.
  Todas las personas ya entraron con Google.

  # salir 1: salir de un grupo donde quedan otros
  Scenario Outline: salir 1
    Given el grupo "Casa" con Ana, Beto, Caro
    When <persona> toca "Salir del grupo"
    Then <persona> ve la pregunta "¿Salir de «Casa»? Vas a quedar sin grupo y vas a poder volver solo con un link de invitación."
    And <persona> no ve ningún aviso de borrado
    When <persona> confirma
    Then <persona> ve la pantalla sin grupo
    And <otro> ve estos miembros: <quedan>

    Examples:
      | persona | otro | quedan     |
      | Ana     | Beto | Beto, Caro |
      | Caro    | Ana  | Ana, Beto  |

  # salir 2: cancelar no cambia nada
  Scenario Outline: salir 2
    Given el grupo "Casa" con <miembros>
    When Ana toca "Salir del grupo"
    And Ana cancela
    Then Ana ve la pantalla del grupo "Casa"
    And Ana ve estos miembros: <miembros>

    Examples:
      | miembros  |
      | Ana       |
      | Ana, Beto |

  # salir 3: sale la última persona y el grupo se borra
  Scenario: salir 3
    Given el grupo "Casa" con Ana
    When Ana toca "Salir del grupo"
    Then Ana ve el aviso de borrado "Sos la última persona de «Casa». Si salís, «Casa» y todo lo cargado se borran y no se pueden recuperar."
    When Ana confirma
    Then Ana ve la pantalla sin grupo
    And el grupo "Casa" ya no existe

  # salir 4: alguien se suma mientras la última persona decide
  Scenario: salir 4
    Given el grupo "Casa" con Ana
    And Beto no tiene grupo
    When Ana toca "Salir del grupo"
    And Beto se suma a "Casa" antes de que Ana confirme
    And Ana confirma
    Then Ana queda en ningún grupo
    And Beto ve estos miembros: Beto
    And en "Casa" solo Beto puede sacar a otros

  # salir 5: la persona queda sola mientras decide
  Scenario: salir 5
    Given el grupo "Casa" con Ana, Beto
    When Ana toca "Salir del grupo"
    And Beto sale de "Casa" antes de que Ana confirme
    And Ana confirma
    Then Ana queda en "Casa"
    And Ana ve el aviso de borrado "Sos la última persona de «Casa». Si salís, «Casa» y todo lo cargado se borran y no se pueden recuperar."
    When Ana confirma
    Then Ana queda en ningún grupo
    And el grupo "Casa" ya no existe
