# mutation-stamp: sha256=70c116e5df3a45299378c0761f4e2887834e0dce11021b96f7f0ebd0665c3b7d
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T16:11:51.933434315Z","feature_name":"formulario-abierto","feature_path":"features/formulario-abierto.feature","background_hash":"9fe7bff84563a16dea4f50471bc00ab001e13a953f97f205291cade0824c944c","implementation_hash":"sha256:635f3e2163a21527044293c46df4670cbf6e5e86619b758df02f4cfa7ad9deed","scenarios":[{"index":0,"name":"formulario-abierto 1","scenario_hash":"acc0260c3ca358c7a3e78f3e4cef3ecc33bb611d8b3cf55b924e151d81d83752","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:51.933434315Z"},{"index":1,"name":"formulario-abierto 2","scenario_hash":"8bd835d5e7e738747dcc781af9492046165dfb1ea1b17685734fc989a5bd1629","mutation_count":40,"result":{"Total":40,"Killed":40,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:51.933434315Z"},{"index":2,"name":"formulario-abierto 3","scenario_hash":"c617be416982b3282a4801f8db3830ea6a3491a7450e9f11d80b25d366987ee8","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:51.933434315Z"},{"index":3,"name":"formulario-abierto 4","scenario_hash":"a7c3590776d2d8c944dc9321d7f1043070ded5f1dbb29c26cd193c4d67038d55","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:51.933434315Z"},{"index":4,"name":"formulario-abierto 5","scenario_hash":"f9c549981b80fc9fa7ee4103a2b7fd7d6f8038186e596ece4d165fc517afba1a","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:51.933434315Z"},{"index":5,"name":"formulario-abierto 6","scenario_hash":"556cad42e53cf350aece9a003dcca910ce56f2d2e81e6141404fa0ec64f7f268","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:51.933434315Z"},{"index":6,"name":"formulario-abierto 7","scenario_hash":"3e645b455aa451e8dba57f84fed56021473e9262d3c9ada3239ef9ad6b4488d0","mutation_count":10,"result":{"Total":10,"Killed":10,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:51.933434315Z"},{"index":7,"name":"formulario-abierto 8","scenario_hash":"fcd942aa759572b5e9a856d8690447102613296f6ff5f1ee23654d1af8c774dc","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:51.933434315Z"},{"index":8,"name":"formulario-abierto 9","scenario_hash":"7ba28738819d6ed8cecb9e902e8d23f82f29b8bfd124d1cfde784a338d505f16","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:51.933434315Z"},{"index":9,"name":"formulario-abierto 10","scenario_hash":"b5049000056cbcdc0f3437fb421c4a681deeda60ebaf1418fa11b500db6e189c","mutation_count":7,"result":{"Total":7,"Killed":7,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:51.933434315Z"},{"index":10,"name":"formulario-abierto 11","scenario_hash":"fe3984e25858e2f678a8b1a744b6157b724063b34146f54d20eda56e87e37ddf","mutation_count":5,"result":{"Total":5,"Killed":5,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:51.933434315Z"},{"index":11,"name":"formulario-abierto 12","scenario_hash":"e955433aa03959e7ee0fd46208dc88f47424cf9ff70c3449c27f04fef8c4862d","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:51.933434315Z"},{"index":13,"name":"formulario-abierto 14","scenario_hash":"8a32848bc316e1a1b9eb4d1d6798d5938ef1fada84ff6b7132949a28ce5e2ae3","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:11:51.933434315Z"}]}
# acceptance-mutation-manifest-end

Feature: formulario-abierto
  El formulario abierto para editar una receta cuando otro miembro guarda la misma receta.
  Ana edita la receta; Beto es el otro miembro, que la guarda mientras tanto.
  Todas las personas ya entraron con Google.
  Un ingrediente se anota «nombre (cantidad unidad)»: «Zapallo (1 kg)», «Cebolla (2)», «Sal (a gusto)», «Pimienta».
  Varios se separan con «; ». Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P toca "Editar" en "R"» es abrir R desde la lista y tocar «Editar».
  «P edita "R" y escribe "T" en el campo C» es abrir R, tocar «Editar», escribir T en C y tocar «Guardar».

  Background:
    Given el grupo "Casa" con Ana, Beto
    And "Casa" tiene las recetas: Tarta de zapallo
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Cebolla (2); Sal (a gusto)
    And la receta "Tarta de zapallo" tiene 4 porciones
    And la receta "Tarta de zapallo" tiene 30 g de carbohidratos por porción
    And la receta "Tarta de zapallo" tiene la nota "Horno fuerte"
    And Ana tiene abierta la edición de "Tarta de zapallo"

  # formulario-abierto 1: el formulario toma lo que cambió solo el otro, conserva lo que tocaron los dos y al guardar queda lo que muestra
  Scenario Outline: formulario-abierto 1
    When Ana escribe "<de_quien_edita>" en el campo carbohidratos por porción
    And Beto toca "Editar" en "Tarta de zapallo"
    And Beto escribe "<porciones_del_otro>" en el campo porciones
    And Beto escribe "<carbohidratos_del_otro>" en el campo carbohidratos por porción
    And Beto toca "Guardar"
    Then Ana ve "<porciones_del_otro>" en el campo porciones
    And Ana ve "<de_quien_edita>" en el campo carbohidratos por porción
    And Ana ve arriba del formulario: <aviso>
    When Ana toca "Guardar"
    Then Ana ve las porciones: <porciones_vistas>
    And Ana ve los carbohidratos por porción: <de_quien_edita>
    And Beto ve las porciones: <porciones_vistas>
    And Beto ve los carbohidratos por porción: <de_quien_edita>

    Examples:
      | de_quien_edita | porciones_del_otro | carbohidratos_del_otro | aviso                            | porciones_vistas  |
      | 35             | 6                  | 28                     | Otro miembro cambió esta receta. | Rinde 6 porciones |

  # formulario-abierto 2: nombre, porciones, carbohidratos por porción y nota se tratan cada uno por separado; si los dos cambiaron el mismo, queda lo de quien edita
  Scenario Outline: formulario-abierto 2
    When Ana escribe "<de_quien_edita>" en el campo <campo_de_quien_edita>
    And Beto edita "Tarta de zapallo" y escribe "<del_otro>" en el campo <campo_del_otro>
    Then Ana ve "<de_quien_edita>" en el campo <campo_de_quien_edita>
    And Ana ve "<queda>" en el campo <campo_del_otro>
    And Ana ve arriba del formulario: <aviso>

    Examples:
      | campo_de_quien_edita      | de_quien_edita           | campo_del_otro            | del_otro          | queda                    | aviso                            |
      | nota                      | Horno a 200              | nombre                    | Tarta de calabaza | Tarta de calabaza        | Otro miembro cambió esta receta. |
      | nombre                    | Tarta de zapallo y queso | porciones                 | 6                 | 6                        | Otro miembro cambió esta receta. |
      | porciones                 | 8                        | carbohidratos por porción | 28                | 28                       | Otro miembro cambió esta receta. |
      | carbohidratos por porción | 35                       | nota                      | Horno suave       | Horno suave              | Otro miembro cambió esta receta. |
      | nombre                    | Tarta de zapallo y queso | nombre                    | Tarta de calabaza | Tarta de zapallo y queso | ningún aviso                     |
      | porciones                 | 8                        | porciones                 | 6                 | 8                        | ningún aviso                     |
      | carbohidratos por porción | 35                       | carbohidratos por porción | 28                | 35                       | ningún aviso                     |
      | nota                      | Horno a 200              | nota                      | Horno suave       | Horno a 200              | ningún aviso                     |

  # formulario-abierto 3: un campo que quien edita volvió a dejar como estaba no está tocado y toma lo del otro
  Scenario Outline: formulario-abierto 3
    When Ana escribe "Horno a 200" en el campo nota
    And Ana escribe "<deja>" en el campo nota
    And Beto edita "Tarta de zapallo" y escribe "<del_otro>" en el campo nota
    Then Ana ve "<queda>" en el campo nota

    Examples:
      | deja         | del_otro    | queda       |
      | Horno fuerte | Horno suave | Horno suave |
      | Horno a 180  | Horno suave | Horno a 180 |

  # formulario-abierto 4: después de que el formulario se actualizó, un campo está tocado si quedó distinto de lo que trajo esa actualización
  Scenario Outline: formulario-abierto 4
    When Ana escribe "35" en el campo carbohidratos por porción
    And Beto toca "Editar" en "Tarta de zapallo"
    And Beto escribe "6" en el campo porciones
    And Beto escribe "<primero_del_otro>" en el campo carbohidratos por porción
    And Beto toca "Guardar"
    And Ana escribe "<deja>" en el campo carbohidratos por porción
    And Beto edita "Tarta de zapallo" y escribe "<segundo_del_otro>" en el campo carbohidratos por porción
    Then Ana ve "<queda>" en el campo carbohidratos por porción

    Examples:
      | primero_del_otro | deja | segundo_del_otro | queda |
      | 28               | 28   | 25               | 25    |
      | 28               | 30   | 25               | 30    |

  # formulario-abierto 5: una fila que cambió el otro y quien edita no tocó pasa a ser la del otro, entera
  Scenario Outline: formulario-abierto 5
    When Ana cambia el ingrediente "Zapallo" a "Zapallo" con cantidad "1,5" y unidad "kg"
    And Beto toca "Editar" en "Tarta de zapallo"
    And Beto cambia el ingrediente "Cebolla" a "<nombre>" con cantidad "<cantidad>" y unidad "<unidad>"
    And Beto toca "Guardar"
    Then Ana ve en el formulario los ingredientes: <ingredientes>
    And Ana ve arriba del formulario: <aviso>

    Examples:
      | nombre         | cantidad | unidad   | ingredientes                                          | aviso                            |
      | Cebolla morada | 3        |          | Zapallo (1,5 kg); Cebolla morada (3); Sal (a gusto)   | Otro miembro cambió esta receta. |
      | Cebolla        | 2        | unidades | Zapallo (1,5 kg); Cebolla (2 unidades); Sal (a gusto) | Otro miembro cambió esta receta. |

  # formulario-abierto 6: si los dos cambiaron la misma fila, queda entera la de quien edita
  Scenario Outline: formulario-abierto 6
    When Ana cambia el ingrediente "Cebolla" a "<nombre_de_quien_edita>" con cantidad "<cantidad_de_quien_edita>" y unidad ""
    And Beto toca "Editar" en "Tarta de zapallo"
    And Beto cambia el ingrediente "Cebolla" a "<nombre_del_otro>" con cantidad "<cantidad_del_otro>" y unidad "<unidad_del_otro>"
    And Beto toca "Guardar"
    Then Ana ve en el formulario los ingredientes: <ingredientes>
    And Ana ve arriba del formulario: <aviso>

    Examples:
      | nombre_de_quien_edita | cantidad_de_quien_edita | nombre_del_otro | cantidad_del_otro | unidad_del_otro | ingredientes                                         | aviso        |
      | Cebolla               | 3                       | Cebolla morada  | 2                 |                 | Zapallo (1 kg); Cebolla (3); Sal (a gusto)           | ningún aviso |
      | Cebolla de verdeo     | 2                       | Cebolla         | 4                 | unidades        | Zapallo (1 kg); Cebolla de verdeo (2); Sal (a gusto) | ningún aviso |

  # formulario-abierto 7: una fila que agregó el otro aparece después de las filas que ya tenía la receta
  Scenario Outline: formulario-abierto 7
    When Ana cambia el ingrediente "Zapallo" a "Zapallo" con cantidad "1,5" y unidad "kg"
    And Beto toca "Editar" en "Tarta de zapallo"
    And Beto carga el ingrediente "<nombre>" con cantidad "<cantidad>" y unidad "<unidad>"
    And Beto toca "Guardar"
    Then Ana ve en el formulario los ingredientes: <ingredientes>
    And Ana ve arriba del formulario: <aviso>

    Examples:
      | nombre  | cantidad | unidad | ingredientes                                                     | aviso                            |
      | Queso   | 200      | gramos | Zapallo (1,5 kg); Cebolla (2); Sal (a gusto); Queso (200 gramos) | Otro miembro cambió esta receta. |
      | Cebolla | 1        |        | Zapallo (1,5 kg); Cebolla (2); Sal (a gusto); Cebolla (1)        | Otro miembro cambió esta receta. |

  # formulario-abierto 8: una fila que borró el otro y quien edita no tocó desaparece
  Scenario Outline: formulario-abierto 8
    When Ana cambia el ingrediente "Zapallo" a "Zapallo" con cantidad "1,5" y unidad "kg"
    And Beto toca "Editar" en "Tarta de zapallo"
    And Beto quita el ingrediente "<quitado>"
    And Beto toca "Guardar"
    Then Ana ve en el formulario los ingredientes: <ingredientes>
    And Ana ve arriba del formulario: <aviso>

    Examples:
      | quitado | ingredientes                    | aviso                            |
      | Cebolla | Zapallo (1,5 kg); Sal (a gusto) | Otro miembro cambió esta receta. |
      | Sal     | Zapallo (1,5 kg); Cebolla (2)   | Otro miembro cambió esta receta. |

  # formulario-abierto 9: una fila que borró el otro y quien edita cambió se queda, y al guardar vuelve a la receta
  Scenario Outline: formulario-abierto 9
    When Ana cambia el ingrediente "Cebolla" a "<nombre>" con cantidad "<cantidad>" y unidad ""
    And Beto toca "Editar" en "Tarta de zapallo"
    And Beto quita el ingrediente "Cebolla"
    And Beto toca "Guardar"
    Then Ana ve en el formulario los ingredientes: <ingredientes>
    And Ana ve arriba del formulario: <aviso>
    When Ana toca "Guardar"
    Then Ana ve los ingredientes: <ingredientes>
    And Beto ve los ingredientes: <ingredientes>

    Examples:
      | nombre         | cantidad | ingredientes                                      | aviso        |
      | Cebolla        | 3        | Zapallo (1 kg); Cebolla (3); Sal (a gusto)        | ningún aviso |
      | Cebolla morada | 2        | Zapallo (1 kg); Cebolla morada (2); Sal (a gusto) | ningún aviso |

  # formulario-abierto 10: una fila que borró quien edita y cambió el otro sigue borrada, y se guarda así
  Scenario Outline: formulario-abierto 10
    When Ana quita el ingrediente "<quitado>"
    And Beto toca "Editar" en "Tarta de zapallo"
    And Beto cambia el ingrediente "<quitado>" a "<nombre_del_otro>" con cantidad "<cantidad_del_otro>" y unidad ""
    And Beto toca "Guardar"
    Then Ana ve en el formulario los ingredientes: <ingredientes>
    And Ana ve arriba del formulario: <aviso>
    When Ana toca "Guardar"
    Then Ana ve los ingredientes: <ingredientes>
    And Beto ve los ingredientes: <ingredientes>

    Examples:
      | quitado | nombre_del_otro | cantidad_del_otro | ingredientes                  | aviso        |
      | Cebolla | Cebolla morada  | 3                 | Zapallo (1 kg); Sal (a gusto) | ningún aviso |
      | Zapallo | Zapallo         | 2                 | Cebolla (2); Sal (a gusto)    | ningún aviso |

  # formulario-abierto 11: una fila que agregó quien edita se queda cuando el formulario se actualiza
  Scenario Outline: formulario-abierto 11
    When Ana carga el ingrediente "<nombre>" con cantidad "<cantidad>" y unidad "<unidad>"
    And Beto edita "Tarta de zapallo" y escribe "<nota_del_otro>" en el campo nota
    Then Ana ve en el formulario los ingredientes: <ingredientes>
    And Ana ve "<nota_del_otro>" en el campo nota
    And Ana ve arriba del formulario: <aviso>

    Examples:
      | nombre | cantidad | unidad | nota_del_otro | ingredientes                                                   | aviso                            |
      | Queso  | 200      | gramos | Horno suave   | Zapallo (1 kg); Cebolla (2); Sal (a gusto); Queso (200 gramos) | Otro miembro cambió esta receta. |

  # formulario-abierto 12: si los dos agregan filas, las del otro quedan después de las que ya tenía la receta y las de quien edita al final
  Scenario Outline: formulario-abierto 12
    When Ana carga el ingrediente "<de_quien_edita>" con cantidad "" y unidad ""
    And Beto toca "Editar" en "Tarta de zapallo"
    And Beto carga el ingrediente "<del_otro>" con cantidad "" y unidad ""
    And Beto toca "Guardar"
    Then Ana ve en el formulario los ingredientes: <ingredientes>
    And Ana ve arriba del formulario: <aviso>
    When Ana toca "Guardar"
    Then Ana ve los ingredientes: <ingredientes>

    Examples:
      | de_quien_edita | del_otro | ingredientes                                                | aviso                            |
      | Sal            | Limón    | Zapallo (1 kg); Cebolla (2); Sal (a gusto); Limón; Sal      | Otro miembro cambió esta receta. |
      | Limón          | Pimienta | Zapallo (1 kg); Cebolla (2); Sal (a gusto); Pimienta; Limón | Otro miembro cambió esta receta. |

  # formulario-abierto 13: después de una actualización, «Cancelar» no pregunta si quien edita no cambió nada: lo que trajo la actualización no cuenta
  Scenario Outline: formulario-abierto 13
    When Beto edita "Tarta de zapallo" y escribe "<nota_del_otro>" en el campo nota
    And Ana toca "Cancelar"
    Then Ana no ve ninguna pregunta ni aviso
    And Ana ve la receta "Tarta de zapallo"
    And Ana ve la nota: <nota_del_otro>

    Examples:
      | nota_del_otro |
      | Horno suave   |

  # formulario-abierto 14: después de una actualización, «Cancelar» pregunta si quien edita cambió algo
  Scenario Outline: formulario-abierto 14
    When Ana escribe "<de_quien_edita>" en el campo <campo_de_quien_edita>
    And Beto edita "Tarta de zapallo" y escribe "6" en el campo porciones
    And Ana toca "Cancelar"
    Then Ana ve la pregunta "¿Descartar los cambios?"
    When Ana cancela
    Then Ana ve "<de_quien_edita>" en el campo <campo_de_quien_edita>

    Examples:
      | campo_de_quien_edita      | de_quien_edita |
      | carbohidratos por porción | 35             |
      | nota                      | Horno a 200    |
