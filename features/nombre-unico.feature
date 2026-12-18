Feature: nombre-unico
  No hay dos recetas con el mismo nombre en un grupo.
  Todas las personas ya entraron con Google. En los ejemplos, «·» es un espacio.
  «P agrega la receta "N"» es tocar «+», escribir N en el nombre y tocar «Guardar».
  «P edita "R" y escribe "T" en el campo C» es abrir R, tocar «Editar», escribir T en C y tocar «Guardar».

  Background:
    Given el grupo "Casa" con Ana, Beto
    And "Casa" tiene las recetas: Limonada, Tarta de zapallo

  # nombre-unico 1: agregar una receta con un nombre que ya existe, sin distinguir mayúsculas, acentos ni espacios de los bordes
  Scenario Outline: nombre-unico 1
    When Ana agrega la receta "<escrito>"
    Then Ana ve el mensaje "Ya hay una receta «Tarta de zapallo»."
    And las recetas de "Casa" son: Limonada, Tarta de zapallo

    Examples:
      | escrito            |
      | Tarta de zapallo   |
      | tarta de zapállo·  |
      | ··TARTA DE ZAPALLO |

  # nombre-unico 2: otro grupo puede tener una receta con el mismo nombre
  Scenario: nombre-unico 2
    Given el grupo "Oficina" con Caro
    When Caro agrega la receta "Tarta de zapallo"
    Then Caro ve la receta "Tarta de zapallo"
    And las recetas de "Oficina" son: Tarta de zapallo

  # nombre-unico 3: una receta no choca consigo misma
  Scenario Outline: nombre-unico 3
    When Ana edita "Tarta de zapallo" y escribe "<escrito>" en el campo nombre
    Then Ana ve la receta "<guardado>"
    And las recetas de "Casa" son: <recetas>

    Examples:
      | escrito              | guardado         | recetas                     |
      | tarta de zapallo     | tarta de zapallo | Limonada, tarta de zapallo  |
      | ··Tarta de Zapállo·· | Tarta de Zapállo | Limonada, Tarta de Zapállo  |

  # nombre-unico 4: editar una receta con el nombre de otra es un error y no cambia nada
  Scenario Outline: nombre-unico 4
    When Ana edita "Limonada" y escribe "<escrito>" en el campo nombre
    Then Ana ve el mensaje "Ya hay una receta «Tarta de zapallo»."
    And la receta "Limonada" sigue como estaba
    And las recetas de "Casa" son: Limonada, Tarta de zapallo

    Examples:
      | escrito            |
      | tarta de zapallo   |
      | Tarta de Zapállo·· |

  # nombre-unico 5: dos personas guardan a la vez el mismo nombre, la primera se guarda
  Scenario: nombre-unico 5
    When Ana toca "+"
    And Beto toca "+"
    And Ana escribe "Guiso de lentejas" en el campo nombre
    And Beto escribe "guiso de lentejas" en el campo nombre
    And Ana toca "Guardar"
    And Beto toca "Guardar"
    Then Ana ve la receta "Guiso de lentejas"
    And Beto ve el mensaje "Ya hay una receta «Guiso de lentejas»."
    And las recetas de "Casa" son: Guiso de lentejas, Limonada, Tarta de zapallo
