# mutation-stamp: sha256=54b485c301a8a2178821372c1670296adc3ddc917d19981d4af0ed9fb216ea03
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-25T16:21:15.323352892Z","feature_name":"invitacion","feature_path":"features/invitacion.feature","background_hash":"52b33447a20c4f574d067cb807b5a5fa46838d276a6fef8bc19df5fc7ccc1b6a","implementation_hash":"sha256:7b3d0ae4c9fab864feb56f37930018a87bf7b404c39601bc97c544d93657a7e0","scenarios":[{"index":2,"name":"invitacion 3","scenario_hash":"11265e2f87770e25c0938a11a1631f7aa4fac809f39f3dbcec05dbaf58e12135","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:15.323352892Z"},{"index":3,"name":"invitacion 4","scenario_hash":"3cafd203bfd2b7898f878f7d27099105304abf2ef9b4f5e098b25bfd5cc43117","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:15.323352892Z"},{"index":5,"name":"invitacion 6","scenario_hash":"42776e09641b66f32c1b2625ab34263eb7cad70765af8d5e4332a17a4c07a360","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:15.323352892Z"},{"index":7,"name":"invitacion 8","scenario_hash":"ed3c1bd2533b3a9b75c98c6bfb15c0e119738e01b90e00443f7bae356df3103d","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:15.323352892Z"}]}
# acceptance-mutation-manifest-end

Feature: invitacion
  Sumarse a un grupo con su link y cambiar de grupo.
  Los miembros de un grupo se nombran en orden de llegada; el primero lo creó.
  Todas las personas ya entraron con Google.
  «La conexión se corta sin que la app lo note» es que lo que se manda no llega mientras la app cree tener conexión.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And el grupo "Oficina" con Caro
    And Dani no tiene grupo

  # invitacion 1: el mismo link sirve para varias personas, sin confirmar
  Scenario: invitacion 1
    Given Eli no tiene grupo
    When Dani abre el link de "Casa"
    Then Dani ve la pantalla del grupo "Casa"
    When Eli abre el link de "Casa"
    Then Eli ve la pantalla del grupo "Casa"
    And Ana ve estos miembros: Ana, Beto, Dani, Eli

  # invitacion 2: abrir el link del propio grupo
  Scenario: invitacion 2
    When Beto abre el link de "Casa"
    Then Beto ve la pestaña Calendario en el mes actual
    And Beto no ve ninguna pregunta ni aviso
    And Beto ve estos miembros: Ana, Beto

  # invitacion 3: cualquier miembro genera un link nuevo, sin confirmar
  Scenario Outline: invitacion 3
    When <persona> toca "Nuevo link"
    Then Ana ve el link nuevo de "Casa"
    And Beto ve el link nuevo de "Casa"
    And Ana ve estos miembros: Ana, Beto
    When Dani abre el link anterior de "Casa"
    Then Dani queda en ningún grupo
    When Dani abre el link nuevo de "Casa"
    Then Dani queda en "Casa"

    Examples:
      | persona |
      | Ana     |
      | Beto    |

  # invitacion 4: link que ya no sirve
  Scenario Outline: invitacion 4
    When <persona> abre <link>
    Then <persona> ve el mensaje "Este link de invitación ya no sirve. Pedí uno nuevo."
    And <persona> queda en <grupo>

    Examples:
      | persona | link                          | grupo        |
      | Dani    | un link que no existe         | ningún grupo |
      | Dani    | un link reemplazado de "Casa" | ningún grupo |
      | Dani    | el link de un grupo borrado   | ningún grupo |
      | Caro    | un link reemplazado de "Casa" | "Oficina"    |

  # invitacion 5: cambiar de grupo
  Scenario: invitacion 5
    When Beto abre el link de "Oficina"
    Then Beto ve la pregunta "Vas a dejar «Casa» y pasar a «Oficina». ¿Seguro?"
    And Beto no ve ningún aviso de borrado
    When Beto confirma
    Then Beto ve la pantalla del grupo "Oficina"
    And Caro ve estos miembros: Caro, Beto
    And Ana ve estos miembros: Ana
    And Beto no ve el nombre, los miembros ni el link de "Casa"

  # invitacion 6: cancelar el cambio de grupo
  Scenario Outline: invitacion 6
    When <persona> abre el link de "<otro>"
    And <persona> cancela
    Then <persona> queda en <actual>
    And <persona> ve estos miembros: <miembros>

    Examples:
      | persona | otro    | actual    | miembros  |
      | Beto    | Oficina | "Casa"    | Ana, Beto |
      | Caro    | Casa    | "Oficina" | Caro      |

  # invitacion 7: la última persona se cambia y su grupo se borra
  Scenario: invitacion 7
    When Caro abre el link de "Casa"
    Then Caro ve la pregunta "Vas a dejar «Oficina» y pasar a «Casa». ¿Seguro?"
    And Caro ve el aviso de borrado "Sos la última persona de «Oficina». Si pasás a «Casa», «Oficina» y todo lo cargado se borran y no se pueden recuperar."
    When Caro confirma
    Then Caro ve la pantalla del grupo "Casa"
    And el grupo "Oficina" ya no existe

  # invitacion 8: si el cambio falla, el grupo no se borra
  Scenario Outline: invitacion 8
    When Caro abre el link de "Casa"
    And <problema> antes de que Caro confirme
    And Caro confirma
    Then Caro ve un aviso de que <aviso>
    And Caro queda en "Oficina"
    And Caro ve estos miembros: Caro

    Examples:
      | problema                                    | aviso               |
      | la conexión se corta sin que la app lo note | la acción falló     |
      | Ana genera un link nuevo                    | el link ya no sirve |

  # invitacion 9: alguien se suma mientras la última persona decide
  Scenario: invitacion 9
    When Caro abre el link de "Casa"
    And Dani se suma a "Oficina" antes de que Caro confirme
    And Caro confirma
    Then Caro queda en "Casa"
    And Dani ve estos miembros: Dani

  # invitacion 10: la persona queda sola mientras decide
  Scenario: invitacion 10
    When Beto abre el link de "Oficina"
    And Ana sale de "Casa" antes de que Beto confirme
    And Beto confirma
    Then Beto queda en "Casa"
    And Beto ve el aviso de borrado "Sos la última persona de «Casa». Si pasás a «Oficina», «Casa» y todo lo cargado se borran y no se pueden recuperar."
    When Beto confirma
    Then Beto queda en "Oficina"
    And el grupo "Casa" ya no existe
