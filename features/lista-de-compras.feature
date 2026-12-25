# mutation-stamp: sha256=ea356a7936448adb7b9c9c4ecf7f1088fcb7e9d11cd395882fac744ba50bd0dd
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-25T19:18:37.618981186Z","feature_name":"lista-de-compras","feature_path":"features/lista-de-compras.feature","background_hash":"df9d7271e84b7a31c002d8d631618260b7b25c47153fdfe8c8a118fa9b8eab42","implementation_hash":"sha256:de0cc0ceab552153e8075e457c04b97d800eae77c5c92e43e20f80df684bd5bd","scenarios":[{"index":0,"name":"lista-de-compras 1","scenario_hash":"eb607dc270313c69c4f0a7bfc99588e6399755decaa7836702de8459e3765c57","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-25T19:18:37.618981186Z"},{"index":1,"name":"lista-de-compras 2","scenario_hash":"d4e17c827d37dd7b2200e849ae0a7fe5d8155ccf8c2f309d6b602642e3765e29","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-25T19:18:37.618981186Z"},{"index":2,"name":"lista-de-compras 3","scenario_hash":"2aa419979c2f7957b69245294c480766b97521ab896656b531ac66fc19d9f440","mutation_count":22,"result":{"Total":22,"Killed":22,"Survived":0,"Errors":0},"tested_at":"2026-12-25T19:18:37.618981186Z"},{"index":3,"name":"lista-de-compras 4","scenario_hash":"b4da81632af1498c77cda6c531f681110e3893c3f5efe62ad41c6a68ff7cbe90","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T19:18:37.618981186Z"},{"index":4,"name":"lista-de-compras 5","scenario_hash":"d8580596b085bb5a9a9d6b92050a6228a86fc0ea41434819ad04c4cdb4b29125","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T19:18:37.618981186Z"},{"index":5,"name":"lista-de-compras 6","scenario_hash":"83c60ab78c1d894c0b1d6313af97aa151cd0bdba069818753e59642e1c8221a4","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T19:18:37.618981186Z"},{"index":6,"name":"lista-de-compras 7","scenario_hash":"5e8b90b96205d29da2e50568afa36e532cda70255f73d5a2adce53c6f935be55","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-25T19:18:37.618981186Z"},{"index":7,"name":"lista-de-compras 8","scenario_hash":"6c92bd5c31d04ea1ea41e4f5549b3afbf9e4ba315d918b6359db6128fd7dc2f2","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-25T19:18:37.618981186Z"}]}
# acceptance-mutation-manifest-end

Feature: lista-de-compras
  Qué entra en la lista de compras de un rango, cómo se juntan los ingredientes en ítems y en qué orden se ven.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo: en todos los escenarios, el jueves 17 de diciembre de 2026, y «Esta semana» va del 13 al 19 de diciembre.
  Un ingrediente se anota «nombre (cantidad unidad)»: «Zapallo (1 kg)», «Lechuga (1)», «Perejil (atado)», «Ajo». Varios se separan con «; ».
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas», con las recetas en el orden en que se agregaron.
  La lista se anota con cada ítem tal como se ve, en el orden en que se ven, separados con «; »: «Zapallo 1 kg», «Lechuga 2», «Ajo». «nada» es una lista sin ítems.
  Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P toca "Editar" en "R"» es tocar la pestaña Recetas, abrir R desde la lista y tocar «Editar».
  «P borra la receta "R"» es tocar la pestaña Recetas, abrir R desde la lista, tocar «Borrar» y confirmar.
  «P se queda sin conexión» es que el dispositivo de P pierde la conexión y la app lo sabe; P ve lo que la app guardó al abrirse, que incluye «Esta semana».

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026

  # lista-de-compras 1: entran todas las recetas del almuerzo y la cena de los días del rango, y cada receta cuenta una vez por cada comida en la que está
  Scenario Outline: lista-de-compras 1
    Given "Casa" tiene las recetas: Tarta de zapallo, Ensalada, Milanesas
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Queso (200 g)
    And la receta "Ensalada" tiene los ingredientes: Lechuga (1); Tomate (2)
    And la receta "Milanesas" tiene los ingredientes: Carne (500 g); Pan rallado (1 taza)
    And "Casa" tiene el 12 de diciembre de 2026: Almuerzo: Milanesas
    And "Casa" tiene el 20 de diciembre de 2026: Cena: Milanesas
    And "Casa" tiene el 14 de diciembre de 2026: <el_14>
    And "Casa" tiene el 18 de diciembre de 2026: <el_18>
    When Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>

    Examples:
      | el_14                                                         | el_18                      | lista                                                |
      | Almuerzo: Tarta de zapallo                                    | Cena: Ensalada             | Lechuga 1; Queso 200 g; Tomate 2; Zapallo 1 kg       |
      | Almuerzo: Tarta de zapallo, Ensalada / Cena: Tarta de zapallo | Almuerzo: Tarta de zapallo | Lechuga 1; Queso 600 g; Tomate 2; Zapallo 3 kg       |
      | Cena: Milanesas, Ensalada                                     | nada                       | Carne 500 g; Lechuga 1; Pan rallado 1 taza; Tomate 2 |
      | Almuerzo: Ensalada / Cena: Ensalada                           | Cena: Ensalada             | Lechuga 3; Tomate 6                                  |

  # lista-de-compras 2: un ingrediente repetido dentro de una receta cuenta cada vez que aparece, y una receta sin ingredientes no agrega nada
  Scenario Outline: lista-de-compras 2
    Given "Casa" tiene las recetas: Tarta de cebolla, Agua
    And la receta "Tarta de cebolla" tiene los ingredientes: <ingredientes>
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de cebolla, Agua / Cena: Agua
    When Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>

    Examples:
      | ingredientes                            | lista                  |
      | Cebolla (2); Queso (100 g); Cebolla (1) | Cebolla 3; Queso 100 g |
      | Cebolla (1 kg); Queso; Cebolla (0,5 kg) | Cebolla 1,5 kg; Queso  |

  # lista-de-compras 3: los ingredientes con el mismo nombre y la misma unidad, sin distinguir mayúsculas ni acentos, son un solo ítem; singulares y plurales, sinónimos y unidades distintas son ítems distintos
  Scenario Outline: lista-de-compras 3
    Given "Casa" tiene las recetas: Tarta, Guiso
    And la receta "Tarta" tiene los ingredientes: <de_la_tarta>
    And la receta "Guiso" tiene los ingredientes: <del_guiso>
    And "Casa" tiene el 15 de diciembre de 2026: Almuerzo: Tarta, Guiso
    When Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>

    Examples:
      | de_la_tarta     | del_guiso       | lista                     |
      | Limón (2)       | limon (1)       | Limón 3                   |
      | Azúcar (1 Taza) | AZUCAR (2 taza) | Azúcar 3 Taza             |
      | Lechuga (1)     | Lechuga (1)     | Lechuga 2                 |
      | Huevo (1)       | Huevos (2)      | Huevo 1; Huevos 2         |
      | Morrón (1)      | Pimiento (1)    | Morrón 1; Pimiento 1      |
      | Harina (500 g)  | Harina (1 kg)   | Harina 500 g; Harina 1 kg |
      | Leche (500 ml)  | Leche (1 l)     | Leche 1 l; Leche 500 ml   |
      | Cebolla (300 g) | Cebolla (1)     | Cebolla 1; Cebolla 300 g  |

  # lista-de-compras 4: si el rango no tiene ningún ítem, se dice por qué: no hay ninguna comida elegida (una comida con solo Personas no cuenta), o las recetas de sus comidas no tienen ingredientes
  Scenario Outline: lista-de-compras 4
    Given "Casa" tiene las recetas: Ensalada, Agua, Hielo
    And la receta "Ensalada" tiene los ingredientes: Lechuga (1)
    And "Casa" tiene el 12 de diciembre de 2026: Almuerzo: Ensalada
    And "Casa" tiene el 20 de diciembre de 2026: Cena: Ensalada
    And "Casa" tiene el 17 de diciembre de 2026: <el_17>
    And "Casa" tiene Personas del almuerzo del 17 de diciembre de 2026: 4
    When Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve la lista: nada
    And Ana ve el mensaje "<mensaje>"

    Examples:
      | el_17                              | mensaje                                                                                         |
      | nada                               | No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar. |
      | Almuerzo: Agua                     | Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.        |
      | Almuerzo: Agua, Hielo / Cena: Agua | Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.        |

  # lista-de-compras 5: la lista usa las recetas como están ahora: lo editado cuenta en todas sus comidas y una receta borrada deja de contar
  Scenario Outline: lista-de-compras 5
    Given "Casa" tiene las recetas: Tarta de zapallo, Ensalada
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Queso (200 g)
    And la receta "Ensalada" tiene los ingredientes: Lechuga (1)
    And "Casa" tiene el 14 de diciembre de 2026: Almuerzo: Tarta de zapallo, Ensalada
    And "Casa" tiene el 18 de diciembre de 2026: Cena: Tarta de zapallo
    When Ana abre la app
    And Ana toca "Editar" en "Tarta de zapallo"
    And Ana cambia el ingrediente "Zapallo" a "<nuevo>" con cantidad "<cantidad>" y unidad "kg"
    And Ana toca "Guardar"
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <editada>
    When Ana borra la receta "Tarta de zapallo"
    And Ana toca la pestaña Compras
    Then Ana ve la lista: Lechuga 1

    Examples:
      | nuevo    | cantidad | editada                               |
      | Calabaza | 1,5      | Calabaza 3 kg; Lechuga 1; Queso 400 g |
      | Zapallo  | 2        | Lechuga 1; Queso 400 g; Zapallo 4 kg  |

  # lista-de-compras 6: el orden es alfabético por el nombre que se ve, sin distinguir mayúsculas ni acentos; con el mismo nombre va primero el ítem sin unidad y después los demás por la unidad
  Scenario Outline: lista-de-compras 6
    Given "Casa" tiene las recetas: Tarta
    And la receta "Tarta" tiene los ingredientes: <ingredientes>
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta
    When Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>

    Examples:
      | ingredientes                                                                         | lista                                                                      |
      | Zapallo (1 kg); Eneldo (atado); Berenjena (1); ajo; Échalote (2); albahaca (1 atado) | ajo; albahaca 1 atado; Berenjena 1; Échalote 2; Eneldo atado; Zapallo 1 kg |
      | Cebolla (2 kg); Cebolla (300 g); Cebolla (1); Cebolla (1 atado)                      | Cebolla 1; Cebolla 1 atado; Cebolla 300 g; Cebolla 2 kg                    |
      | Cebolla (300 g); cebolla (1)                                                         | cebolla 1; Cebolla 300 g                                                   |

  # lista-de-compras 7: cada ítem muestra solo su nombre y su cantidad, y la lista no tiene cómo agregar ni quitar ítems, destildar todo, compartirla ni copiarla
  Scenario Outline: lista-de-compras 7
    Given "Casa" tiene las recetas: Tarta de zapallo, Ensalada
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Cebolla (1)
    And la receta "Ensalada" tiene los ingredientes: Lechuga (1); Cebolla (1)
    And "Casa" tiene el 17 de diciembre de 2026: <el_17>
    When Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>
    And Ana no ve cómo agregar ni quitar ítems, destildar todo, compartir ni copiar la lista

    Examples:
      | el_17                                       | lista                              |
      | Almuerzo: Tarta de zapallo / Cena: Ensalada | Cebolla 2; Lechuga 1; Zapallo 1 kg |
      | Almuerzo: Ensalada                          | Cebolla 1; Lechuga 1               |

  # lista-de-compras 8: sin conexión, un rango guardado sin ítems dice lo mismo que con conexión, también en un grupo sin recetas
  Scenario Outline: lista-de-compras 8
    Given el grupo "Oficina" con Caro
    And "Casa" tiene las recetas: Agua
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Agua
    And <persona> abre la app
    When <persona> se queda sin conexión
    And <persona> toca la pestaña Compras
    Then <persona> ve la lista: nada
    And <persona> ve el mensaje "<mensaje>"

    Examples:
      | persona | mensaje                                                                                         |
      | Caro    | No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar. |
      | Ana     | Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.        |
