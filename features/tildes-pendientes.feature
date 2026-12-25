Feature: tildes-pendientes
  Tildar y destildar en Compras sin conexión: cómo se ve, cuándo se manda y qué queda al mandarlo.
  Todas las personas ya entraron con Google, cada una en su propio dispositivo. «Hoy» es la fecha del dispositivo; «Esta semana» va del 13 al 19 de diciembre.
  «P se queda sin conexión» es que el dispositivo de P pierde la conexión y la app lo sabe. «P vuelve a tener conexión» es que la recupera.
  Un tilde pendiente es uno que se hizo y todavía no se mandó.
  «P quiere tildar "X" y no llega por falta de conexión» es que P tilda X creyendo tener conexión y el tilde no llega, porque la señal se cortó; enseguida la señal vuelve. Lo mismo con destildar.
  «P vuelve a tener conexión y lo que manda es rechazado» es que vuelve la conexión, los tildes pendientes llegan y no se aceptan.
  Un ingrediente se anota «nombre (cantidad unidad)»: «Zapallo (1 kg)», «Lechuga (1)», «Ajo». Varios se separan con «; ».
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas».
  La lista se anota con cada ítem tal como se ve, en el orden en que se ven, separados con «; ». Un ítem tildado lleva «✓ » adelante.
  Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P tiene abierta la pestaña Compras» es haber abierto la app con conexión y tocado la pestaña Compras, que muestra «Esta semana».
  «P tilda "X"» es tocar el tilde del ítem sin tildar que se ve como X; «P destilda "X"» es tocar el tilde del ítem tildado que se ve como X.
  «P agrega "R" en el almuerzo del F» es abrir el día F en la pestaña Calendario, buscar R en el buscador del almuerzo y tocar el resultado R.
  «P quita "R" del almuerzo del F» es abrir el día F y tocar la cruz de R en el almuerzo.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Ensalada, Tortilla
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Cebolla (300 g); Huevos (2); Ajo
    And la receta "Ensalada" tiene los ingredientes: Lechuga (1); Huevos; Ajo
    And la receta "Tortilla" tiene los ingredientes: Huevos (3); Papa (1 kg)
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo / Cena: Ensalada
    And Ana tiene abierta la pestaña Compras
    And Beto tiene abierta la pestaña Compras
    And Ana tilda "Ajo"

  # tildes-pendientes 1: sin conexión se tilda y se destilda: se ve enseguida, sin aviso, y queda aunque se cierre la app; los demás no lo ven hasta que vuelve la conexión con la app abierta
  Scenario Outline: tildes-pendientes 1
    When Ana se queda sin conexión
    And Ana tilda "<tildado>"
    And Ana destilda "Ajo"
    Then Ana ve la lista: <lista>
    And Ana no ve ninguna pregunta ni aviso
    When Ana cierra la app y la vuelve a abrir
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>
    And Beto ve la lista: Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo
    When Ana vuelve a tener conexión
    Then Beto ve la lista: <lista>

    Examples:
      | tildado        | lista                                                         |
      | Zapallo 1 kg   | Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; ✓ Zapallo 1 kg |
      | Huevos 2 y más | Ajo; Cebolla 300 g; Lechuga 1; Zapallo 1 kg; ✓ Huevos 2 y más |

  # tildes-pendientes 2: si la conexión vuelve con la app cerrada, los tildes pendientes se mandan la próxima vez que se abre
  Scenario Outline: tildes-pendientes 2
    When Ana se queda sin conexión
    And Ana tilda "<tildado>"
    And Ana tiene la app cerrada
    And Ana vuelve a tener conexión
    Then Beto ve la lista: Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo
    When Ana abre la app
    Then Beto ve la lista: <lista>

    Examples:
      | tildado       | lista                                                           |
      | Lechuga 1     | Cebolla 300 g; Huevos 2 y más; Zapallo 1 kg; ✓ Ajo; ✓ Lechuga 1 |
      | Cebolla 300 g | Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo; ✓ Cebolla 300 g |

  # tildes-pendientes 3: de cada ítem se manda solo lo último que se hizo, y queda aunque otro miembro lo haya tocado mientras tanto, porque es lo último que se guardó; lo que Ana no tocó queda como lo dejó el otro
  Scenario Outline: tildes-pendientes 3
    When Ana se queda sin conexión
    And Ana tilda "<item>"
    And Ana destilda "<item>"
    And Ana tilda "<otro>"
    And Beto tilda "<item>"
    And Beto destilda "Ajo"
    And Ana vuelve a tener conexión
    Then Ana ve la lista: <lista>
    And Beto ve la lista: <lista>

    Examples:
      | item          | otro           | lista                                                         |
      | Zapallo 1 kg  | Lechuga 1      | Ajo; Cebolla 300 g; Huevos 2 y más; Zapallo 1 kg; ✓ Lechuga 1 |
      | Cebolla 300 g | Huevos 2 y más | Ajo; Cebolla 300 g; Lechuga 1; Zapallo 1 kg; ✓ Huevos 2 y más |

  # tildes-pendientes 4: el tilde pendiente confirma la cantidad que se veía al tocarlo: si mientras tanto cambió, el ítem aparece sin tildar con la cantidad nueva, y no se vuelve a tildar si vuelve la cantidad de antes
  Scenario Outline: tildes-pendientes 4
    When Ana se queda sin conexión
    And Ana tilda "<tildado>"
    And Ana tiene la app cerrada
    And Beto agrega "Tortilla" en el almuerzo del 19 de diciembre de 2026
    And Ana vuelve a tener conexión
    And Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <con_tortilla>
    When Beto quita "Tortilla" del almuerzo del 19 de diciembre de 2026
    And Beto toca la pestaña Compras
    Then Beto ve la lista: <sin_tortilla>
    And Ana ve la lista: <sin_tortilla>

    Examples:
      | tildado        | con_tortilla                                                               | sin_tortilla                                                    |
      | Huevos 2 y más | Cebolla 300 g; Huevos 5 y más; Lechuga 1; Papa 1 kg; Zapallo 1 kg; ✓ Ajo   | Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo   |
      | Cebolla 300 g  | Huevos 5 y más; Lechuga 1; Papa 1 kg; Zapallo 1 kg; ✓ Ajo; ✓ Cebolla 300 g | Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo; ✓ Cebolla 300 g |

  # tildes-pendientes 5: un tilde que no llega por falta de conexión, aunque la app creyera tenerla, no avisa ninguna falla: queda pendiente y se manda la próxima vez que se abre la app con conexión
  Scenario Outline: tildes-pendientes 5
    When Ana quiere <accion> y no llega por falta de conexión
    Then Ana ve la lista: <lista>
    And Ana no ve ninguna pregunta ni aviso
    And Beto ve la lista: Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo
    When Ana cierra la app y la vuelve a abrir
    Then Beto ve la lista: <lista>

    Examples:
      | accion                 | lista                                                           |
      | tildar "Cebolla 300 g" | Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo; ✓ Cebolla 300 g |
      | destildar "Ajo"        | Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg     |

  # tildes-pendientes 6: si los tildes pendientes llegan y son rechazados, se avisa y los ítems vuelven a como estaban
  Scenario: tildes-pendientes 6
    When Ana se queda sin conexión
    And Ana tilda "Cebolla 300 g"
    And Ana destilda "Ajo"
    And Ana vuelve a tener conexión y lo que manda es rechazado
    Then Ana ve un aviso de que la acción falló
    And Ana ve la lista: Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo
    And Beto ve la lista: Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo

  # tildes-pendientes 7: sin conexión un tilde vale para el rango en que se toca, como siempre
  Scenario Outline: tildes-pendientes 7
    Given "Casa" tiene el 22 de diciembre de 2026: Almuerzo: Tortilla
    When Ana se queda sin conexión
    And Ana elige el rango "<rango>"
    And Ana tilda "<tildado>"
    Then Ana ve la lista: <lista>
    When Ana elige el rango "Esta semana"
    Then Ana ve la lista: Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo
    When Ana vuelve a tener conexión
    And Beto elige el rango "<rango>"
    Then Beto ve la lista: <lista>

    Examples:
      | rango            | tildado        | lista                                                                    |
      | Este mes         | Huevos 5 y más | Ajo; Cebolla 300 g; Lechuga 1; Papa 1 kg; Zapallo 1 kg; ✓ Huevos 5 y más |
      | Semana que viene | Papa 1 kg      | Huevos 3; ✓ Papa 1 kg                                                    |
