# mutation-stamp: sha256=a1753a449179f498d049f78bad9a434cc907d1f6c91c94629eef2f02959d9f70
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T16:04:58.536994747Z","feature_name":"grupo","feature_path":"features/grupo.feature","background_hash":"74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b","implementation_hash":"sha256:6b02dcf2fdf377cd5e7418f4016118d117115c730638a60c2693ca23d9450eda","scenarios":[{"index":0,"name":"grupo 1","scenario_hash":"abe74ecd3675d209a6406b3e3cf6475e246b07e523386e9819eec14de831ea15","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-17T20:18:58.253349863Z"},{"index":1,"name":"grupo 2","scenario_hash":"b75c9649858b433a5aa16daacb858f60947652295434e4238ab38ac053a46b57","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-17T20:18:58.253349863Z"},{"index":3,"name":"grupo 4","scenario_hash":"43bc5dfa69dcc99b52f14034aa0159ec4cfb29b7519012d53cbde78a77ba66ce","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-17T20:18:58.253349863Z"},{"index":4,"name":"grupo 5","scenario_hash":"771eddbe54008cbc27dbcc93bd223b162f01fdd1a443fa522c5cae2aeab83675","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-17T20:18:58.253349863Z"},{"index":5,"name":"grupo 6","scenario_hash":"b362911f951ddb1859f3e1f976a79f2ae54dd99c315bf22751c15a3d10c47916","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-17T20:18:58.253349863Z"}]}
# acceptance-mutation-manifest-end

Feature: grupo
  Crear un grupo y ver lo que hay adentro.
  Los miembros de un grupo se nombran en orden de llegada; el primero lo creó.
  Todas las personas ya entraron con Google. En los ejemplos, «·» es un espacio.

  # grupo 1: crear un grupo
  Scenario Outline: grupo 1
    Given Ana no tiene grupo
    When Ana crea un grupo con el nombre "<escrito>"
    Then Ana ve la pantalla del grupo "<guardado>"
    And Ana ve estos miembros: Ana

    Examples:
      | escrito                                      | guardado                                 |
      | Casa                                         | Casa                                     |
      | ··Casa··                                     | Casa                                     |
      | Asado de los domingos en la casa de Beto     | Asado de los domingos en la casa de Beto |
      | ··Asado de los domingos en la casa de Beto·· | Asado de los domingos en la casa de Beto |

  # grupo 2: nombre vacío, solo espacios o más de 40 caracteres
  Scenario Outline: grupo 2
    Given Ana no tiene grupo
    When Ana crea un grupo con el nombre "<escrito>"
    Then Ana ve un error en el nombre
    And Ana queda en ningún grupo

    Examples:
      | escrito                                   |
      |                                           |
      | ···                                       |
      | Asado de los domingos en la casa de Carla |

  # grupo 3: dos grupos pueden llamarse igual
  Scenario: grupo 3
    Given el grupo "Casa" con Beto
    And Ana no tiene grupo
    When Ana crea un grupo con el nombre "Casa"
    Then Ana ve estos miembros: Ana
    And Beto ve estos miembros: Beto
    And Ana y Beto ven links de invitación distintos

  # grupo 4: todos pueden lo mismo, salvo sacar
  Scenario Outline: grupo 4
    Given el grupo "Casa" con Ana, Beto, Caro
    When <persona> abre la app
    Then <persona> ve estos miembros: Ana, Beto, Caro
    And <persona> puede copiar el link, generar uno nuevo y salir del grupo
    And <persona> no puede cambiar el nombre del grupo
    And <persona> ve el botón "Sacar" junto a: <sacar>

    Examples:
      | persona | sacar      |
      | Ana     | Beto, Caro |
      | Beto    | nadie      |
      | Caro    | nadie      |

  # grupo 5: quien no es del grupo no ve nada de él
  Scenario Outline: grupo 5
    Given el grupo "Casa" con Ana, Beto
    And el grupo "Oficina" con Caro
    And Dani no tiene grupo
    When <persona> abre la app
    Then <persona> no ve el nombre, los miembros ni el link de "Casa"

    Examples:
      | persona |
      | Caro    |
      | Dani    |

  # grupo 6: si una acción falla, se avisa y no cambia nada
  Scenario Outline: grupo 6
    Given el grupo "Casa" con Ana, Beto
    When Ana quiere <accion> y la acción falla
    Then Ana ve un aviso de que la acción falló
    And Ana ve estos miembros: Ana, Beto
    And el link de "Casa" sigue siendo el mismo

    Examples:
      | accion                |
      | generar un link nuevo |
      | sacar a Beto          |
      | salir del grupo       |
