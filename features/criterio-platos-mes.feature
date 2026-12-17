# mutation-stamp: sha256=c7e977d38d180d6d342b3f770e447447ef02317c9462f5a1c08b172407a46a13
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-17T02:03:23.169637297Z","feature_name":"criterio-platos-mes","feature_path":"features/criterio-platos-mes.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:f9245f6d5f1f511b4dad086f2c51815b5f2d769c847303239f1b29db25706382","scenarios":[{"index":0,"name":"criterio-platos-mes 1","scenario_hash":"ed44ba2407aa472fa1be52cbcf808de8491ed0bfdb2473711ea922435b86595b","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-17T02:03:23.169637297Z"},{"index":1,"name":"criterio-platos-mes 2","scenario_hash":"6d7e1bd61627e551b13d476da904ee59032167972fa0057c21a2dd0b1d04c90d","mutation_count":1,"result":{"Total":1,"Killed":1,"Survived":0,"Errors":0},"tested_at":"2026-12-17T02:03:23.169637297Z"}]}
# acceptance-mutation-manifest-end

Feature: criterio-platos-mes
  Las reglas reales de la casa (recetas.toml y recetas.md del repositorio) tienen
  el máximo por 4 semanas y el criterio escrito que lo explica.

  # criterio-platos-mes 1
  Scenario Outline: criterio-platos-mes 1
    Given las reglas de la casa del repositorio
    Then los criterios de recetas.toml incluyen "<criterio>"
    And los criterios de recetas.md incluyen "<criterio>"

    Examples:
      | criterio |
      | Platos frecuentes: 2 o 3 veces por mes, sin repetir dentro de la misma semana. |
      | Ningún plato más de 3 veces en 4 semanas seguidas, salvo acompañamientos y sobras de fiestas. |

  # criterio-platos-mes 2
  Scenario Outline: criterio-platos-mes 2
    Given las reglas de la casa del repositorio
    Then el máximo de veces por plato en 4 semanas seguidas es "<maximo>"

    Examples:
      | maximo |
      | 3      |
