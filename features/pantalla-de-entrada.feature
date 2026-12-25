# mutation-stamp: sha256=de01a2a33e0363d117c243e7b7884a0f22a9f8a4d3938f994aa6415320855055
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-25T19:19:10.792870541Z","feature_name":"pantalla-de-entrada","feature_path":"features/pantalla-de-entrada.feature","background_hash":"6ec1b190dffe2da17ad04209ce3d51f5a3f18613c8e965135351aa0b916a34e3","implementation_hash":"sha256:2f5d73151ee44d11c49615f3f7f0d31c8a86a4542aef9c3150dab9d60168d523","scenarios":[{"index":0,"name":"pantalla-de-entrada 1","scenario_hash":"ffe286f764dca15afc048eda4f9a2e8f5f959fd333f8b7198bf9a97f65bc77fd","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T19:19:10.792870541Z"},{"index":1,"name":"pantalla-de-entrada 2","scenario_hash":"4cabcf473beb6296cfa74356e5b40aef1af438ad36f5a07cdeeeb9f43b52a525","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T19:19:10.792870541Z"},{"index":2,"name":"pantalla-de-entrada 3","scenario_hash":"71f8a1c64704773dc4504ee87ffc50a1b433ffd5d7a41812a0091cb3aa2b2b20","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-25T19:19:10.792870541Z"}]}
# acceptance-mutation-manifest-end

Feature: pantalla-de-entrada
  Lo que dice la pantalla de entrada, con y sin link de invitación, y qué pasa con el link al entrar.
  Los miembros de un grupo se nombran en orden de llegada; el primero lo creó.
  «P todavía no entró» es que P no tiene la sesión abierta en su dispositivo, aunque sea de un grupo.
  «P abre la app» es abrirla sin link; «P abre el link de "G"», abrir el link vigente de G.
  «P ve arriba de "Entrar con Google": "D" y "T"» es que la pantalla de entrada muestra, arriba del botón «Entrar con Google», el texto D destacado y el texto T, y ningún otro de esos textos.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And el grupo "Oficina" con Caro

  # pantalla-de-entrada 1: sin link, la entrada dice para qué sirve la app; con un link de invitación, dice que invitaron a la persona, sin nombrar el grupo
  Scenario Outline: pantalla-de-entrada 1
    Given Dani todavía no entró
    When Dani abre <que>
    Then Dani ve la pantalla de entrada
    And Dani ve arriba de "Entrar con Google": "<destacado>" y "<texto>"
    And Dani no ve el nombre, los miembros ni el link de "Casa"

    Examples:
      | que               | destacado                                             | texto                                                                                   |
      | la app            | Elegí qué comen en el mes y sacá la lista de compras. | Compartilo con tu casa: todos ven y cambian el mismo menú.                              |
      | el link de "Casa" | Te invitaron a un grupo de Menú.                      | Entrá con Google para sumarte y ver las recetas, el calendario y las compras del grupo. |

  # pantalla-de-entrada 2: si se cancela la entrada con Google, la pantalla de entrada vuelve con el aviso y con los mismos textos de antes
  Scenario Outline: pantalla-de-entrada 2
    Given Dani todavía no entró
    When Dani abre <que>
    And Dani toca "Entrar con Google" y cancela
    Then Dani ve la pantalla de entrada
    And Dani ve un aviso de que no pudo entrar
    And Dani ve arriba de "Entrar con Google": "<destacado>" y "<texto>"

    Examples:
      | que               | destacado                                             | texto                                                                                   |
      | la app            | Elegí qué comen en el mes y sacá la lista de compras. | Compartilo con tu casa: todos ven y cambian el mismo menú.                              |
      | el link de "Casa" | Te invitaron a un grupo de Menú.                      | Entrá con Google para sumarte y ver las recetas, el calendario y las compras del grupo. |

  # pantalla-de-entrada 3: un link que ya no sirve no se revisa antes de entrar: la entrada muestra la invitación y el link se rechaza al entrar con Google
  Scenario Outline: pantalla-de-entrada 3
    Given <persona> todavía no entró
    When <persona> abre <link>
    Then <persona> ve arriba de "Entrar con Google": "Te invitaron a un grupo de Menú." y "Entrá con Google para sumarte y ver las recetas, el calendario y las compras del grupo."
    When <persona> toca "Entrar con Google" y elige su cuenta
    Then <persona> ve el mensaje "Este link de invitación ya no sirve. Pedí uno nuevo."
    And <persona> queda en <grupo>

    Examples:
      | persona | link                          | grupo        |
      | Dani    | un link que no existe         | ningún grupo |
      | Caro    | un link reemplazado de "Casa" | "Oficina"    |

  # pantalla-de-entrada 4: al entrar con el link del propio grupo se entra normalmente; con el de otro grupo sale la pregunta de cambio de grupo
  Scenario: pantalla-de-entrada 4
    Given Beto todavía no entró
    And Caro todavía no entró
    When Beto abre el link de "Casa"
    And Beto toca "Entrar con Google" y elige su cuenta
    Then Beto ve la pestaña Calendario en el mes actual
    And Beto no ve ninguna pregunta ni aviso
    And Beto queda en "Casa"
    When Caro abre el link de "Casa"
    And Caro toca "Entrar con Google" y elige su cuenta
    Then Caro ve la pregunta "Vas a dejar «Oficina» y pasar a «Casa». ¿Seguro?"
    And Caro queda en "Oficina"
