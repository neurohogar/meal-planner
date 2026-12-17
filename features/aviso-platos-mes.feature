# mutation-stamp: sha256=0bbfd27efa1554a3cbc3c7330ddddbb47cf96a81312a17f67892a233bd943a42
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-17T02:03:40.719423292Z","feature_name":"aviso-platos-mes","feature_path":"features/aviso-platos-mes.feature","background_hash":"a33b01ad91d57437ef75c4b0af8b28d6cb56f40b09a7427f785a1cf98eb25adc","implementation_hash":"sha256:2e6ea6bf30d07e21b3abcd21c27bacb2fbffb1274ea8edf744e666f784f2981f","scenarios":[{"index":0,"name":"aviso-platos-mes 1","scenario_hash":"5de3eda9cfb1421c61ce8d2c896b7768787f18419bb54a315482184c15e75704","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-17T02:03:40.719423292Z"},{"index":1,"name":"aviso-platos-mes 2","scenario_hash":"cea0faf78ee01b94623087d07d53e50557dcdd6d6988aa9a04567a74cc28049c","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-17T02:03:40.719423292Z"},{"index":3,"name":"aviso-platos-mes 4","scenario_hash":"b8a0022d81ef693984a922cdc962295b26ab5a30bbe853f7b8e68d979657e4de","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-17T02:03:40.719423292Z"},{"index":5,"name":"aviso-platos-mes 6","scenario_hash":"cc8d5560db85156ad97e1f4aeea1fb575579da25dc6072c4e74ecea4de776b6d","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-17T02:03:40.719423292Z"},{"index":6,"name":"aviso-platos-mes 7","scenario_hash":"94b882b4ed9857ecd5d1ad9fd0952fd673a4ac9445a1762ffdb3c2c7a0a58f28","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-17T02:03:40.719423292Z"},{"index":7,"name":"aviso-platos-mes 8","scenario_hash":"a5b713e2cc32142909555e85cd1073157c4015ee5b5266a999c8573fcb71a9a3","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-17T02:03:40.719423292Z"},{"index":8,"name":"aviso-platos-mes 9","scenario_hash":"81970a646626494ed2a5f87d0a2620f32f456f9c9e25c18c04678c58a3fec653","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-17T02:03:40.719423292Z"},{"index":9,"name":"aviso-platos-mes 10","scenario_hash":"9e0b142a090471919b6fdb6382ebb5b25797526c81dcf4ea39b6de11156c84af","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-17T02:03:40.719423292Z"},{"index":10,"name":"aviso-platos-mes 11","scenario_hash":"dcff9462174d864578e57426e7bb1f34a9a860f972b6b601cec511e596d84948","mutation_count":14,"result":{"Total":14,"Killed":14,"Survived":0,"Errors":0},"tested_at":"2026-12-17T02:03:40.719423292Z"},{"index":11,"name":"aviso-platos-mes 12","scenario_hash":"c1d89082ff50d3a1fcb22fc57ef4051e35a6008dc6225a701d1197568f78ffc4","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-17T02:03:40.719423292Z"},{"index":12,"name":"aviso-platos-mes 13","scenario_hash":"5f3142d8d917ab9936a91dbe0b48481a8b216fcda85bd0ea3c81789f74e4057f","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-17T02:03:40.719423292Z"},{"index":14,"name":"aviso-platos-mes 15","scenario_hash":"2c675fada9d29bfdc5e3a2913b20b6d4879e69a938d6cb054c2bd4f23f267479","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-17T02:03:40.719423292Z"}]}
# acceptance-mutation-manifest-end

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
