# mutation-stamp: sha256=8efca681e366e7c8482972db94bf080e2d4d63bdec021e067408e749dad69023
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T16:04:57.812005596Z","feature_name":"entrar","feature_path":"features/entrar.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:19f95d4697b6aba1d44fdf51081664b95743ff6fb4be3ebc20a7f03f6bc12ccc","scenarios":[{"index":3,"name":"entrar 4","scenario_hash":"44f57e2160f77fa26209eb736570011bf8605f57e5f4b9137e2a6b27784b0e89","mutation_count":1,"result":{"Total":1,"Killed":1,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:04:57.812005596Z"},{"index":1,"name":"entrar 2","scenario_hash":"27a4cab02921457b08440f158d9a9ee3b8bc5378d6576ef451059afde7500e19","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-17T20:18:57.309396761Z"}]}
# acceptance-mutation-manifest-end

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
    Then Ana ve la pestaña Calendario en el mes actual
    And Ana queda en "Casa"

  # entrar 4: cerrar sesión no saca del grupo ni lo borra
  Scenario Outline: entrar 4
    Given el grupo "Casa" con <miembros>
    When Ana toca "Cerrar sesión"
    Then Ana ve la pantalla de entrada
    When Ana toca "Entrar con Google" y elige su cuenta
    Then Ana ve la pestaña Calendario en el mes actual
    And Ana ve estos miembros: <miembros>

    Examples:
      | miembros  |
      | Ana       |
      | Ana, Beto |
