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
