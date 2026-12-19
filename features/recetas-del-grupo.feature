# mutation-stamp: sha256=02b0ce615754b965f1592df1aad5852652036124f800828ee4f29e99b4ccfc41
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-19T01:13:53.940574965Z","feature_name":"recetas-del-grupo","feature_path":"features/recetas-del-grupo.feature","background_hash":"1ed22c4783726433ff12fbb9851dd8099a88b72434037760e6430c14e32d69dc","implementation_hash":"sha256:b4c9d4059899ed819f5a6e4f82ba1c41230eedfb6e5c584bb56e8100b891b99f","scenarios":[{"index":1,"name":"recetas-del-grupo 2","scenario_hash":"b7b47ae71bdde3a4798f907ad7493d5a93658ceb7482e58520a27df302fcffe7","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:53.940574965Z"},{"index":2,"name":"recetas-del-grupo 3","scenario_hash":"26a255cdd459b3dc3e58f944b12218d2c574d4410b8f014c225aef2f05263513","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:53.940574965Z"},{"index":4,"name":"recetas-del-grupo 5","scenario_hash":"e7eb2940374ac122827d4fca76471510bcbe6cd46b54b2ba07ebeeedc4e87cba","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:53.940574965Z"},{"index":5,"name":"recetas-del-grupo 7","scenario_hash":"4f665f05e067210ed03b773ae358edb660f87bcdd187bee954d119cf2793a99c","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:53.940574965Z"},{"index":6,"name":"recetas-del-grupo 8","scenario_hash":"12966c8bde1fe517f9819c4fa53727465957016f7eaa99ffd951fa6ac18e00c3","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:53.940574965Z"}]}
# acceptance-mutation-manifest-end

Feature: recetas-del-grupo
  Las recetas son del grupo: dónde se ven, quién puede cambiarlas y cómo llegan los cambios de los demás.
  Todas las personas ya entraron con Google.
  Un ingrediente se anota «nombre (cantidad unidad)»: «Zapallo (1 kg)», «Cebolla (2)», «Sal (a gusto)», «Pimienta».
  Varios se separan con «; ». Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P toca "Editar" en "R"» es abrir R desde la lista y tocar «Editar».
  «P agrega la receta "N"» es tocar «+», escribir N en el nombre y tocar «Guardar».
  «P edita "R" y escribe "T" en el campo C» es abrir R, tocar «Editar», escribir T en C y tocar «Guardar».
  «P borra la receta "R"» es abrir R, tocar «Borrar» y confirmar.

  Background:
    Given el grupo "Casa" con Ana, Beto

  # recetas-del-grupo 1: al abrir la app se ve la pestaña Calendario en el mes actual, la barra de navegación muestra Calendario, Recetas y Compras, en ese orden, y la pantalla del grupo se abre desde el encabezado
  Scenario: recetas-del-grupo 1
    When Ana abre la app
    Then Ana ve la pestaña Calendario en el mes actual
    And Ana ve en la barra de navegación las pestañas: Calendario, Recetas, Compras
    When Ana toca la pestaña Recetas
    Then Ana ve la pestaña Recetas
    When Ana abre el grupo desde el encabezado
    Then Ana ve la pantalla del grupo "Casa"

  # recetas-del-grupo 2: todos los miembros agregan, editan y borran por igual
  Scenario Outline: recetas-del-grupo 2
    When <autor> agrega la receta "Limonada"
    And <editor> edita "Limonada" y escribe "Limonada de menta" en el campo nombre
    Then <autor> ve las recetas: Limonada de menta
    When <borra> borra la receta "Limonada de menta"
    Then las recetas de "Casa" son: ninguna

    Examples:
      | autor | editor | borra |
      | Ana   | Beto   | Ana   |
      | Beto  | Ana    | Ana   |

  # recetas-del-grupo 3: quien no es del grupo no ve sus recetas
  Scenario Outline: recetas-del-grupo 3
    Given "Casa" tiene las recetas: Limonada
    And el grupo "Oficina" con Caro
    And Dani no tiene grupo
    When <persona> abre la app
    Then <persona> no ve ninguna receta de "Casa"

    Examples:
      | persona |
      | Caro    |
      | Dani    |

  # recetas-del-grupo 4: lo que agrega, edita o borra otro miembro aparece en la lista sin recargar
  Scenario: recetas-del-grupo 4
    Given "Casa" tiene las recetas: Limonada, Tarta de zapallo
    And Ana tiene abierta la pestaña Recetas
    When Beto agrega la receta "Ensalada"
    Then Ana ve las recetas: Ensalada, Limonada, Tarta de zapallo
    When Beto edita "Limonada" y escribe "Limonada de menta" en el campo nombre
    Then Ana ve las recetas: Ensalada, Limonada de menta, Tarta de zapallo
    When Beto borra la receta "Tarta de zapallo"
    Then Ana ve las recetas: Ensalada, Limonada de menta

  # recetas-del-grupo 5: lo que cambia otro miembro aparece sin recargar en la receta abierta sin editar, que se actualiza entera
  Scenario Outline: recetas-del-grupo 5
    Given "Casa" tiene las recetas: Tarta de zapallo
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Cebolla (2); Sal (a gusto)
    And la receta "Tarta de zapallo" tiene 4 porciones
    And la receta "Tarta de zapallo" tiene 30 g de carbohidratos por porción
    And la receta "Tarta de zapallo" tiene la nota "Al horno 40 minutos"
    And Ana tiene abierta la receta "Tarta de zapallo"
    When Beto toca "Editar" en "Tarta de zapallo"
    And Beto escribe "<nombre>" en el campo nombre
    And Beto cambia el ingrediente "Cebolla" a "<ingrediente>" con cantidad "<cantidad>" y unidad ""
    And Beto quita el ingrediente "Sal"
    And Beto escribe "<porciones>" en el campo porciones
    And Beto escribe "<carbohidratos>" en el campo carbohidratos por porción
    And Beto escribe "<nota>" en el campo nota
    And Beto toca "Guardar"
    Then Ana ve la receta "<nombre>"
    And Ana ve los ingredientes: <ingredientes>
    And Ana ve las porciones: <porciones_vistas>
    And Ana ve los carbohidratos por porción: <carbohidratos_vistos>
    And Ana ve la nota: <nota_vista>

    Examples:
      | nombre            | ingrediente    | cantidad | porciones | carbohidratos | nota                | ingredientes                       | porciones_vistas  | carbohidratos_vistos | nota_vista          |
      | Tarta de calabaza | Cebolla morada | 3        | 6         | 28            | Al horno 30 minutos | Zapallo (1 kg); Cebolla morada (3) | Rinde 6 porciones | 28                   | Al horno 30 minutos |
      | Tarta de zapallo  | Cebolla        | 2        |           |               |                     | Zapallo (1 kg); Cebolla (2)        | ninguna           | ninguno              | ninguna             |

  # recetas-del-grupo 7: si otro miembro borra la receta que se ve o se edita, se vuelve a la lista con un aviso y no se guarda nada
  Scenario Outline: recetas-del-grupo 7
    Given "Casa" tiene las recetas: Limonada, Tarta de zapallo
    And Ana tiene abierta <pantalla>
    When Beto borra la receta "Tarta de zapallo"
    Then Ana ve la pestaña Recetas
    And Ana ve el mensaje "Esta receta se borró."
    And las recetas de "Casa" son: Limonada

    Examples:
      | pantalla                                                 |
      | la receta "Tarta de zapallo"                             |
      | la edición de "Tarta de zapallo" con cambios sin guardar |

  # recetas-del-grupo 8: si falla agregar, editar o borrar, se avisa y no cambia nada
  Scenario Outline: recetas-del-grupo 8
    Given "Casa" tiene las recetas: Limonada
    When Ana quiere <accion> y la acción falla
    Then Ana ve un aviso de que la acción falló
    And las recetas de "Casa" son: Limonada
    And la receta "Limonada" sigue como estaba

    Examples:
      | accion                                   |
      | agregar la receta "Tarta de zapallo"     |
      | cambiar el nombre de "Limonada" a "Jugo" |
      | borrar la receta "Limonada"              |
