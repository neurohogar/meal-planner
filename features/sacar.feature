Feature: sacar
  Sacar a alguien del grupo y quién puede hacerlo.
  Los miembros de un grupo se nombran en orden de llegada; el primero lo creó.
  Todas las personas ya entraron con Google.

  Background:
    Given el grupo "Casa" con Ana, Beto, Caro

  # sacar 1: sacar a alguien cambia el link
  Scenario Outline: sacar 1
    When Ana toca "Sacar" junto a <persona>
    And Ana confirma
    Then <persona> queda en ningún grupo
    And <otro> ve estos miembros: <quedan>
    And <otro> ve el link nuevo de "Casa"

    Examples:
      | persona | otro | quedan    |
      | Beto    | Caro | Ana, Caro |
      | Caro    | Beto | Ana, Beto |

  # sacar 2: antes de sacar se pregunta, y cancelar no cambia nada
  Scenario: sacar 2
    When Ana toca "Sacar" junto a Beto
    Then Ana ve la pregunta "¿Sacar a «Beto» del grupo? Se genera un link de invitación nuevo y el anterior deja de servir. «Beto» solo puede volver si alguien le pasa el link nuevo."
    When Ana cancela
    Then Ana ve estos miembros: Ana, Beto, Caro
    And el link de "Casa" sigue siendo el mismo

  # sacar 3: a quien sacan con la app abierta se le avisa
  Scenario: sacar 3
    Given Beto tiene la app abierta
    When Ana saca a Beto
    Then Beto ve la pantalla sin grupo
    And Beto ve el mensaje "Ya no estás en el grupo «Casa»."
    And Beto no ve el nombre, los miembros ni el link de "Casa"

  # sacar 4: a quien sacan con la app cerrada no se le avisa
  Scenario: sacar 4
    Given Beto tiene la app cerrada
    When Ana saca a Beto
    And Beto abre la app
    Then Beto ve la pantalla sin grupo
    And Beto no ve ninguna pregunta ni aviso

  # sacar 5: la persona sacada vuelve solo con el link nuevo
  Scenario: sacar 5
    When Ana saca a Beto
    And Beto abre el link anterior de "Casa"
    Then Beto queda en ningún grupo
    When Beto abre el link nuevo de "Casa"
    Then Ana ve estos miembros: Ana, Caro, Beto

  # sacar 6: si se va quien puede sacar, sigue quien lleva más tiempo
  Scenario Outline: sacar 6
    Given el grupo "Oficina" con Dani
    When <persona> <se_va>
    Then en "Casa" solo <puede> puede sacar a otros

    Examples:
      | persona | se_va               | puede |
      | Ana     | sale del grupo      | Beto  |
      | Ana     | se pasa a "Oficina" | Beto  |
      | Beto    | sale del grupo      | Ana   |

  # sacar 7: quien creó el grupo vuelve como uno más
  Scenario: sacar 7
    When Ana sale del grupo
    And Ana abre el link de "Casa"
    Then Ana ve estos miembros: Beto, Caro, Ana
    And en "Casa" solo Beto puede sacar a otros
