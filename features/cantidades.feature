# mutation-stamp: sha256=b2d62b4764f22a6b8f536d5949c959531c25f6136c5af04ca8cea7305733f9e7
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-19T01:15:02.861402668Z","feature_name":"cantidades","feature_path":"features/cantidades.feature","background_hash":"df9d7271e84b7a31c002d8d631618260b7b25c47153fdfe8c8a118fa9b8eab42","implementation_hash":"sha256:8885de3884596149020e618559aebab10a54a5defcfff03fdae4ab7f30476246","scenarios":[{"index":0,"name":"cantidades 1","scenario_hash":"54cee468df68e95eebe9bede5efd6ea3c1a28519329cb70865922c5e1bf1a727","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:15:02.861402668Z"},{"index":1,"name":"cantidades 2","scenario_hash":"f67272d5c58706a5cf352a62cef1e16701db42ff4c935c565e90b9e51eb8bafc","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:15:02.861402668Z"},{"index":2,"name":"cantidades 3","scenario_hash":"245927fe257d31ee4362ade9a3cb40181db89454c2414b571b7ff6d1f54aa3f5","mutation_count":43,"result":{"Total":43,"Killed":43,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:15:02.861402668Z"},{"index":3,"name":"cantidades 4","scenario_hash":"35bdcf5d993e6dc9600eb8b328fbfe52f979b29b99d4a161f7e9b4136b12b2e3","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:15:02.861402668Z"},{"index":4,"name":"cantidades 5","scenario_hash":"01b1ef401587d868056379dc7fc6a1907635b1fd89f72fd2ad68400184844f8f","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:15:02.861402668Z"},{"index":5,"name":"cantidades 6","scenario_hash":"9a000d8cfa77d41c81705efb8638cbcb7655c2807db768d947d5d146db4ca1fc","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:15:02.861402668Z"},{"index":6,"name":"cantidades 7","scenario_hash":"f57fc694dc51a0975d1ab4d9e3cd998d2fdc754e0c4fe14dde95a5c76115453f","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-19T01:15:02.861402668Z"}]}
# acceptance-mutation-manifest-end

Feature: cantidades
  Cómo se calcula y cómo se ve cada ítem de la lista de compras: el ajuste según las personas, la suma, el redondeo, «y más» y qué nombre se muestra.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo: en todos los escenarios, el jueves 17 de diciembre de 2026, y «Esta semana» va del 13 al 19 de diciembre.
  Un ingrediente se anota «nombre (cantidad unidad)»: «Zapallo (1 kg)», «Lechuga (1)», «Perejil (atado)», «Ajo». Varios se separan con «; ».
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas», con las recetas en el orden en que se agregaron. Un día sin ninguna se anota «nada».
  La lista se anota con cada ítem tal como se ve, en el orden en que se ven, separados con «; »: «Pechuga de pollo 700 g», «Huevos 2 y más», «Ajo».
  Es una forma de anotarlo, no cómo lo dibuja la pantalla.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026

  # cantidades 1: cada cantidad se multiplica por las Personas de esa comida ÷ las Porciones de la receta; una comida sin Personas cuenta la receta como está cargada, y un ingrediente sin cantidad no se ajusta
  Scenario Outline: cantidades 1
    Given "Casa" tiene las recetas: Pollo al horno
    And la receta "Pollo al horno" tiene los ingredientes: Pechuga de pollo (400 g); Sal (a gusto)
    And la receta "Pollo al horno" tiene 4 porciones
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Pollo al horno
    And "Casa" tiene el 18 de diciembre de 2026: Cena: Pollo al horno
    And "Casa" tiene Personas del almuerzo del 17 de diciembre de 2026: <personas>
    When Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>

    Examples:
      | personas | lista                                |
      | 3        | Pechuga de pollo 700 g; Sal a gusto  |
      | 8        | Pechuga de pollo 1200 g; Sal a gusto |
      | 1        | Pechuga de pollo 500 g; Sal a gusto  |

  # cantidades 2: una receta sin Porciones cuenta como está cargada aunque la comida tenga Personas y otra receta de la misma comida sí se ajuste
  Scenario Outline: cantidades 2
    Given "Casa" tiene las recetas: Ensalada, Pollo al horno
    And la receta "Ensalada" tiene los ingredientes: Lechuga (1); Tomate (2)
    And la receta "Pollo al horno" tiene los ingredientes: Pechuga de pollo (400 g)
    And la receta "Pollo al horno" tiene 2 porciones
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Ensalada, Pollo al horno
    And "Casa" tiene Personas del almuerzo del 17 de diciembre de 2026: <personas>
    When Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>

    Examples:
      | personas | lista                                        |
      | 3        | Lechuga 1; Pechuga de pollo 600 g; Tomate 2  |
      | 10       | Lechuga 1; Pechuga de pollo 2000 g; Tomate 2 |

  # cantidades 3: la cantidad se muestra redondeada a 2 decimales como mucho, la mitad para arriba, con coma, sin separador de miles ni ceros de más, nunca 0 y sin redondear a enteros
  Scenario Outline: cantidades 3
    Given "Casa" tiene las recetas: Ensalada
    And la receta "Ensalada" tiene los ingredientes: <ingrediente>
    And la receta "Ensalada" tiene <porciones> porciones
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Ensalada
    And "Casa" tiene Personas del almuerzo del 17 de diciembre de 2026: <personas>
    When Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <item>

    Examples:
      | ingrediente       | porciones | personas | item            |
      | Lechuga (1)       | 4         | 3        | Lechuga 0,75    |
      | Lechuga (1)       | 2         | 3        | Lechuga 1,5     |
      | Lechuga (1)       | 3         | 1        | Lechuga 0,33    |
      | Lechuga (2)       | 3         | 1        | Lechuga 0,67    |
      | Lechuga (1,5)     | 3         | 2        | Lechuga 1       |
      | Harina (150 g)    | 2         | 3        | Harina 225 g    |
      | Harina (1250 g)   | 1         | 2        | Harina 2500 g   |
      | Sal (1 g)         | 8         | 1        | Sal 0,13 g      |
      | Sal (2,01 g)      | 2         | 1        | Sal 1,01 g      |
      | Pimienta (0,01 g) | 50        | 1        | Pimienta 0,01 g |
      | Aceite (0,25 l)   | 1         | 50       | Aceite 12,5 l   |

  # cantidades 4: la suma se hace con las cantidades exactas y se redondea solo al mostrarla
  Scenario Outline: cantidades 4
    Given "Casa" tiene las recetas: Ensalada
    And la receta "Ensalada" tiene los ingredientes: Lechuga (1)
    And la receta "Ensalada" tiene 3 porciones
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Ensalada / Cena: Ensalada
    And "Casa" tiene el 18 de diciembre de 2026: Almuerzo: Ensalada
    And "Casa" tiene Personas del almuerzo del 17 de diciembre de 2026: <personas>
    And "Casa" tiene Personas de la cena del 17 de diciembre de 2026: <personas>
    And "Casa" tiene Personas del almuerzo del 18 de diciembre de 2026: <personas>
    When Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>

    Examples:
      | personas | lista     |
      | 1        | Lechuga 1 |
      | 2        | Lechuga 2 |

  # cantidades 5: cada ítem se ve con su nombre y, si tiene, su cantidad sumada y su unidad; sin cantidad se ve una sola vez; «y más» va cuando hay apariciones con cantidad y sin cantidad
  Scenario Outline: cantidades 5
    Given "Casa" tiene las recetas: Tarta, Guiso
    And la receta "Tarta" tiene los ingredientes: <de_la_tarta>
    And la receta "Guiso" tiene los ingredientes: <del_guiso>
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta / Cena: Guiso
    When Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>

    Examples:
      | de_la_tarta              | del_guiso                | lista                   |
      | Pechuga de pollo (400 g) | Pechuga de pollo (700 g) | Pechuga de pollo 1100 g |
      | Ajo                      | Ajo                      | Ajo                     |
      | Perejil (atado)          | perejil (atado)          | Perejil atado           |
      | Huevos (2)               | Huevos                   | Huevos 2 y más          |
      | Huevos                   | Huevos (2)               | Huevos 2 y más          |
      | Perejil (1 atado)        | Perejil (atado)          | Perejil 1 atado y más   |
      | Huevos (2)               | Huevo                    | Huevo; Huevos 2         |

  # cantidades 6: el ajuste según las personas no cambia el «y más»
  Scenario Outline: cantidades 6
    Given "Casa" tiene las recetas: Tarta, Guiso
    And la receta "Tarta" tiene los ingredientes: Huevos (2)
    And la receta "Guiso" tiene los ingredientes: Huevos
    And la receta "Tarta" tiene 2 porciones
    And la receta "Guiso" tiene 2 porciones
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta, Guiso
    And "Casa" tiene Personas del almuerzo del 17 de diciembre de 2026: <personas>
    When Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>

    Examples:
      | personas | lista          |
      | 4        | Huevos 4 y más |
      | 1        | Huevos 1 y más |

  # cantidades 7: el nombre y la unidad se ven como están guardados en la primera aparición del rango, por fecha, almuerzo antes que cena y orden en la comida
  Scenario Outline: cantidades 7
    Given "Casa" tiene las recetas: Tarta, Guiso, Flan
    And la receta "Tarta" tiene los ingredientes: huevos (1); Azúcar (1 taza)
    And la receta "Guiso" tiene los ingredientes: Huevos (2); azucar (2 Taza)
    And la receta "Flan" tiene los ingredientes: HUEVOS (4); AZÚCAR (4 TAZA)
    And "Casa" tiene el 12 de diciembre de 2026: Almuerzo: Guiso
    And "Casa" tiene el 17 de diciembre de 2026: <el_17>
    And "Casa" tiene el 18 de diciembre de 2026: <el_18>
    When Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>

    Examples:
      | el_17                        | el_18                               | lista                   |
      | Cena: Tarta                  | Almuerzo: Guiso, Flan               | Azúcar 7 taza; huevos 7 |
      | Almuerzo: Flan / Cena: Tarta | Almuerzo: Guiso                     | AZÚCAR 7 TAZA; HUEVOS 7 |
      | Almuerzo: Guiso, Tarta, Flan | nada                                | azucar 7 Taza; Huevos 7 |
      | nada                         | Almuerzo: Flan, Guiso / Cena: Tarta | AZÚCAR 7 TAZA; HUEVOS 7 |
