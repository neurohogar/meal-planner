# mutation-stamp: sha256=34369d5b5107b28f156db730b9b5d063e8076a232f2fecf904e22d3465ca92f0
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T16:04:51.285337411Z","feature_name":"borrar-receta","feature_path":"features/borrar-receta.feature","background_hash":"b54365b1a4bcb60e711e534958074e852868f26f6f9520e70fa19c2cfb941017","implementation_hash":"sha256:a96a62e6ce59cfae0217f20d210cbd5b54c586a77346ba7c5ebca67dce07d81a","scenarios":[{"index":0,"name":"borrar-receta 1","scenario_hash":"9bfc72c6e2aa9b09d4e0e4798402ec1b3135e0a4eaa87f245b544414e477b086","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-18T16:04:51.285337411Z"}]}
# acceptance-mutation-manifest-end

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
