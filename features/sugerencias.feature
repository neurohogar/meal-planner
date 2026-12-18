Feature: sugerencias
  Al escribir el nombre de un ingrediente o una unidad, la app sugiere los que ya se usan en las recetas del grupo.
  Todas las personas ya entraron con Google.
  Un ingrediente se anota «nombre (cantidad unidad)»: «Zapallo (1 kg)», «Cebolla (2)», «Sal (a gusto)», «Pimienta».
  Varios se separan con «; ». Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  Los campos nombre del ingrediente, cantidad y unidad son los de la última fila de ingrediente del formulario.
  Las sugerencias se comparan sin importar en qué orden aparecen.
  «P borra la receta "R"» es abrir R, tocar «Borrar» y confirmar.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And "Casa" tiene las recetas: Limonada, Tarta de zapallo
    And la receta "Limonada" tiene los ingredientes: Limón (4); Azúcar (1 taza); Agua (1 litro)
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Queso crema (200 gramos); Cebolla de verdeo (2 tallos); Sal (a gusto)

  # sugerencias 1: se sugieren los ingredientes y las unidades del grupo que tienen el texto en cualquier parte, sin distinguir mayúsculas ni acentos
  Scenario Outline: sugerencias 1
    When Ana toca "+"
    And Ana escribe "<texto>" en el campo <campo>
    Then Ana ve las sugerencias: <sugeridas>

    Examples:
      | campo                  | texto | sugeridas    |
      | nombre del ingrediente | lim   | Limón        |
      | nombre del ingrediente | LIMON | Limón        |
      | nombre del ingrediente | so    | Queso crema  |
      | nombre del ingrediente | al    | Zapallo, Sal |
      | nombre del ingrediente | taza  | ninguna      |
      | unidad                 | ta    | taza, tallos |
      | unidad                 | GRA   | gramos       |
      | unidad                 | lim   | ninguna      |

  # sugerencias 2: cada sugerencia aparece una vez y se muestra como está guardada en alguna receta
  Scenario Outline: sugerencias 2
    Given "Casa" tiene las recetas: Pollo al limón
    And la receta "Pollo al limón" tiene los ingredientes: limon (2); Agua (1 Litro)
    When Ana toca "+"
    And Ana escribe "<texto>" en el campo <campo>
    Then Ana ve una sola sugerencia, que es una de: <guardadas>

    Examples:
      | campo                  | texto | guardadas     |
      | nombre del ingrediente | limo  | Limón, limon  |
      | nombre del ingrediente | agua  | Agua          |
      | unidad                 | litro | litro, Litro  |

  # sugerencias 3: elegir una sugerencia completa el campo con ese texto
  Scenario Outline: sugerencias 3
    When Ana toca "+"
    And Ana escribe "<texto>" en el campo <campo>
    And Ana elige la sugerencia "<sugerencia>"
    Then Ana ve "<sugerencia>" en el campo <campo>

    Examples:
      | campo                  | texto | sugerencia  |
      | nombre del ingrediente | queso | Queso crema |
      | unidad                 | TA    | taza        |

  # sugerencias 4: se puede escribir algo que no se sugiere
  Scenario: sugerencias 4
    When Ana toca "+"
    And Ana escribe "Ensalada" en el campo nombre
    And Ana carga el ingrediente "Queso rallado" con cantidad "50" y unidad "tazones"
    And Ana toca "Guardar"
    Then Ana ve los ingredientes: Queso rallado (50 tazones)

  # sugerencias 5: lo que solo estaba en recetas borradas deja de sugerirse
  Scenario Outline: sugerencias 5
    When Beto borra la receta "Tarta de zapallo"
    And Ana toca "+"
    And Ana escribe "<texto>" en el campo <campo>
    Then Ana ve las sugerencias: <sugeridas>

    Examples:
      | campo                  | texto | sugeridas |
      | nombre del ingrediente | al    | ninguna   |
      | unidad                 | ta    | taza      |

  # sugerencias 6: lo que se agrega en otra receta empieza a sugerirse
  Scenario: sugerencias 6
    When Beto toca "+"
    And Beto escribe "Guiso" en el campo nombre
    And Beto carga el ingrediente "Lentejas" con cantidad "300" y unidad "gramos"
    And Beto toca "Guardar"
    And Ana toca "+"
    And Ana escribe "lent" en el campo nombre del ingrediente
    Then Ana ve las sugerencias: Lentejas
