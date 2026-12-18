Feature: borrar-receta
  Borrar una receta del grupo.
  Todas las personas ya entraron con Google.
  «P toca "Borrar" en "R"» es abrir R desde la lista y tocar «Borrar».

  Background:
    Given el grupo "Casa" con Ana, Beto
    And "Casa" tiene las recetas: Limonada, Tarta de zapallo

  # borrar-receta 1: «Borrar» pide confirmación y, si se confirma, la receta desaparece del grupo
  Scenario Outline: borrar-receta 1
    When Ana toca "Borrar" en "<receta>"
    Then Ana ve la pregunta "<pregunta>"
    When Ana confirma
    Then Ana ve la pestaña Recetas
    And las recetas de "Casa" son: <quedan>

    Examples:
      | receta           | pregunta                                                                                                  | quedan           |
      | Tarta de zapallo | ¿Borrar «Tarta de zapallo»? También se quita de los días del calendario donde está. No se puede deshacer. | Limonada         |
      | Limonada         | ¿Borrar «Limonada»? También se quita de los días del calendario donde está. No se puede deshacer.         | Tarta de zapallo |

  # borrar-receta 2: cancelar no borra nada
  Scenario: borrar-receta 2
    When Ana toca "Borrar" en "Tarta de zapallo"
    And Ana cancela
    Then Ana ve la receta "Tarta de zapallo"
    And las recetas de "Casa" son: Limonada, Tarta de zapallo
