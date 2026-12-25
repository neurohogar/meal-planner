# mutation-stamp: sha256=465fc7095f5c76ee8f386d5571434a6cc9b7df297aa226e30f09841fd8e42dab
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-19T01:13:53.294849093Z","feature_name":"compras-del-grupo","feature_path":"features/compras-del-grupo.feature","background_hash":"bee58eb254e425437bc8a0e6f4ab269d2fe16dd40d47bfe030db825289d2dddb","implementation_hash":"sha256:5b5494c904af5dbea17826a66978329960a2f53eb86465cdb5b935f178499de2","scenarios":[{"index":0,"name":"compras-del-grupo 1","scenario_hash":"2b245f328f51f31f57d8a08fd49f1f89d5aa7365abe6c8e9755c776f53cf212b","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:53.294849093Z"},{"index":1,"name":"compras-del-grupo 2","scenario_hash":"9949a313231ae66f0f511d3e920424b0a0993619954c23eb2e991e67c12f8836","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:53.294849093Z"},{"index":2,"name":"compras-del-grupo 3","scenario_hash":"d29b2a318ff628065c88ca229cab719004966ee76d9a158b9fd75bc7b55f2bba","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:53.294849093Z"},{"index":3,"name":"compras-del-grupo 4","scenario_hash":"fb31907cc50022dc47b3dcda8b461639bfce39321300aa92830031b7e8825a86","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:53.294849093Z"},{"index":4,"name":"compras-del-grupo 5","scenario_hash":"154b719c0237b11151fa06af3d0d4338024595912764d51f368adc9275ef0d87","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:53.294849093Z"},{"index":5,"name":"compras-del-grupo 6","scenario_hash":"0c68a16fd89d1860d6efb0c728f778be6d15bc7dc4ae353cf0e78c802a556b68","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:13:53.294849093Z"}]}
# acceptance-mutation-manifest-end

Feature: compras-del-grupo
  La lista de compras y sus tildes son del grupo: quién los ve y los cambia, qué les pasa cuando alguien sale o el grupo se borra, y cómo llegan los cambios de los demás.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo; «Esta semana» va del 13 al 19 de diciembre.
  Un ingrediente se anota «nombre (cantidad unidad)»: «Zapallo (1 kg)», «Lechuga (1)», «Ajo». Varios se separan con «; ».
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas».
  La lista se anota con cada ítem tal como se ve, en el orden en que se ven, separados con «; ». Un ítem tildado lleva «✓ » adelante: se ve tachado, en la parte de los tildados.
  Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P tiene abierta la pestaña Compras» es haber abierto la app y tocado la pestaña Compras, que muestra «Esta semana».
  «P tilda "X"» es tocar el tilde del ítem sin tildar que se ve como X; «P destilda "X"» es tocar el tilde del ítem tildado que se ve como X.
  «P quiere tildar "X" y es rechazado» es que P tilda X, el tilde llega y no se acepta. Lo mismo con destildar.
  «P agrega "R" en el almuerzo del F» es abrir el día F en la pestaña Calendario, buscar R en el buscador del almuerzo y tocar el resultado R.
  «P quita "R" del almuerzo del F» es abrir el día F y tocar la cruz de R en el almuerzo.
  «P toca "Editar" en "R"» es tocar la pestaña Recetas, abrir R desde la lista y tocar «Editar».
  «P borra la receta "R"» es tocar la pestaña Recetas, abrir R desde la lista, tocar «Borrar» y confirmar.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Ensalada, Tortilla
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Cebolla (300 g); Huevos (2); Ajo
    And la receta "Ensalada" tiene los ingredientes: Lechuga (1); Huevos; Ajo
    And la receta "Tortilla" tiene los ingredientes: Huevos (3); Papa (1 kg)
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo / Cena: Ensalada

  # compras-del-grupo 1: todos los miembros ven la misma lista y tildan y destildan por igual; el tilde de otro miembro aparece sin recargar y queda el último que se guardó
  Scenario Outline: compras-del-grupo 1
    Given Ana tiene abierta la pestaña Compras
    And Beto tiene abierta la pestaña Compras
    When <primero> tilda "Cebolla 300 g"
    Then <segundo> ve la lista: Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g
    When <segundo> destilda "Cebolla 300 g"
    Then <primero> ve la lista: Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg
    And <segundo> ve la lista: Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg

    Examples:
      | primero | segundo |
      | Ana     | Beto    |
      | Beto    | Ana     |

  # compras-del-grupo 2: quien no es del grupo no ve su lista ni sus tildes
  Scenario Outline: compras-del-grupo 2
    Given el grupo "Oficina" con Caro
    And Dani no tiene grupo
    And Ana tiene abierta la pestaña Compras
    When Ana tilda "Cebolla 300 g"
    And <persona> abre la app
    Then <persona> no ve la lista de compras ni los tildes de "Casa"

    Examples:
      | persona |
      | Caro    |
      | Dani    |

  # compras-del-grupo 3: si una persona deja el grupo, sus tildes quedan para los demás
  Scenario Outline: compras-del-grupo 3
    Given el grupo "Oficina" con Caro
    And Ana tiene abierta la pestaña Compras
    When Ana tilda "Cebolla 300 g"
    And Ana <se_va>
    Then Ana no ve la lista de compras ni los tildes de "Casa"
    When Beto abre la app
    And Beto toca la pestaña Compras
    Then Beto ve la lista: Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g

    Examples:
      | se_va               |
      | sale del grupo      |
      | se pasa a "Oficina" |

  # compras-del-grupo 4: si el grupo se borra, sus tildes se borran con él
  Scenario Outline: compras-del-grupo 4
    Given el grupo "Oficina" con Caro
    And "Oficina" tiene las recetas: Guiso de lentejas
    And la receta "Guiso de lentejas" tiene los ingredientes: Lentejas (500 g)
    And "Oficina" tiene el 17 de diciembre de 2026: Almuerzo: Guiso de lentejas
    And Caro tiene abierta la pestaña Compras
    When Caro tilda "Lentejas 500 g"
    And Caro <se_va>
    Then el grupo "Oficina" ya no existe
    And no queda ningún tilde de "Oficina"

    Examples:
      | se_va            |
      | sale del grupo   |
      | se pasa a "Casa" |

  # compras-del-grupo 5: lo que otro miembro cambia en el calendario o en las recetas aparece en la lista sin recargar
  Scenario Outline: compras-del-grupo 5
    Given la receta "Tortilla" tiene 2 porciones
    And Ana tiene abierta la pestaña Compras
    When Beto agrega "Tortilla" en el almuerzo del 18 de diciembre de 2026
    Then Ana ve la lista: Ajo; Cebolla 300 g; Huevos 5 y más; Lechuga 1; Papa 1 kg; Zapallo 1 kg
    When Beto escribe "<personas>" en Personas del almuerzo
    Then Ana ve la lista: <con_personas>
    When Beto quita "Tarta de zapallo" del almuerzo del 17 de diciembre de 2026
    Then Ana ve la lista: <sin_tarta>
    When Beto toca "Editar" en "Ensalada"
    And Beto cambia el ingrediente "Lechuga" a "Rúcula" con cantidad "1" y unidad "atado"
    And Beto toca "Guardar"
    Then Ana ve la lista: <editada>
    When Beto borra la receta "Tortilla"
    Then Ana ve la lista: Ajo; Huevos; Rúcula 1 atado

    Examples:
      | personas | con_personas                                                               | sin_tarta                                     | editada                                            |
      | 4        | Ajo; Cebolla 300 g; Huevos 8 y más; Lechuga 1; Papa 2 kg; Zapallo 1 kg     | Ajo; Huevos 6 y más; Lechuga 1; Papa 2 kg     | Ajo; Huevos 6 y más; Papa 2 kg; Rúcula 1 atado     |
      | 1        | Ajo; Cebolla 300 g; Huevos 3,5 y más; Lechuga 1; Papa 0,5 kg; Zapallo 1 kg | Ajo; Huevos 1,5 y más; Lechuga 1; Papa 0,5 kg | Ajo; Huevos 1,5 y más; Papa 0,5 kg; Rúcula 1 atado |

  # compras-del-grupo 6: si el tilde llega y es rechazado, se avisa y el ítem vuelve a como estaba
  Scenario Outline: compras-del-grupo 6
    Given Ana tiene abierta la pestaña Compras
    When Ana tilda "Ajo"
    And Ana quiere <accion> y es rechazado
    Then Ana ve un aviso de que la acción falló
    And Ana ve la lista: Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo
    When Beto abre la app
    And Beto toca la pestaña Compras
    Then Beto ve la lista: Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo

    Examples:
      | accion                 |
      | tildar "Cebolla 300 g" |
      | destildar "Ajo"        |
