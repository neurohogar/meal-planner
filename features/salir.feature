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
