# mutation-stamp: sha256=e231a63e8a38316446cc3e9516b3b2b0ee1dc5ede05448b91ce6ea14ef357a9e
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T16:11:50.819503675Z","feature_name":"editar-receta","feature_path":"features/editar-receta.feature","background_hash":"ab3b8390b78ab811b38b4be5ef1fa00b2b7da79abdf41e9852e3901506cbd924","implementation_hash":"sha256:391318ec09515d2846392ad7913792bef37632778b49b73e5b06e7a45ebc61b1","scenarios":[{"index":0,"name":"editar-receta 1","scenario_hash":"f5af924ab8bda38ee18482eeeb13b00f0167e672fab960e1c5815b7244697f6e","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:50.819503675Z"},{"index":1,"name":"editar-receta 2","scenario_hash":"c0ff2f55d071bbc85f4daf1e3bae512841f523c17f60dbbf4ea5e268488cfc36","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:50.819503675Z"},{"index":2,"name":"editar-receta 3","scenario_hash":"1b1c699ade0e991502e7b07b3ed4fdbe34bc557ea08b69c0067d7ffc93ce4f2c","mutation_count":18,"result":{"Total":18,"Killed":18,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:50.819503675Z"},{"index":3,"name":"editar-receta 4","scenario_hash":"a1834aad3605e88bd3fb64161a1e67fa4ce0069c2bb1c41dd4f35729608b9ffa","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:50.819503675Z"},{"index":7,"name":"editar-receta 8","scenario_hash":"17acf4cf702f837a7fd65649bd64012fb91811a9559805a7697d4f1f31bb5e08","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:50.819503675Z"}]}
# acceptance-mutation-manifest-end

Feature: editar-receta
  Cambiar una receta con «Editar», y salir con «Cancelar».
  Todas las personas ya entraron con Google. En los ejemplos, «·» es un espacio.
  Un ingrediente se anota «nombre (cantidad unidad)»: «Zapallo (1 kg)», «Cebolla (2)», «Sal (a gusto)», «Pimienta».
  Varios se separan con «; ». Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P toca "Editar" en "R"» es abrir R desde la lista y tocar «Editar».

  Background:
    Given el grupo "Casa" con Ana, Beto
    And "Casa" tiene las recetas: Tarta de zapallo
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Cebolla (2); Sal (a gusto)
    And la receta "Tarta de zapallo" tiene 4 porciones
    And la receta "Tarta de zapallo" tiene 45 g de carbohidratos por porción
    And la receta "Tarta de zapallo" tiene la nota "Al horno 40 minutos"

  # editar-receta 1: se quitan y se agregan ingredientes; los nuevos van al final y no se puede reordenar
  Scenario Outline: editar-receta 1
    When Ana toca "Editar" en "Tarta de zapallo"
    Then Ana no puede cambiar el orden de los ingredientes
    When Ana quita el ingrediente "<quitado>"
    And Ana carga el ingrediente "<agregado>" con cantidad "200" y unidad "gramos"
    And Ana toca "Guardar"
    Then Ana ve la receta "Tarta de zapallo"
    And Ana ve los ingredientes: <ingredientes>

    Examples:
      | quitado | agregado | ingredientes                                      |
      | Cebolla | Queso    | Zapallo (1 kg); Sal (a gusto); Queso (200 gramos) |
      | Zapallo | Cebolla  | Cebolla (2); Sal (a gusto); Cebolla (200 gramos)  |

  # editar-receta 2: un ingrediente cambiado queda en su lugar
  Scenario Outline: editar-receta 2
    When Ana toca "Editar" en "Tarta de zapallo"
    And Ana cambia el ingrediente "Cebolla" a "<nombre>" con cantidad "<cantidad>" y unidad "<unidad>"
    And Ana toca "Guardar"
    Then Ana ve los ingredientes: <ingredientes>

    Examples:
      | nombre         | cantidad | unidad   | ingredientes                                        |
      | Cebolla morada | 1,5      |          | Zapallo (1 kg); Cebolla morada (1,5); Sal (a gusto) |
      | Cebolla        | 2        | unidades | Zapallo (1 kg); Cebolla (2 unidades); Sal (a gusto) |

  # editar-receta 3: las porciones, los carbohidratos por porción y la nota se cambian o se vacían
  Scenario Outline: editar-receta 3
    When Ana toca "Editar" en "Tarta de zapallo"
    And Ana escribe "<porciones>" en el campo porciones
    And Ana escribe "<carbohidratos>" en el campo carbohidratos por porción
    And Ana escribe "<nota>" en el campo nota
    And Ana toca "Guardar"
    Then Ana ve las porciones: <porciones_vistas>
    And Ana ve los carbohidratos por porción: <carbohidratos_vistos>
    And Ana ve la nota: <nota_vista>

    Examples:
      | porciones | carbohidratos | nota                | porciones_vistas   | carbohidratos_vistos | nota_vista          |
      | 6         | 50            | Al horno 30 minutos | Rinde 6 porciones  | 50                   | Al horno 30 minutos |
      |           |               |                     | ninguna            | ninguno              | ninguna             |
      | 12        | 0             | ···                 | Rinde 12 porciones | 0                    | ninguna             |

  # editar-receta 4: un dato que no cumple su regla es un error al guardar y la receta no cambia
  Scenario Outline: editar-receta 4
    When Ana toca "Editar" en "Tarta de zapallo"
    And Ana escribe "<escrito>" en el campo <campo>
    And Ana toca "Guardar"
    Then Ana ve un error en el campo <campo>
    And la receta "Tarta de zapallo" sigue como estaba

    Examples:
      | campo                     | escrito |
      | nombre                    | ···     |
      | porciones                 | 0       |
      | porciones                 | 1,5     |
      | carbohidratos por porción | -1      |

  # editar-receta 5: «Cancelar» sin cambios vuelve a la receta sin preguntar
  Scenario: editar-receta 5
    When Ana toca "Editar" en "Tarta de zapallo"
    And Ana toca "Cancelar"
    Then Ana no ve ninguna pregunta ni aviso
    And Ana ve la receta "Tarta de zapallo"

  # editar-receta 6: «Cancelar» con cambios pregunta, y confirmar los descarta
  Scenario: editar-receta 6
    When Ana toca "Editar" en "Tarta de zapallo"
    And Ana escribe "Al horno 30 minutos" en el campo nota
    And Ana toca "Cancelar"
    Then Ana ve la pregunta "¿Descartar los cambios?"
    When Ana confirma
    Then Ana ve la receta "Tarta de zapallo"
    And Ana ve la nota: Al horno 40 minutos

  # editar-receta 7: cancelar la pregunta sigue editando con lo escrito
  Scenario: editar-receta 7
    When Ana toca "Editar" en "Tarta de zapallo"
    And Ana escribe "Al horno 30 minutos" en el campo nota
    And Ana toca "Cancelar"
    And Ana cancela
    Then Ana ve "Al horno 30 minutos" en el campo nota
    When Ana toca "Guardar"
    Then Ana ve la nota: Al horno 30 minutos

  # editar-receta 8: las porciones son solo un dato: cambiarlas no cambia las cantidades ni los carbohidratos por porción
  Scenario Outline: editar-receta 8
    When Ana toca "Editar" en "Tarta de zapallo"
    And Ana escribe "<porciones>" en el campo porciones
    And Ana toca "Guardar"
    Then Ana ve las porciones: <vistas>
    And Ana ve los ingredientes: <ingredientes>
    And Ana ve los carbohidratos por porción: <carbohidratos>

    Examples:
      | porciones | vistas            | ingredientes                               | carbohidratos |
      | 8         | Rinde 8 porciones | Zapallo (1 kg); Cebolla (2); Sal (a gusto) | 45            |
      | 2         | Rinde 2 porciones | Zapallo (1 kg); Cebolla (2); Sal (a gusto) | 45            |
