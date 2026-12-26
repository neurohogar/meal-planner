# mutation-stamp: sha256=fdf86e0c18a3c38dc2a7522b2f0ebd5ae419be8d6e8d3825d77b249fe0f3691b
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-26T02:33:57.571375615Z","feature_name":"atras","feature_path":"features/atras.feature","background_hash":"258afd47daf1e69af941c69354b71a29d769e6f8842eda5f3963b543aec22eaa","implementation_hash":"sha256:02b4becc40f2a1e835a053ad7035be291edcbe6334d553a2ef5fdb754db7cefb","scenarios":[{"index":0,"name":"atras 1","scenario_hash":"acfd58a0ba2204a39d6881ffd3c74e4547a918ab78c87f3d47316d03658ee6ee","mutation_count":27,"result":{"Total":27,"Killed":27,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:33:57.571375615Z"},{"index":1,"name":"atras 2","scenario_hash":"555706fc094b07887337ff4cc3ec3a6c40bc744b9648b381ea04cfe0433724af","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:33:57.571375615Z"},{"index":2,"name":"atras 3","scenario_hash":"61c2bb19cd4e891dced9eaca158e13b564f1b5222432c69ce1a45f7f19f611ed","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:33:57.571375615Z"},{"index":3,"name":"atras 4","scenario_hash":"33f46d242db1d895d5115226de053153272a5876437be196eabd3c23bdb1679f","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:33:57.571375615Z"},{"index":4,"name":"atras 5","scenario_hash":"d62283c741d7e6e0645f97bf3ac210ba4ed0edcf8fbe90629c9a3642c559b1b1","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:33:57.571375615Z"},{"index":5,"name":"atras 6","scenario_hash":"d12ffca9df7552051e5f6c2240bb1647930090f437d650806bf264eb8971af64","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:33:57.571375615Z"},{"index":6,"name":"atras 7","scenario_hash":"7e4e8b0b2dd1d195d3beafb3591931d7417fb45cd878f9d5204f3632894eb64b","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:33:57.571375615Z"},{"index":7,"name":"atras 8","scenario_hash":"6902660fcb35ae9f111fc02ed26cfcd3f932ab2428cdfe68ed55c87f8b399e8d","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:33:57.571375615Z"},{"index":8,"name":"atras 9","scenario_hash":"ad032e35c877cb6aa1f756db05e1195d00a9b30d5c4736dd97965808f4700075","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:33:57.571375615Z"},{"index":9,"name":"atras 10","scenario_hash":"09122ebf73ce7ad183e0c6f817a568fbe782d373e82489eae4688ae8065e2ff0","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:33:57.571375615Z"},{"index":10,"name":"atras 11","scenario_hash":"bd57f14d99c056c402602bdb250b3d90adcde215c7ff5820479461254e958f7c","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:33:57.571375615Z"}]}
# acceptance-mutation-manifest-end

Feature: atras
  El atrás del navegador, y el gesto o el botón de atrás del teléfono: a qué pantalla de la app lleva y cuándo sale de la app.
  Todas las personas ya entraron con Google, salvo las que «todavía no entró». «Hoy» es la fecha del dispositivo.
  «P usa el atrás» es usar el atrás del navegador, o el gesto o el botón de atrás del teléfono. «P vuelve atrás» es tocar el botón «Volver» de la pantalla que se ve.
  «P sale de la app» es que ese atrás queda en manos del navegador: la app no muestra otra pantalla suya ni agrega ninguna pregunta ni aviso.
  «P tiene abierta X» es haber abierto la app y llegado a X tocando, sin usar el atrás:
  «la pestaña Calendario en el día F» es el detalle del día F; «la receta "R"» es R abierta desde la lista de Recetas, y «la receta "R" desde el día F», R tocada en el detalle del día F;
  «el formulario de receta nueva» es el que abre «+» en Recetas, y «el formulario de «Crear «T»» en el día F», el que abre «Crear «T»» desde el buscador del almuerzo del día F;
  «la pantalla del grupo» es abrir el grupo desde el encabezado con la pestaña Calendario a la vista, y «la pantalla del grupo desde la pestaña X», con la pestaña X a la vista;
  «la pantalla sin grupo» es la que ve al abrir la app quien no tiene grupo, y «la pantalla «Crear un grupo»», la que se abre al tocar «Crear un grupo» en ella.
  «P <acción>» en una tabla es hacer lo que dice esa columna, con las mismas palabras que el paso de ese nombre («cancela», «usa el atrás», «sale del grupo», «toca "Cerrar sesión"»…).
  «P cierra la app y la vuelve a abrir» vale también para recargar: recargar es abrir la app.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And el grupo "Oficina" con Caro
    And Dani no tiene grupo
    And Eli todavía no entró
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Ensalada
    And "Casa" tiene el 5 de enero de 2027: Cena: Ensalada

  # atras 1: el atrás lleva a la pantalla anterior dentro de la app: del día al mes que se miraba, de un formulario sin cambios adonde lleva «Cancelar», de Recetas o Compras al Calendario, de la pantalla del grupo a la pestaña que se veía y de «Crear un grupo» a la pantalla sin grupo
  Scenario Outline: atras 1
    Given <persona> tiene abierta <pantalla>
    When <persona> usa el atrás
    Then <persona> ve <llega>

    Examples:
      | persona | pantalla                                                               | llega                                       |
      | Ana     | la pestaña Calendario en el día 5 de enero de 2027                     | el mes "Enero 2027"                         |
      | Ana     | el formulario de receta nueva                                          | la pestaña Recetas                          |
      | Ana     | el formulario de «Crear «Milanesas»» en el día 17 de diciembre de 2026 | el detalle del día "Jueves 17 de diciembre" |
      | Ana     | la pestaña Recetas                                                     | la pestaña Calendario en el mes actual      |
      | Ana     | la pestaña Compras                                                     | la pestaña Calendario en el mes actual      |
      | Ana     | la pantalla del grupo                                                  | la pestaña Calendario en el mes actual      |
      | Ana     | la pantalla del grupo desde la pestaña Recetas                         | la pestaña Recetas                          |
      | Ana     | la pantalla del grupo desde la pestaña Compras                         | la pestaña Compras en "Esta semana"         |
      | Dani    | la pantalla «Crear un grupo»                                           | la pantalla sin grupo                       |

  # atras 2: de una receta, el atrás va a la lista o al día desde donde se abrió, y del formulario a la receta; cada atrás deshace un paso hasta el Calendario, y desde ahí sale de la app
  Scenario Outline: atras 2
    Given Ana tiene abierta <abierta>
    When Ana toca "Editar"
    And Ana usa el atrás
    Then Ana ve la receta "<receta>"
    When Ana usa el atrás
    Then Ana ve <vuelta>
    When Ana usa el atrás
    Then Ana ve <despues>
    When Ana usa el atrás
    Then Ana sale de la app

    Examples:
      | abierta                                            | receta           | vuelta                                 | despues                                |
      | la receta "Tarta de zapallo"                       | Tarta de zapallo | la pestaña Recetas                     | la pestaña Calendario en el mes actual |
      | la receta "Ensalada" desde el día 5 de enero de 2027 | Ensalada       | el detalle del día "Martes 5 de enero" | el mes "Enero 2027"                    |

  # atras 3: al terminar de crear un grupo, de unirse o de pasarse a otro, el atrás desde la pantalla del grupo lleva al Calendario, y desde ahí sale de la app: no vuelve a abrir el link ni a lo de antes
  Scenario Outline: atras 3
    Given <persona> tiene abierta <antes>
    When <persona> <accion>
    Then <persona> ve la pantalla del grupo "<grupo>"
    When <persona> usa el atrás
    Then <persona> ve la pestaña Calendario en el mes actual
    When <persona> usa el atrás
    Then <persona> sale de la app

    Examples:
      | persona | antes                                                   | accion                             | grupo   |
      | Dani    | la pantalla sin grupo                                   | abre el link de "Casa"             | Casa    |
      | Dani    | la pantalla «Crear un grupo»                            | crea un grupo con el nombre "Club" | Club    |
      | Ana     | la pestaña Calendario en el día 17 de diciembre de 2026 | se pasa a "Oficina"                | Oficina |

  # atras 4: cambiar de mes, elegir un rango, escribir en un buscador y tocar pestañas no cuentan: desde Recetas o Compras el atrás va directo al Calendario, en el mes que se miraba, y desde ahí sale de la app; cada pestaña sigue recordando su mes y su rango
  Scenario Outline: atras 4
    Given Ana tiene abierta la pestaña Calendario
    When Ana toca "<flecha>" <veces> veces
    And Ana toca la pestaña Compras
    And Ana elige el rango "<rango>"
    And Ana toca la pestaña Recetas
    And Ana busca "tarta"
    And Ana usa el atrás
    Then Ana ve el mes "<mes>"
    When Ana toca la pestaña Compras
    Then Ana ve la pestaña Compras en "<rango>"
    When Ana usa el atrás
    Then Ana ve el mes "<mes>"
    When Ana usa el atrás
    Then Ana sale de la app

    Examples:
      | flecha | veces | rango            | mes          |
      | ◀      | 2     | Semana que viene | Octubre 2026 |
      | ▶      | 1     | Este mes         | Enero 2027   |

  # atras 5: en la primera pantalla (la de entrada, la sin grupo o la que se ve al abrir la app) el atrás sale de la app, sin pregunta ni aviso
  Scenario Outline: atras 5
    When <persona> abre la app
    Then <persona> ve <pantalla>
    When <persona> usa el atrás
    Then <persona> sale de la app

    Examples:
      | persona | pantalla                               |
      | Eli     | la pantalla de entrada                 |
      | Dani    | la pantalla sin grupo                  |
      | Ana     | la pestaña Calendario en el mes actual |

  # atras 6: después de entrar, el atrás nunca vuelve a la pantalla de entrada
  Scenario Outline: atras 6
    Given <persona> todavía no entró
    When <persona> abre la app
    And <persona> toca "Entrar con Google" y elige su cuenta
    Then <persona> ve <pantalla>
    When <persona> usa el atrás
    Then <persona> sale de la app

    Examples:
      | persona | pantalla                               |
      | Dani    | la pantalla sin grupo                  |
      | Ana     | la pestaña Calendario en el mes actual |

  # atras 7: quien entra con un link de invitación y se suma no vuelve con el atrás a la pantalla de entrada ni al link
  Scenario Outline: atras 7
    When Eli abre el link de "<grupo>"
    And Eli toca "Entrar con Google" y elige su cuenta
    Then Eli ve la pantalla del grupo "<grupo>"
    When Eli usa el atrás
    Then Eli ve la pestaña Calendario en el mes actual
    When Eli usa el atrás
    Then Eli sale de la app

    Examples:
      | grupo   |
      | Casa    |
      | Oficina |

  # atras 8: la pregunta de cambio de grupo se cierra con «Cancelar» o con el atrás, sin cambiar nada, y el atrás no la vuelve a abrir
  Scenario Outline: atras 8
    Given Ana tiene abierta la pestaña Calendario en el día 17 de diciembre de 2026
    When Ana abre el link de "Oficina"
    And Ana <respuesta>
    Then Ana no ve ninguna pregunta ni aviso
    And Ana queda en "Casa"
    And Ana ve la pestaña Calendario en el mes actual
    When Ana usa el atrás
    Then Ana sale de la app

    Examples:
      | respuesta    |
      | cancela      |
      | usa el atrás |

  # atras 9: después de salir del grupo o de cerrar sesión, el atrás no vuelve a pantallas del grupo anterior
  Scenario Outline: atras 9
    Given Ana tiene abierta la pestaña Calendario en el día 17 de diciembre de 2026
    And Ana abre el grupo desde el encabezado
    When Ana <accion>
    Then Ana ve <pantalla>
    When Ana usa el atrás
    Then Ana sale de la app

    Examples:
      | accion               | pantalla               |
      | sale del grupo       | la pantalla sin grupo  |
      | toca "Cerrar sesión" | la pantalla de entrada |

  # atras 10: a quien sacan del grupo con la app abierta, el atrás no lo lleva a pantallas del grupo anterior
  Scenario Outline: atras 10
    Given Beto tiene abierta <pantalla>
    When Ana saca a Beto
    Then Beto ve la pantalla sin grupo
    When Beto usa el atrás
    Then Beto sale de la app

    Examples:
      | pantalla                                                |
      | la pestaña Calendario en el día 17 de diciembre de 2026 |
      | la receta "Ensalada"                                    |

  # atras 11: recargar es abrir la app: se ve el Calendario en el mes actual, con la lista arrancando en hoy, y el atrás arranca de cero desde ahí
  Scenario Outline: atras 11
    Given Ana tiene abierta <pantalla>
    When Ana cierra la app y la vuelve a abrir
    Then Ana ve la pestaña Calendario en el mes actual
    And Ana ve la lista arrancando en "Jueves 17"
    When Ana usa el atrás
    Then Ana sale de la app

    Examples:
      | pantalla                                             |
      | la pestaña Calendario en el día 5 de enero de 2027   |
      | la receta "Ensalada" desde el día 5 de enero de 2027 |
      | la pestaña Compras                                   |
