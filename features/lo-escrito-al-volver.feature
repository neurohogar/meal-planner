# mutation-stamp: sha256=0f4a2fdcb5c911f726f072bb4e8eacbbf862110ccd09b507cb15acc249902f78
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-26T02:53:33.064641705Z","feature_name":"lo-escrito-al-volver","feature_path":"features/lo-escrito-al-volver.feature","background_hash":"827de45bd715c7ba5af568ac38a88fa0a6c8a8001cb978719bbbff325000469b","implementation_hash":"sha256:833c934c940d4af76f8ec0916fdbc660f30c16d519d891ba014ecd7c62fb5ba6","scenarios":[{"index":0,"name":"lo-escrito-al-volver 1","scenario_hash":"05b8284b321dcb31a558d42e05f5a4c38904110067877f26a2651590ff0bbf80","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:53:33.064641705Z"},{"index":1,"name":"lo-escrito-al-volver 2","scenario_hash":"fa15a12f3bc0e5d4c4f386d5227589d83f7be58614af66bf73e6a81565168af6","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:53:33.064641705Z"},{"index":2,"name":"lo-escrito-al-volver 3","scenario_hash":"363a39c8427112d7f4c0fa02fb3bd67493d65a2f359c4c005e5c1e25469f8230","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:53:33.064641705Z"},{"index":3,"name":"lo-escrito-al-volver 4","scenario_hash":"191f2626519f8f8c29f87176fe5042fbabad6d217d4789eeb5b2a2c74852a8c5","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:53:33.064641705Z"},{"index":4,"name":"lo-escrito-al-volver 5","scenario_hash":"73e13da6f873eee0351baaa4794004ac23ed26b56a373f013f6caa4f33564788","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:53:33.064641705Z"}]}
# acceptance-mutation-manifest-end

Feature: lo-escrito-al-volver
  Al volver de una receta, la lista de Recetas conserva lo escrito en su buscador; el buscador del día, en cambio, se cierra y se vacía al salir de él.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo.
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas». Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P tiene abierta la pestaña Calendario en el día F» es haber abierto la app y tocado el día F: se ve su detalle.
  «P vuelve atrás» es tocar el botón «Volver»; «P usa el atrás» es usar el atrás del navegador, o el gesto o el botón de atrás del teléfono.
  «P <acción>» en una tabla es hacer lo que dice esa columna, con las mismas palabras que el paso de ese nombre.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Tarta de choclo, Ensalada
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo / Cena: Ensalada

  # lo-escrito-al-volver 1: al volver de una receta con «Volver» o con el atrás, la lista de Recetas sigue con lo escrito en el buscador
  Scenario Outline: lo-escrito-al-volver 1
    Given Ana tiene abierta la pestaña Recetas
    When Ana busca "<texto>"
    And Ana toca la receta "Tarta de choclo"
    And Ana <vuelve>
    Then Ana ve la pestaña Recetas
    And Ana ve las recetas: <lista>

    Examples:
      | texto  | vuelve       | lista                             |
      | tarta  | vuelve atrás | Tarta de choclo, Tarta de zapallo |
      | choclo | usa el atrás | Tarta de choclo                   |

  # lo-escrito-al-volver 2: después de editar y guardar, al volver la lista sigue con lo escrito y muestra lo que encuentra con el nombre nuevo
  Scenario Outline: lo-escrito-al-volver 2
    Given Ana tiene abierta la pestaña Recetas
    When Ana busca "tarta"
    And Ana toca la receta "Tarta de choclo"
    And Ana toca "Editar"
    And Ana escribe "<nombre>" en el campo nombre
    And Ana toca "Guardar"
    And Ana vuelve atrás
    Then Ana ve las recetas: <lista>

    Examples:
      | nombre                  | lista                                     |
      | Tarta de choclo y queso | Tarta de choclo y queso, Tarta de zapallo |
      | Pastel de choclo        | Tarta de zapallo                          |

  # lo-escrito-al-volver 3: al borrar la receta abierta, se vuelve a la lista con lo escrito, sin esa receta
  Scenario Outline: lo-escrito-al-volver 3
    Given Ana tiene abierta la pestaña Recetas
    When Ana busca "tarta"
    And Ana toca la receta "<receta>"
    And Ana toca "Borrar"
    And Ana confirma
    Then Ana ve la pestaña Recetas
    And Ana ve las recetas: <lista>

    Examples:
      | receta           | lista            |
      | Tarta de choclo  | Tarta de zapallo |
      | Tarta de zapallo | Tarta de choclo  |

  # lo-escrito-al-volver 4: si otro miembro borra la receta que se ve, se vuelve a la lista con «Esta receta se borró.» y con lo escrito
  Scenario Outline: lo-escrito-al-volver 4
    Given Ana tiene abierta la pestaña Recetas
    When Ana busca "tarta"
    And Ana toca la receta "<receta>"
    And Beto borra la receta "<receta>"
    Then Ana ve el mensaje "Esta receta se borró."
    And Ana ve las recetas: <lista>

    Examples:
      | receta           | lista            |
      | Tarta de choclo  | Tarta de zapallo |
      | Tarta de zapallo | Tarta de choclo  |

  # lo-escrito-al-volver 5: el buscador del día no conserva lo escrito: al abrir una receta del día y volver, está cerrado
  Scenario Outline: lo-escrito-al-volver 5
    Given Ana tiene abierta la pestaña Calendario en el día 17 de diciembre de 2026
    When Ana busca "<texto>" en el almuerzo
    And Ana toca la receta "Ensalada"
    And Ana <vuelve>
    Then Ana ve el detalle del día "Jueves 17 de diciembre"
    And Ana ve el buscador cerrado

    Examples:
      | texto  | vuelve       |
      | choclo | vuelve atrás |
      | tar    | usa el atrás |
