Feature: receta-nueva
  Agregar una receta con «+»: sus datos y los errores al guardar.
  Los datos de la receta son nombre, ingredientes, porciones, carbohidratos por porción y nota.
  Todas las personas ya entraron con Google. En los ejemplos, «·» es un espacio.
  Un ingrediente se anota «nombre (cantidad unidad)»: «Zapallo (1 kg)», «Cebolla (2)», «Sal (a gusto)», «Pimienta».
  Varios se separan con «; ». Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  Los campos nombre del ingrediente, cantidad y unidad son los de la última fila de ingrediente del formulario.

  Background:
    Given el grupo "Casa" con Ana, Beto

  # receta-nueva 1: «Guardar» guarda y vuelve a la receta, con los ingredientes en el orden de carga
  Scenario Outline: receta-nueva 1
    When Ana toca "+"
    And Ana escribe "Tarta de zapallo" en el campo nombre
    And Ana carga el ingrediente "<primero>" con cantidad "1" y unidad "kg"
    And Ana carga el ingrediente "<segundo>" con cantidad "2" y unidad ""
    And Ana carga el ingrediente "Sal" con cantidad "" y unidad "a gusto"
    And Ana carga el ingrediente "Pimienta" con cantidad "" y unidad ""
    And Ana escribe "<carbohidratos>" en el campo carbohidratos por porción
    And Ana escribe "Al horno 40 minutos" en el campo nota
    And Ana toca "Guardar"
    Then Ana ve la receta "Tarta de zapallo"
    And Ana ve los ingredientes: <ingredientes>
    And Ana ve los carbohidratos por porción: <carbohidratos>
    And Ana ve la nota: Al horno 40 minutos
    And las recetas de "Casa" son: Tarta de zapallo

    Examples:
      | primero | segundo | carbohidratos | ingredientes                                         |
      | Zapallo | Cebolla | 45            | Zapallo (1 kg); Cebolla (2); Sal (a gusto); Pimienta |
      | Cebolla | Cebolla | 0             | Cebolla (1 kg); Cebolla (2); Sal (a gusto); Pimienta |

  # receta-nueva 2: una receta con solo el nombre se acepta
  Scenario: receta-nueva 2
    When Ana toca "+"
    And Ana escribe "Ensalada" en el campo nombre
    And Ana toca "Guardar"
    Then Ana ve la receta "Ensalada"
    And Ana ve los ingredientes: ninguno
    And Ana ve las porciones: ninguna
    And Ana ve los carbohidratos por porción: ninguno
    And Ana ve la nota: ninguna

  # receta-nueva 3: los textos se guardan sin los espacios del principio y del final
  Scenario Outline: receta-nueva 3
    When Ana toca "+"
    And Ana escribe "<nombre>" en el campo nombre
    And Ana carga el ingrediente "<ingrediente>" con cantidad "1" y unidad "<unidad>"
    And Ana escribe "<nota>" en el campo nota
    And Ana toca "Guardar"
    Then Ana ve la receta "Limonada"
    And Ana ve el ingrediente "Limón" con cantidad "1" y unidad "taza"
    And Ana ve la nota: Bien fría

    Examples:
      | nombre       | ingrediente | unidad   | nota          |
      | ··Limonada·· | ··Limón··   | ··taza·· | ··Bien fría·· |
      | Limonada···  | ·Limón      | taza·    | Bien fría···  |

  # receta-nueva 4: la cantidad acepta coma o punto y se muestra con coma
  Scenario Outline: receta-nueva 4
    When Ana toca "+"
    And Ana escribe "Pan casero" en el campo nombre
    And Ana carga el ingrediente "Harina" con cantidad "<escrita>" y unidad "kg"
    And Ana toca "Guardar"
    Then Ana ve el ingrediente "Harina" con cantidad "<mostrada>" y unidad "kg"

    Examples:
      | escrita | mostrada |
      | 1,5     | 1,5      |
      | 1.5     | 1,5      |
      | 2       | 2        |
      | 0.25    | 0,25     |
      | 0,125   | 0,125    |

  # receta-nueva 5: los largos máximos se aceptan, sin contar los espacios de los bordes de los nombres
  Scenario Outline: receta-nueva 5
    When Ana toca "+"
    And Ana escribe "<nombre>" en el campo nombre
    And Ana carga el ingrediente "<ingrediente>" con cantidad "1" y unidad "<unidad>"
    And Ana escribe una nota de <largo_nota> caracteres
    And Ana toca "Guardar"
    Then Ana ve la receta "Tarta de calabaza y queso con cebolla de verdeo sobre masa integral con semillas"
    And Ana ve el ingrediente "Queso cremoso descremado en cubos chicos para gratinar luego" con cantidad "1" y unidad "<unidad>"
    And Ana ve una nota de <largo_nota> caracteres

    Examples:
      | nombre                                                                               | ingrediente                                                      | unidad               | largo_nota |
      | Tarta de calabaza y queso con cebolla de verdeo sobre masa integral con semillas     | Queso cremoso descremado en cubos chicos para gratinar luego     | tazas de té colmadas | 1000       |
      | ··Tarta de calabaza y queso con cebolla de verdeo sobre masa integral con semillas·· | ··Queso cremoso descremado en cubos chicos para gratinar luego·· | tazas de té colmadas | 1000       |

  # receta-nueva 6: un dato que no cumple su regla es un error al guardar y no se guarda nada
  Scenario Outline: receta-nueva 6
    When Ana toca "+"
    And Ana escribe "Pan casero" en el campo nombre
    And Ana carga el ingrediente "Harina" con cantidad "500" y unidad "gramos"
    And Ana escribe "<escrito>" en el campo <campo>
    And Ana toca "Guardar"
    Then Ana ve un error en el campo <campo>
    And las recetas de "Casa" son: ninguna

    Examples:
      | campo                     | escrito                                                                           |
      | nombre                    |                                                                                   |
      | nombre                    | ···                                                                               |
      | nombre                    | Tarta de zapallo y queso con cebolla de verdeo sobre masa integral con semillitas |
      | nombre del ingrediente    | Queso cremoso descremado en cubos chicos para gratinar al fin                     |
      | cantidad                  | 0                                                                                 |
      | cantidad                  | -2                                                                                |
      | cantidad                  | mucho                                                                             |
      | unidad                    | tazas de café rasitas                                                             |
      | porciones                 | 0                                                                                 |
      | porciones                 | 51                                                                                |
      | porciones                 | 60                                                                                |
      | porciones                 | 1,5                                                                               |
      | porciones                 | -4                                                                                |
      | porciones                 | muchas                                                                            |
      | carbohidratos por porción | -1                                                                                |
      | carbohidratos por porción | 12,5                                                                              |
      | carbohidratos por porción | muchos                                                                            |

  # receta-nueva 7: una nota de más de 1000 caracteres es un error al guardar
  Scenario Outline: receta-nueva 7
    When Ana toca "+"
    And Ana escribe "Pan casero" en el campo nombre
    And Ana escribe una nota de <largo_nota> caracteres
    And Ana toca "Guardar"
    Then Ana ve un error en el campo nota
    And las recetas de "Casa" son: ninguna

    Examples:
      | largo_nota |
      | 1001       |

  # receta-nueva 8: una fila de ingrediente completamente vacía se ignora
  Scenario: receta-nueva 8
    When Ana toca "+"
    And Ana escribe "Ensalada" en el campo nombre
    And Ana carga el ingrediente "Lechuga" con cantidad "1" y unidad ""
    And Ana deja una fila de ingrediente vacía
    And Ana carga el ingrediente "Tomate" con cantidad "2" y unidad ""
    And Ana toca "Guardar"
    Then Ana ve los ingredientes: Lechuga (1); Tomate (2)

  # receta-nueva 9: una fila con cantidad o unidad pero sin nombre es un error
  Scenario Outline: receta-nueva 9
    When Ana toca "+"
    And Ana escribe "Ensalada" en el campo nombre
    And Ana carga el ingrediente "" con cantidad "<cantidad>" y unidad "<unidad>"
    And Ana toca "Guardar"
    Then Ana ve un error en el campo nombre del ingrediente
    And las recetas de "Casa" son: ninguna

    Examples:
      | cantidad | unidad |
      | 1        |        |
      |          | taza   |
      | 1        | taza   |

  # receta-nueva 10: «Cancelar» vuelve sin guardar y, si se escribió algo, pregunta antes
  Scenario: receta-nueva 10
    When Ana toca "+"
    And Ana toca "Cancelar"
    Then Ana no ve ninguna pregunta ni aviso
    And Ana ve la pestaña Recetas
    When Ana toca "+"
    And Ana escribe "Limonada" en el campo nombre
    And Ana toca "Cancelar"
    Then Ana ve la pregunta "¿Descartar los cambios?"
    When Ana confirma
    Then Ana ve la pestaña Recetas
    And las recetas de "Casa" son: ninguna

  # receta-nueva 11: las porciones se muestran «Rinde N porciones»; vacías no muestran nada
  Scenario Outline: receta-nueva 11
    When Ana toca "+"
    And Ana escribe "Pan casero" en el campo nombre
    And Ana escribe "<porciones>" en el campo porciones
    And Ana toca "Guardar"
    Then Ana ve la receta "Pan casero"
    And Ana ve las porciones: <vistas>

    Examples:
      | porciones | vistas             |
      | 4         | Rinde 4 porciones  |
      | 50        | Rinde 50 porciones |
      |           | ninguna            |

  # receta-nueva 12: una porción, el mínimo, se acepta y se muestra en singular
  Scenario Outline: receta-nueva 12
    When Ana toca "+"
    And Ana escribe "Pan casero" en el campo nombre
    And Ana escribe "<porciones>" en el campo porciones
    And Ana toca "Guardar"
    Then Ana ve la receta "Pan casero"
    And Ana ve las porciones: <vistas>

    Examples:
      | porciones | vistas          |
      | 1         | Rinde 1 porción |

  # receta-nueva 13: los carbohidratos por porción son solo un dato, sin límites ni avisos
  Scenario Outline: receta-nueva 13
    When Ana toca "+"
    And Ana escribe "Pan casero" en el campo nombre
    And Ana escribe "<carbohidratos>" en el campo carbohidratos por porción
    And Ana toca "Guardar"
    Then Ana ve los carbohidratos por porción: <carbohidratos>
    And Ana no ve ninguna pregunta ni aviso

    Examples:
      | carbohidratos |
      | 450           |
      | 3000          |
