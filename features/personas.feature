# mutation-stamp: sha256=c97033a1c4a255af66ae9a5a5e9b84b029f8a04ed9c246f1ea14aebb76383cf4
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T20:33:12.198333321Z","feature_name":"personas","feature_path":"features/personas.feature","background_hash":"3097efffb5c9bc20e44be12e7fa293afd0a77d87eb97239e2fe7bfbac8cb6d37","implementation_hash":"sha256:ddf45efcd96cc0ee4f515a930542227f1ed7da50b071e73e6303b054639e4fa4","scenarios":[{"index":0,"name":"personas 1","scenario_hash":"94324c5fc39a8dccb136baab49551d6022e2410e51b1a27f160fe797faf8b392","mutation_count":7,"result":{"Total":7,"Killed":7,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:12.198333321Z"},{"index":1,"name":"personas 2","scenario_hash":"dd219a4f5e48c7228772a078ab63820cd63d53f709d6bad7d6c8d0fb146672c0","mutation_count":1,"result":{"Total":1,"Killed":1,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:12.198333321Z"}]}
# acceptance-mutation-manifest-end

Feature: personas
  Cada comida guarda para cuántas personas es, en el campo «Personas» del detalle del día.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo.
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas». Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P abre el día F» es, en la pestaña Calendario, ir con ◀ y ▶ al mes de F y tocar el día F.
  «P escribe "T" en Personas del almuerzo» es escribir T en ese campo del detalle que está abierto y dejarlo: se guarda solo.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Ensalada

  # personas 1: una comida nueva tiene Personas vacío; se guarda al cambiarlo, uno para el almuerzo y otro para la cena, en días pasados y futuros igual
  Scenario Outline: personas 1
    When Ana abre el día <fecha>
    Then Ana ve Personas del almuerzo: vacío
    And Ana ve Personas de la cena: vacío
    When Ana escribe "<almuerzo>" en Personas del almuerzo
    And Ana escribe "<cena>" en Personas de la cena
    Then Ana ve Personas del almuerzo: <almuerzo>
    And Ana ve Personas de la cena: <cena>
    And en "Casa", Personas del almuerzo del <fecha> es: <almuerzo>
    And en "Casa", Personas de la cena del <fecha> es: <cena>

    Examples:
      | fecha                   | almuerzo | cena |
      | 17 de diciembre de 2026 | 4        | 2    |
      | 3 de noviembre de 2026  | 1        | 50   |
      | 5 de enero de 2027      | 50       | 1    |

  # personas 2: borrar Personas lo deja vacío
  Scenario Outline: personas 2
    Given "Casa" tiene Personas del almuerzo del 17 de diciembre de 2026: <antes>
    When Ana abre el día 17 de diciembre de 2026
    Then Ana ve Personas del almuerzo: <antes>
    When Ana escribe "" en Personas del almuerzo
    Then Ana ve Personas del almuerzo: vacío
    And en "Casa", Personas del almuerzo del 17 de diciembre de 2026 es: vacío

    Examples:
      | antes |
      | 4     |
      | 50    |

  # personas 3: lo que no es un número entero de 1 a 50 es un error y no cambia nada
  Scenario Outline: personas 3
    Given "Casa" tiene Personas de la cena del 17 de diciembre de 2026: 4
    When Ana abre el día 17 de diciembre de 2026
    And Ana escribe "<escrito>" en Personas de la cena
    Then Ana ve un error en Personas de la cena
    And en "Casa", Personas de la cena del 17 de diciembre de 2026 es: 4

    Examples:
      | escrito |
      | 0       |
      | 51      |
      | 60      |
      | 1,5     |
      | 1.5     |
      | -4      |
      | muchas  |

  # personas 4: Personas es independiente de las recetas: se carga sin recetas, quitar las recetas no lo borra, y no se compara con las porciones
  Scenario Outline: personas 4
    Given la receta "Tarta de zapallo" tiene 4 porciones
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo, Ensalada
    When Ana abre el día 17 de diciembre de 2026
    And Ana escribe "<personas>" en Personas del almuerzo
    And Ana escribe "<personas>" en Personas de la cena
    Then Ana no ve ninguna pregunta ni aviso
    When Ana toca la cruz de "Tarta de zapallo" en el almuerzo
    And Ana toca la cruz de "Ensalada" en el almuerzo
    Then Ana ve en el detalle: nada
    And Ana ve Personas del almuerzo: <personas>
    And en "Casa", Personas del almuerzo del 17 de diciembre de 2026 es: <personas>
    And en "Casa", Personas de la cena del 17 de diciembre de 2026 es: <personas>
    And la receta "Tarta de zapallo" sigue como estaba

    Examples:
      | personas |
      | 8        |
      | 4        |
      | 2        |

  # personas 5: si dos miembros cambian Personas de la misma comida, queda el último que se guardó, también en el detalle abierto del otro
  Scenario Outline: personas 5
    When Ana abre el día 17 de diciembre de 2026
    And Beto abre el día 17 de diciembre de 2026
    And Ana escribe "<primero>" en Personas del almuerzo
    And Beto escribe "<ultimo>" en Personas del almuerzo
    Then en "Casa", Personas del almuerzo del 17 de diciembre de 2026 es: <ultimo>
    And Ana ve Personas del almuerzo: <ultimo>
    And Beto ve Personas del almuerzo: <ultimo>

    Examples:
      | primero | ultimo |
      | 4       | 6      |
      | 10      | 2      |
