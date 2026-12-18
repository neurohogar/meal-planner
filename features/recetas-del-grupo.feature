Feature: recetas-del-grupo
  Las recetas son del grupo: dónde se ven, quién puede cambiarlas y cómo llegan los cambios de los demás.
  Todas las personas ya entraron con Google.
  «P agrega la receta "N"» es tocar «+», escribir N en el nombre y tocar «Guardar».
  «P edita "R" y escribe "T" en el campo C» es abrir R, tocar «Editar», escribir T en C y tocar «Guardar».
  «P borra la receta "R"» es abrir R, tocar «Borrar» y confirmar.

  Background:
    Given el grupo "Casa" con Ana, Beto

  # recetas-del-grupo 1: al abrir la app se ve la pestaña Recetas, y la pantalla del grupo se abre desde el encabezado
  Scenario: recetas-del-grupo 1
    When Ana abre la app
    Then Ana ve la pestaña Recetas
    And Ana ve en la barra de abajo solo la pestaña Recetas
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

  # recetas-del-grupo 5: lo que cambia otro miembro aparece sin recargar en la receta abierta
  Scenario: recetas-del-grupo 5
    Given "Casa" tiene las recetas: Tarta de zapallo
    And la receta "Tarta de zapallo" tiene la nota "Al horno 40 minutos"
    And Ana tiene abierta la receta "Tarta de zapallo"
    When Beto edita "Tarta de zapallo" y escribe "Al horno 30 minutos" en el campo nota
    Then Ana ve la nota: Al horno 30 minutos

  # recetas-del-grupo 6: si dos personas editan la misma receta, queda lo último que se guardó
  Scenario Outline: recetas-del-grupo 6
    Given "Casa" tiene las recetas: Tarta de zapallo
    And la receta "Tarta de zapallo" tiene la nota "Al horno 40 minutos"
    When Ana toca "Editar" en "Tarta de zapallo"
    And Beto toca "Editar" en "Tarta de zapallo"
    And Ana escribe "Al horno 30 minutos" en el campo nota
    And Beto escribe "Al horno 50 minutos" en el campo nota
    And <primero> toca "Guardar"
    And <segundo> toca "Guardar"
    Then Ana ve la nota: <queda>
    And Beto ve la nota: <queda>

    Examples:
      | primero | segundo | queda               |
      | Ana     | Beto    | Al horno 50 minutos |
      | Beto    | Ana     | Al horno 30 minutos |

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
      | accion                                    |
      | agregar la receta "Tarta de zapallo"      |
      | cambiar el nombre de "Limonada" a "Jugo"  |
      | borrar la receta "Limonada"               |
