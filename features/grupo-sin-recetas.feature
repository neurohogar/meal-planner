# mutation-stamp: sha256=bd4ecc3b773a3d8bd1a35ff88ad47019f13363c10417038c68454770a7a7457f
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-25T19:18:28.668280077Z","feature_name":"grupo-sin-recetas","feature_path":"features/grupo-sin-recetas.feature","background_hash":"df9d7271e84b7a31c002d8d631618260b7b25c47153fdfe8c8a118fa9b8eab42","implementation_hash":"sha256:11fd661233398c2fe6381c2e8f7acb12dc1f41730b27200ccb73ffe56f446131","scenarios":[{"index":1,"name":"grupo-sin-recetas 2","scenario_hash":"1e016771003ce920199598412d6505f29437499b82f0d2dee0f8d6f339ca406a","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T19:18:28.668280077Z"},{"index":2,"name":"grupo-sin-recetas 3","scenario_hash":"f847c0847610e83ff3e25a7f1d7e2f0e25a2e58eed6613dfbc93a84ce6dbfc91","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-25T19:18:28.668280077Z"},{"index":3,"name":"grupo-sin-recetas 4","scenario_hash":"a17907da9ba506bfdefc218e7f8ef219c6bc687bb8f7dc8c21def789a2258776","mutation_count":8,"result":{"Total":8,"Killed":8,"Survived":0,"Errors":0},"tested_at":"2026-12-25T19:18:28.668280077Z"},{"index":4,"name":"grupo-sin-recetas 5","scenario_hash":"9ef2c096fd670a8be1f823dd7eca007bd16468e09d51f4650b884768e62e77c5","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-25T19:18:28.668280077Z"}]}
# acceptance-mutation-manifest-end

Feature: grupo-sin-recetas
  Las pistas que guían a un grupo que todavía no tiene recetas: cuándo se ven, cuándo no y adónde lleva «Elegir la primera comida».
  Todas las personas ya entraron con Google, cada una en su propio dispositivo. «Hoy» es la fecha del dispositivo.
  «La pista» de una pantalla es lo que muestra porque el grupo no tiene recetas, y se anota con su texto:
  en la pantalla del grupo, arriba de los miembros, «El grupo ya está listo.» destacado, «Empezá por elegir una comida, o pasale el link de invitación a quien quieras sumar.» y el botón «Elegir la primera comida», que se anota «El grupo ya está listo.»;
  en la pestaña Calendario, «Tocá un día para elegir el almuerzo y la cena.» arriba de los días;
  en la pestaña Recetas, el mensaje de la lista; en el buscador de una comida, su mensaje.
  «P ve la pista: ninguna» es que la pantalla que P tiene delante no muestra nada por no haber recetas.
  «P tiene abierta la pestaña Calendario con el buscador del almuerzo del F» es tener abierto el detalle del día F con el buscador del almuerzo abierto y vacío.
  «Las recetas tardan en llegar a P» es que P, sin nada guardado, recibe todo lo del grupo menos las recetas, que llegan con «a P le llegan las recetas».
  «P se queda sin conexión» es que el dispositivo de P pierde la conexión y la app lo sabe. «P vuelve a tener conexión» es que la recupera.
  «P toca "▶" N veces» es tocar la flecha N veces en la pestaña Calendario.
  «Lo guardado» de P es lo que la app recibió en el dispositivo de P durante el escenario: antes de que P abra la app, no tiene nada guardado.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026

  # grupo-sin-recetas 1: quien se suma con el link ve la pista de la pantalla del grupo al sumarse y cada vez que la abre
  Scenario: grupo-sin-recetas 1
    Given Dani no tiene grupo
    When Dani abre el link de "Casa"
    Then Dani ve la pantalla del grupo "Casa"
    And Dani ve la pista: El grupo ya está listo.
    When Dani cierra la app y la vuelve a abrir
    And Dani abre el grupo desde el encabezado
    Then Dani ve la pista: El grupo ya está listo.

  # grupo-sin-recetas 2: la pista del calendario se ve en cualquier mes, y «Elegir la primera comida» abre la pestaña Calendario igual que tocarla en la barra
  Scenario Outline: grupo-sin-recetas 2
    When Ana abre la app
    And Ana toca "<flecha>" <veces> veces
    Then Ana ve la pista: Tocá un día para elegir el almuerzo y la cena.
    When Ana abre el grupo desde el encabezado
    And Ana toca "Elegir la primera comida"
    Then Ana ve el mes "<mes>"
    And Ana ve la pista: Tocá un día para elegir el almuerzo y la cena.

    Examples:
      | flecha | veces | mes            |
      | ▶      | 1     | Enero 2027     |
      | ◀      | 2     | Octubre 2026   |

  # grupo-sin-recetas 3: mientras las recetas se leen sin nada guardado, ninguna pantalla muestra su pista; al llegar, si no hay recetas, aparece
  Scenario Outline: grupo-sin-recetas 3
    Given las recetas tardan en llegar a Ana
    And Ana tiene abierta <pantalla>
    Then Ana ve la pista: ninguna
    When a Ana le llegan las recetas
    Then Ana ve la pista: <pista>

    Examples:
      | pantalla                                                                       | pista                                                            |
      | la pantalla del grupo                                                          | El grupo ya está listo.                                          |
      | la pestaña Calendario                                                          | Tocá un día para elegir el almuerzo y la cena.                   |
      | la pestaña Recetas                                                             | Todavía no hay recetas. Tocá + para agregar la primera.          |
      | la pestaña Calendario con el buscador del almuerzo del 17 de diciembre de 2026 | Todavía no hay recetas. Escribí un nombre para crear la primera. |

  # grupo-sin-recetas 4: las pistas desaparecen sin recargar cuando otro miembro agrega una receta, y vuelven si se borran todas
  Scenario Outline: grupo-sin-recetas 4
    Given Ana tiene abierta <pantalla>
    When Beto agrega la receta "Tortilla"
    Then Ana ve la pista: ninguna
    When Beto borra la receta "Tortilla"
    Then Ana ve la pista: <pista>

    Examples:
      | pantalla                                                                       | pista                                                            |
      | la pantalla del grupo                                                          | El grupo ya está listo.                                          |
      | la pestaña Calendario                                                          | Tocá un día para elegir el almuerzo y la cena.                   |
      | la pestaña Recetas                                                             | Todavía no hay recetas. Tocá + para agregar la primera.          |
      | la pestaña Calendario con el buscador del almuerzo del 17 de diciembre de 2026 | Todavía no hay recetas. Escribí un nombre para crear la primera. |

  # grupo-sin-recetas 5: sin conexión, Recetas y el buscador del día dicen solo «Todavía no hay recetas.», y la pista del grupo y la del calendario no se ven; todo vuelve con la conexión
  Scenario Outline: grupo-sin-recetas 5
    Given Ana tiene abierta <pantalla>
    When Ana se queda sin conexión
    Then Ana ve la pista: <sin_conexion>
    When Ana vuelve a tener conexión
    Then Ana ve la pista: <pista>

    Examples:
      | pantalla                                                                       | sin_conexion            | pista                                                            |
      | la pantalla del grupo                                                          | ninguna                 | El grupo ya está listo.                                          |
      | la pestaña Calendario                                                          | ninguna                 | Tocá un día para elegir el almuerzo y la cena.                   |
      | la pestaña Recetas                                                             | Todavía no hay recetas. | Todavía no hay recetas. Tocá + para agregar la primera.          |
      | la pestaña Calendario con el buscador del almuerzo del 17 de diciembre de 2026 | Todavía no hay recetas. | Todavía no hay recetas. Escribí un nombre para crear la primera. |
