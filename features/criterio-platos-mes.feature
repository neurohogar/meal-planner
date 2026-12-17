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
