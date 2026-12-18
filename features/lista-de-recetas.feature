Feature: lista-de-recetas
  La pestaña Recetas: la lista, el buscador y abrir una receta.
  Todas las personas ya entraron con Google.
  Un ingrediente se anota «nombre (cantidad unidad)»: «Zapallo (1 kg)», «Cebolla (2)», «Sal (a gusto)», «Pimienta».
  Varios se separan con «; ». Es una forma de anotarlo, no cómo lo dibuja la pantalla.

  Background:
    Given el grupo "Casa" con Ana, Beto

  # lista-de-recetas 1: sin recetas, la lista lo dice junto al botón «+»
  Scenario: lista-de-recetas 1
    When Ana abre la app
    Then Ana ve el mensaje "Todavía no hay recetas."
    And Ana ve el botón "+"

  # lista-de-recetas 2: la lista muestra solo los nombres, en orden alfabético sin distinguir mayúsculas ni acentos
  Scenario Outline: lista-de-recetas 2
    Given "Casa" tiene las recetas: <cargadas>
    When Ana abre la app
    Then Ana ve las recetas: <ordenadas>

    Examples:
      | cargadas                                                                         | ordenadas                                                                        |
      | Tarta de zapallo, ensalada César, Arroz con leche, Éclair de chocolate, limonada | Arroz con leche, Éclair de chocolate, ensalada César, limonada, Tarta de zapallo |

  # lista-de-recetas 3: tocar una receta la abre con todos sus datos y los botones «Editar» y «Borrar»
  Scenario: lista-de-recetas 3
    Given "Casa" tiene las recetas: Limonada, Tarta de zapallo
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1,5 kg); Cebolla (2); Sal (a gusto); Pimienta
    And la receta "Tarta de zapallo" tiene 4 porciones
    And la receta "Tarta de zapallo" tiene 45 g de carbohidratos por porción
    And la receta "Tarta de zapallo" tiene la nota "Al horno 40 minutos"
    When Ana abre la app
    And Ana toca la receta "Tarta de zapallo"
    Then Ana ve la receta "Tarta de zapallo"
    And Ana ve los ingredientes: Zapallo (1,5 kg); Cebolla (2); Sal (a gusto); Pimienta
    And Ana ve las porciones: Rinde 4 porciones
    And Ana ve los carbohidratos por porción: 45
    And Ana ve la nota: Al horno 40 minutos
    And Ana ve los botones "Editar" y "Borrar"

  # lista-de-recetas 4: el buscador encuentra el texto en el nombre, los ingredientes o la nota, en cualquier parte y sin distinguir mayúsculas ni acentos
  Scenario Outline: lista-de-recetas 4
    Given "Casa" tiene las recetas: Limonada, Tarta de zapallo, Ensalada de frutas, Pollo al limón
    And la receta "Limonada" tiene los ingredientes: Limón (4); Azúcar (1 taza)
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Queso (200 gramos)
    And la receta "Tarta de zapallo" tiene la nota "Con masa casera"
    And la receta "Ensalada de frutas" tiene los ingredientes: Banana (2); Naranja (3)
    And la receta "Ensalada de frutas" tiene 30 g de carbohidratos por porción
    When Ana abre la app
    And Ana busca "<texto>"
    Then Ana ve las recetas: <encontradas>

    Examples:
      | texto  | encontradas                                                    |
      | limon  | Limonada, Pollo al limón                                       |
      | LIMÓN  | Limonada, Pollo al limón                                       |
      | zapa   | Tarta de zapallo                                               |
      | queso  | Tarta de zapallo                                               |
      | casera | Tarta de zapallo                                               |
      | ada    | Ensalada de frutas, Limonada                                   |
      | nana   | Ensalada de frutas                                             |
      |        | Ensalada de frutas, Limonada, Pollo al limón, Tarta de zapallo |

  # lista-de-recetas 5: el buscador no busca en cantidades, unidades, porciones ni carbohidratos por porción, y avisa si no encuentra nada
  Scenario Outline: lista-de-recetas 5
    Given "Casa" tiene las recetas: Limonada, Tarta de zapallo
    And la receta "Limonada" tiene los ingredientes: Limón (4); Azúcar (1 taza)
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Queso (200 gramos)
    And la receta "Tarta de zapallo" tiene 6 porciones
    And la receta "Tarta de zapallo" tiene 30 g de carbohidratos por porción
    When Ana abre la app
    And Ana busca "<texto>"
    Then Ana ve el mensaje "<mensaje>"

    Examples:
      | texto     | mensaje                         |
      | taza      | No hay recetas con «taza».      |
      | gramos    | No hay recetas con «gramos».    |
      | 200       | No hay recetas con «200».       |
      | 6         | No hay recetas con «6».         |
      | porciones | No hay recetas con «porciones». |
      | 30        | No hay recetas con «30».        |
      | pescado   | No hay recetas con «pescado».   |
