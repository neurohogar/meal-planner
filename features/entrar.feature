Feature: entrar
  Entrar con Google, seguir adentro y cerrar sesión.
  Los miembros de un grupo se nombran en orden de llegada; el primero lo creó.

  # entrar 1: cualquiera entra con Google
  Scenario: entrar 1
    Given Ana todavía no entró
    When Ana abre la app
    Then Ana ve la pantalla de entrada
    When Ana toca "Entrar con Google" y elige su cuenta
    Then Ana ve la pantalla sin grupo
    And Ana ve la opción "Crear un grupo"
    And Ana ve que para sumarse a un grupo existente tiene que abrir su link

  # entrar 2: si la entrada con Google no sale, no se pierde la invitación
  Scenario Outline: entrar 2
    Given el grupo "Casa" con Beto
    And Ana todavía no entró
    When Ana abre el link de "Casa"
    And Ana toca "Entrar con Google" y <problema>
    Then Ana ve la pantalla de entrada
    And Ana ve un aviso de que no pudo entrar
    When Ana toca "Entrar con Google" y elige su cuenta
    Then Ana ve la pantalla del grupo "Casa"
    And Beto ve estos miembros: Beto, Ana

    Examples:
      | problema     |
      | cancela      |
      | Google falla |

  # entrar 3: la sesión queda abierta
  Scenario: entrar 3
    Given el grupo "Casa" con Ana, Beto
    When Ana cierra la app y la vuelve a abrir
    Then Ana ve la pantalla del grupo "Casa"

  # entrar 4: cerrar sesión no saca del grupo ni lo borra
  Scenario Outline: entrar 4
    Given el grupo "Casa" con <miembros>
    When Ana toca "Cerrar sesión"
    Then Ana ve la pantalla de entrada
    When Ana toca "Entrar con Google" y elige su cuenta
    Then Ana ve la pantalla del grupo "Casa"
    And Ana ve estos miembros: <miembros>

    Examples:
      | miembros  |
      | Ana       |
      | Ana, Beto |
