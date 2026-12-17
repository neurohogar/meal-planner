Feature: aviso-platos-mes
  `check` y `build` avisan cuando un plato aparece más veces que el máximo en un
  período de 4 semanas seguidas que todavía no terminó. Un aviso no es un error.

  Background:
    Given la casa tiene un máximo de "3" veces por plato en 4 semanas seguidas
    And el plato "Sándwich de mortadela" es de tipo "frecuente"
    And hay menús para las semanas del "2026-12-14, 2026-12-21, 2026-12-28, 2027-01-04"

  # aviso-platos-mes 1
  Scenario Outline: aviso-platos-mes 1
    Given "Sándwich de mortadela" aparece el "<apariciones>"
    When corro "check" el "2027-01-10"
    Then el único aviso de platos repetidos es "<aviso>"

    Examples:
      | apariciones | aviso |
      | 2026-12-14 almuerzo, 2026-12-17 cena, 2026-12-22 almuerzo, 2027-01-04 almuerzo | aviso: Sándwich de mortadela aparece 4 veces entre el 14/12 y el 10/1 (máximo 3): 14/12 almuerzo, 17/12 cena, 22/12 almuerzo, 4/1 almuerzo |
      | 2026-12-16 almuerzo, 2026-12-16 cena, 2026-12-29 cena, 2027-01-03 almuerzo, 2027-01-10 cena | aviso: Sándwich de mortadela aparece 5 veces entre el 14/12 y el 10/1 (máximo 3): 16/12 almuerzo, 16/12 cena, 29/12 cena, 3/1 almuerzo, 10/1 cena |

  # aviso-platos-mes 2
  Scenario Outline: aviso-platos-mes 2
    Given la casa tiene un máximo de "<maximo>" veces por plato en 4 semanas seguidas
    And "Sándwich de mortadela" aparece una vez en cada una de las primeras "<semanas>" semanas
    When corro "check" el "2027-01-10"
    Then la cantidad de avisos de platos repetidos es "<avisos>"

    Examples:
      | maximo | semanas | avisos |
      | 3      | 1       | 0      |
      | 3      | 3       | 0      |
      | 3      | 4       | 1      |
      | 2      | 3       | 1      |
      | 4      | 4       | 0      |

  # aviso-platos-mes 3
  Scenario: aviso-platos-mes 3
    Given la casa no tiene un máximo de veces por plato en 4 semanas seguidas
    And "Sándwich de mortadela" aparece una vez en cada una de las primeras "4" semanas
    When corro "check" el "2027-01-10"
    Then la cantidad de avisos de platos repetidos es "0"

  # aviso-platos-mes 4
  Scenario Outline: aviso-platos-mes 4
    Given el plato "Plato de prueba" es de tipo "<tipo>"
    And "Plato de prueba" aparece una vez en cada una de las primeras "4" semanas
    When corro "check" el "2027-01-10"
    Then la cantidad de avisos de platos repetidos es "<avisos>"

    Examples:
      | tipo           | avisos |
      | frecuente      | 1      |
      | especial       | 1      |
      | sugerencia     | 1      |
      | acompañamiento | 0      |
      | otro           | 0      |
      | no-va          | 0      |

  # aviso-platos-mes 5
  Scenario: aviso-platos-mes 5
    Given el plato "Plato desconocido" no está en recetas.toml
    And "Plato desconocido" aparece una vez en cada una de las primeras "4" semanas
    When corro "check" el "2027-01-10"
    Then la cantidad de avisos de platos repetidos es "0"
    And el comando termina con código "1"

  # aviso-platos-mes 6
  Scenario Outline: aviso-platos-mes 6
    Given "Sándwich de mortadela" aparece una vez en cada una de las primeras "4" semanas
    When corro "check" el "<hoy>"
    Then la cantidad de avisos de platos repetidos es "<avisos>"

    Examples:
      | hoy        | avisos |
      | 2026-12-01 | 1      |
      | 2027-01-05 | 1      |
      | 2027-01-10 | 1      |
      | 2027-01-11 | 0      |

  # aviso-platos-mes 7
  Scenario Outline: aviso-platos-mes 7
    Given no hay menú para la semana del "<sin_menu>"
    And "Sándwich de mortadela" aparece el "<apariciones>"
    When corro "check" el "2027-01-03"
    Then el único aviso de platos repetidos es "<aviso>"

    Examples:
      | sin_menu   | apariciones | aviso |
      | 2026-12-28 | 2026-12-14 almuerzo, 2026-12-16 cena, 2026-12-22 almuerzo, 2027-01-04 cena | aviso: Sándwich de mortadela aparece 4 veces entre el 14/12 y el 10/1 (máximo 3): 14/12 almuerzo, 16/12 cena, 22/12 almuerzo, 4/1 cena |
      | 2027-01-04 | 2026-12-14 almuerzo, 2026-12-16 cena, 2026-12-22 almuerzo, 2026-12-29 cena | aviso: Sándwich de mortadela aparece 4 veces entre el 7/12 y el 3/1 (máximo 3): 14/12 almuerzo, 16/12 cena, 22/12 almuerzo, 29/12 cena |

  # aviso-platos-mes 8
  Scenario Outline: aviso-platos-mes 8
    Given no hay menú para la semana del "2027-01-04"
    And "Sándwich de mortadela" aparece el "2026-12-14 almuerzo, 2026-12-16 cena, 2026-12-22 almuerzo, 2026-12-29 cena"
    When corro "check" el "<hoy>"
    Then la cantidad de avisos de platos repetidos es "<avisos>"

    Examples:
      | hoy        | avisos |
      | 2027-01-03 | 1      |
      | 2027-01-04 | 0      |

  # aviso-platos-mes 9
  Scenario Outline: aviso-platos-mes 9
    Given "Sándwich de mortadela" aparece una vez en cada una de las primeras "4" semanas
    And el menú de la semana del "2026-12-28" tiene como inicio "<inicio>"
    When corro "check" el "2027-01-10"
    Then la cantidad de avisos de platos repetidos es "0"
    And el comando termina con código "1"

    Examples:
      | inicio     |
      | 2026-12-29 |
      | ninguno    |

  # aviso-platos-mes 10
  Scenario Outline: aviso-platos-mes 10
    Given hay menús para las semanas del "2027-01-11"
    And "Sándwich de mortadela" aparece el "<apariciones>"
    When corro "check" el "2027-01-10"
    Then el único aviso de platos repetidos es "<aviso>"

    Examples:
      | apariciones | aviso |
      | 2026-12-14 almuerzo, 2026-12-16 cena, 2026-12-22 almuerzo, 2026-12-29 cena, 2027-01-05 almuerzo, 2027-01-12 cena | aviso: Sándwich de mortadela aparece 4 veces entre el 21/12 y el 17/1 (máximo 3): 22/12 almuerzo, 29/12 cena, 5/1 almuerzo, 12/1 cena |
      | 2026-12-14 almuerzo, 2026-12-22 almuerzo, 2026-12-29 cena, 2027-01-05 almuerzo | aviso: Sándwich de mortadela aparece 4 veces entre el 14/12 y el 10/1 (máximo 3): 14/12 almuerzo, 22/12 almuerzo, 29/12 cena, 5/1 almuerzo |

  # aviso-platos-mes 11
  Scenario Outline: aviso-platos-mes 11
    Given hay menús para las semanas del "2027-01-11"
    And "Sándwich de mortadela" aparece una vez en cada una de las primeras "<semanas>" semanas
    When corro "check" el "<hoy>"
    Then la cantidad de avisos de platos repetidos es "<avisos>"

    Examples:
      | semanas | hoy        | avisos |
      | 4       | 2027-01-10 | 1      |
      | 4       | 2027-01-11 | 0      |
      | 5       | 2027-01-11 | 1      |
      | 5       | 2027-01-17 | 1      |
      | 5       | 2027-01-18 | 0      |

  # aviso-platos-mes 12
  Scenario Outline: aviso-platos-mes 12
    Given recetas.toml lista "<primero>" antes que "<segundo>"
    And "Tarta de zapallitos" aparece una vez en cada una de las primeras "4" semanas
    And "Fajitas de pollo" aparece una vez en cada una de las primeras "4" semanas
    And la comida del "2027-01-06 cena" supera el máximo de HC
    When corro "check" el "2027-01-10"
    Then los avisos de platos repetidos son, en orden, de "<primero>" y de "<segundo>"
    And el aviso de HC sale antes que los de platos repetidos

    Examples:
      | primero             | segundo             |
      | Tarta de zapallitos | Fajitas de pollo    |
      | Fajitas de pollo    | Tarta de zapallitos |

  # aviso-platos-mes 13
  Scenario Outline: aviso-platos-mes 13
    Given "Sándwich de mortadela" aparece una vez en cada una de las primeras "4" semanas
    And los archivos generados están al día
    When corro "<comando>" el "2027-01-10"
    Then la cantidad de avisos de platos repetidos es "1"
    And el comando termina con código "0"

    Examples:
      | comando |
      | check   |
      | build   |

  # aviso-platos-mes 14
  Scenario: aviso-platos-mes 14
    Given "Sándwich de mortadela" aparece una vez en cada una de las primeras "4" semanas
    When corro "build" el "2027-01-10"
    Then la cantidad de avisos de platos repetidos es "1"
    And los archivos generados son iguales a los de la misma casa sin ese máximo

  # aviso-platos-mes 15
  Scenario Outline: aviso-platos-mes 15
    Given "Sándwich de mortadela" aparece el "2026-12-14 almuerzo, 2026-12-17 cena, 2026-12-22 almuerzo, 2027-01-04 almuerzo"
    When corro "<comando>" el "2027-01-10"
    Then la cantidad de avisos de platos repetidos es "1"
    And el comando termina con código "1"
    And no se escribió ningún archivo generado

    Examples:
      | comando |
      | check   |
      | build   |
