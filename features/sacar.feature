# mutation-stamp: sha256=e4ac00d514ccc3fc6d9a82da12e6ec469b9ac57b53038f64b8232791e7b13355
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T16:05:00.012492382Z","feature_name":"sacar","feature_path":"features/sacar.feature","background_hash":"781899dad274e6ebf90e307b4d0cd51bc8929f84b6b956d9c18aeac64ad34c2c","implementation_hash":"sha256:74bae53a3b9296f9e8c6fb3537c6b25dde5b7242a45001671b7bbfe2d912595b","scenarios":[{"index":0,"name":"sacar 1","scenario_hash":"8cdfffb1c8da92c5cbdb16aa2b7fd9b04f3617253a68e008a67d760674d773ad","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-17T20:18:59.600523646Z"},{"index":5,"name":"sacar 6","scenario_hash":"165dc575a1b9dc561b5e2ec93f0eda8497bbbd22f774f662ddd264e9d3dc29d8","mutation_count":9,"result":{"Total":9,"Killed":9,"Survived":0,"Errors":0},"tested_at":"2026-12-17T20:18:59.600523646Z"}]}
# acceptance-mutation-manifest-end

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
