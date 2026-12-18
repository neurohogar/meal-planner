# mutation-stamp: sha256=a46eb84d592545cd425c033a447b0dca9e698ae269ee6b4abeecb56429f234fc
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T20:33:09.891701097Z","feature_name":"dia","feature_path":"features/dia.feature","background_hash":"90e0bacc7cc35269731249839f450850f9f5a83ccff4f2300f7a124b976ccea2","implementation_hash":"sha256:10f37f50fc3654c032a5a097aaa729b4ebc9f4ea273ba4d8550c3631b54fa8bb","scenarios":[{"index":0,"name":"dia 1","scenario_hash":"bdafa99de57b0ebebdc5332eb38dae08b27540b003c5bcbdac2985e2a78cc14e","mutation_count":26,"result":{"Total":26,"Killed":26,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:09.891701097Z"},{"index":1,"name":"dia 2","scenario_hash":"24a1f9b1449dd3a34826c4aed381db08d0a0ced5c4991167b0a2ac0f6d3970e5","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:09.891701097Z"},{"index":2,"name":"dia 3","scenario_hash":"b7d2f1774f3e3a704dad364cd61b0ebf2c00cee5a33542f2a042a4711006bb22","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:09.891701097Z"},{"index":4,"name":"dia 5","scenario_hash":"32252649df4f51617414431fa89cf0a7ada0e587bb4c9e18602333e059abaf99","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:09.891701097Z"},{"index":5,"name":"dia 6","scenario_hash":"b18d316b2bfa08f3f7f4803b80b5489e22390d3e3d99e132717ca3f4c43f65db","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:09.891701097Z"}]}
# acceptance-mutation-manifest-end

Feature: dia
  El detalle de un día: la fecha, el almuerzo y la cena con sus recetas, quitar con la cruz y abrir una receta.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo.
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas», con las recetas en el orden en que se ven, separadas con «, ».
  Una comida sin recetas no se anota, y un día sin ninguna se anota «nada». Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P abre el día F» es, en la pestaña Calendario, ir con ◀ y ▶ al mes de F y tocar el día F.
  «P vuelve atrás» es tocar el botón para volver de la pantalla que se ve.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Ensalada, Milanesas

  # dia 1: tocar un día abre su detalle con la fecha completa, el almuerzo y después la cena
  Scenario Outline: dia 1
    When Ana abre el día <fecha>
    Then Ana ve el detalle del día "<titulo>"
    And Ana ve en el detalle el almuerzo y después la cena

    Examples:
      | fecha                   | titulo                    |
      | 17 de diciembre de 2026 | Jueves 17 de diciembre    |
      | 1 de enero de 2027      | Viernes 1 de enero        |
      | 6 de febrero de 2027    | Sábado 6 de febrero       |
      | 7 de marzo de 2027      | Domingo 7 de marzo        |
      | 12 de abril de 2027     | Lunes 12 de abril         |
      | 19 de mayo de 2027      | Miércoles 19 de mayo      |
      | 24 de junio de 2027     | Jueves 24 de junio        |
      | 2 de julio de 2027      | Viernes 2 de julio        |
      | 14 de agosto de 2027    | Sábado 14 de agosto       |
      | 2 de septiembre de 2026 | Miércoles 2 de septiembre |
      | 28 de octubre de 2026   | Miércoles 28 de octubre   |
      | 3 de noviembre de 2026  | Martes 3 de noviembre     |
      | 29 de febrero de 2028   | Martes 29 de febrero      |

  # dia 2: cada comida muestra sus recetas en el orden en que se agregaron, los días pasados igual que los futuros, y desde el detalle se vuelve al mes que se estaba mirando, sin pasar a otro día
  Scenario Outline: dia 2
    Given "Casa" tiene el <fecha>: <comidas>
    When Ana abre el día <fecha>
    Then Ana ve en el detalle: <comidas>
    And Ana no puede pasar al día anterior ni al siguiente
    When Ana vuelve atrás
    Then Ana ve el mes "<mes>"

    Examples:
      | fecha                   | comidas                                                | mes            |
      | 17 de diciembre de 2026 | Almuerzo: Tarta de zapallo, Ensalada / Cena: Milanesas | Diciembre 2026 |
      | 3 de noviembre de 2026  | Cena: Milanesas, Ensalada, Tarta de zapallo            | Noviembre 2026 |
      | 5 de enero de 2027      | Almuerzo: Ensalada                                     | Enero 2027     |
      | 6 de febrero de 2027    | nada                                                   | Febrero 2027   |

  # dia 3: tocar una receta del detalle abre la receta con «Editar» y «Borrar», sin los días donde está, y volver lleva al detalle del día
  Scenario Outline: dia 3
    Given "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo / Cena: Ensalada
    And "Casa" tiene el 20 de diciembre de 2026: Almuerzo: Tarta de zapallo, Ensalada
    When Ana abre el día 17 de diciembre de 2026
    And Ana toca la receta "<receta>"
    Then Ana ve la receta "<receta>"
    And Ana ve los botones "Editar" y "Borrar"
    And Ana no ve en qué días está la receta
    When Ana vuelve atrás
    Then Ana ve el detalle del día "Jueves 17 de diciembre"

    Examples:
      | receta           |
      | Tarta de zapallo |
      | Ensalada         |

  # dia 4: lo que se edita desde la receta abierta del detalle se ve en el detalle al volver
  Scenario Outline: dia 4
    Given "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo, Ensalada
    When Ana abre el día 17 de diciembre de 2026
    And Ana toca la receta "Tarta de zapallo"
    And Ana toca "Editar"
    And Ana escribe "<nombre>" en el campo nombre
    And Ana toca "Guardar"
    Then Ana ve la receta "<nombre>"
    When Ana vuelve atrás
    Then Ana ve el detalle del día "Jueves 17 de diciembre"
    And Ana ve en el detalle: Almuerzo: <nombre>, Ensalada

    Examples:
      | nombre            |
      | Tarta de calabaza |
      | Tarta de Zapállo  |

  # dia 5: si se borra la receta desde el detalle, se vuelve al detalle, donde ya no está
  Scenario Outline: dia 5
    Given "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo, Ensalada / Cena: Tarta de zapallo
    When Ana abre el día 17 de diciembre de 2026
    And Ana toca la receta "<receta>"
    And Ana toca "Borrar"
    And Ana confirma
    Then Ana ve el detalle del día "Jueves 17 de diciembre"
    And Ana ve en el detalle: <queda>
    And las recetas de "Casa" son: <recetas>

    Examples:
      | receta           | queda                                               | recetas                     |
      | Tarta de zapallo | Almuerzo: Ensalada                                  | Ensalada, Milanesas         |
      | Ensalada         | Almuerzo: Tarta de zapallo / Cena: Tarta de zapallo | Milanesas, Tarta de zapallo |

  # dia 6: la cruz quita la receta de esa comida sin pedir confirmación; la receta sigue en el grupo y en los demás días
  Scenario Outline: dia 6
    Given "Casa" tiene el <fecha>: Almuerzo: Tarta de zapallo, Ensalada / Cena: Tarta de zapallo
    And "Casa" tiene el 20 de diciembre de 2026: Almuerzo: Tarta de zapallo, Ensalada
    When Ana abre el día <fecha>
    And Ana toca la cruz de "<receta>" en <comida>
    Then Ana no ve ninguna pregunta ni aviso
    And Ana ve en el detalle: <queda>
    And en "Casa", el <fecha> tiene: <queda>
    And en "Casa", el 20 de diciembre de 2026 tiene: Almuerzo: Tarta de zapallo, Ensalada
    And las recetas de "Casa" son: Ensalada, Milanesas, Tarta de zapallo

    Examples:
      | fecha                   | receta           | comida      | queda                                               |
      | 17 de diciembre de 2026 | Tarta de zapallo | el almuerzo | Almuerzo: Ensalada / Cena: Tarta de zapallo         |
      | 3 de noviembre de 2026  | Tarta de zapallo | la cena     | Almuerzo: Tarta de zapallo, Ensalada                |
      | 5 de enero de 2027      | Ensalada         | el almuerzo | Almuerzo: Tarta de zapallo / Cena: Tarta de zapallo |
