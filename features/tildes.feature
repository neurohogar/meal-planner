Feature: tildes
  Tildar y destildar los ítems de la lista de compras: dónde quedan, para qué rango valen y cuándo se destildan solos.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo; «Esta semana» va del 13 al 19 de diciembre.
  Un ingrediente se anota «nombre (cantidad unidad)»: «Zapallo (1 kg)», «Lechuga (1)», «Ajo». Varios se separan con «; ».
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas».
  La lista se anota con cada ítem tal como se ve, en el orden en que se ven, separados con «; ». Un ítem tildado lleva «✓ » adelante: se ve tachado, en la parte de los tildados.
  Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P tiene abierta la pestaña Compras» es haber abierto la app y tocado la pestaña Compras, que muestra «Esta semana».
  «P tilda "X"» es tocar el tilde del ítem sin tildar que se ve como X; «P destilda "X"» es tocar el tilde del ítem tildado que se ve como X.
  «P elige el rango "X"» es tocar X entre los rangos; «P elige las fechas del F al F» es tocar «Elegir fechas» y elegir la fecha de inicio y la de fin.
  «P agrega "R" en el almuerzo del F» es abrir el día F en la pestaña Calendario, buscar R en el buscador del almuerzo y tocar el resultado R.
  «P quita "R" del almuerzo del F» es abrir el día F y tocar la cruz de R en el almuerzo.
  «P toca "Editar" en "R"» es tocar la pestaña Recetas, abrir R desde la lista y tocar «Editar».

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Ensalada, Tortilla, Pan de ajo
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Cebolla (300 g); Huevos (2); Ajo
    And la receta "Ensalada" tiene los ingredientes: Lechuga (1); Huevos; Ajo
    And la receta "Tortilla" tiene los ingredientes: Huevos (3); Papa (1 kg)
    And la receta "Pan de ajo" tiene los ingredientes: Pan (1); Ajo (1)
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo / Cena: Ensalada
    And Ana tiene abierta la pestaña Compras

  # tildes 1: tildar y destildar se guarda al tocar; el tildado pasa enseguida a la parte de los tildados, tachado, y al destildarlo vuelve a su lugar
  Scenario Outline: tildes 1
    When Ana tilda "<primero>"
    And Ana tilda "<segundo>"
    Then Ana ve la lista: <tildados>
    When Ana destilda "<primero>"
    Then Ana ve la lista: <destildado>
    And Ana no ve ninguna pregunta ni aviso
    When Ana cierra la app y la vuelve a abrir
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <destildado>

    Examples:
      | primero        | segundo       | tildados                                                        | destildado                                                    |
      | Zapallo 1 kg   | Cebolla 300 g | Ajo; Huevos 2 y más; Lechuga 1; ✓ Cebolla 300 g; ✓ Zapallo 1 kg | Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g |
      | Ajo            | Lechuga 1     | Cebolla 300 g; Huevos 2 y más; Zapallo 1 kg; ✓ Ajo; ✓ Lechuga 1 | Ajo; Cebolla 300 g; Huevos 2 y más; Zapallo 1 kg; ✓ Lechuga 1 |
      | Huevos 2 y más | Ajo           | Cebolla 300 g; Lechuga 1; Zapallo 1 kg; ✓ Ajo; ✓ Huevos 2 y más | Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo |

  # tildes 2: un tilde vale solo para ese rango exacto: otro rango no lo ve, y «Elegir fechas» con las mismas fechas sí
  Scenario Outline: tildes 2
    Given "Casa" tiene el 22 de diciembre de 2026: Almuerzo: Tarta de zapallo
    When Ana tilda "Cebolla 300 g"
    And Ana elige <otro_rango>
    Then Ana ve la lista: <lista>
    When Ana elige el rango "Esta semana"
    Then Ana ve la lista: Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g

    Examples:
      | otro_rango                                                        | lista                                                         |
      | el rango "Este mes"                                               | Ajo; Cebolla 600 g; Huevos 4 y más; Lechuga 1; Zapallo 2 kg   |
      | el rango "Semana que viene"                                       | Ajo; Cebolla 300 g; Huevos 2; Zapallo 1 kg                    |
      | las fechas del 17 de diciembre de 2026 al 17 de diciembre de 2026 | Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg   |
      | las fechas del 13 de diciembre de 2026 al 19 de diciembre de 2026 | Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g |

  # tildes 3: en la misma semana «Esta semana» conserva sus tildes; cuando empieza otra semana es otro rango, con los tildes de esas fechas, y las fechas elegidas no cambian con el día
  Scenario Outline: tildes 3
    Given "Casa" tiene el 21 de diciembre de 2026: Almuerzo: Tarta de zapallo / Cena: Ensalada
    When Ana tilda "Cebolla 300 g"
    And Ana elige el rango "Semana que viene"
    And Ana tilda "Lechuga 1"
    And hoy es <nuevo_hoy>
    And Ana cierra la app y la vuelve a abrir
    And Ana toca la pestaña Compras
    Then Ana ve las fechas "<fechas>"
    And Ana ve la lista: <lista>
    When Ana elige las fechas del 13 de diciembre de 2026 al 19 de diciembre de 2026
    Then Ana ve la lista: Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g

    Examples:
      | nuevo_hoy               | fechas                    | lista                                                         |
      | 19 de diciembre de 2026 | Del 13 al 19 de diciembre | Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g |
      | 20 de diciembre de 2026 | Del 20 al 26 de diciembre | Ajo; Cebolla 300 g; Huevos 2 y más; Zapallo 1 kg; ✓ Lechuga 1 |

  # tildes 4: agregar una receta que cambia la cantidad que se ve destilda el ítem sin aviso, aunque lo haga quien lo tildó; si lo que se ve no cambia, el tilde queda; un ítem sin cantidad se destilda si pasa a verse con cantidad
  Scenario Outline: tildes 4
    When Ana tilda "<tildado>"
    And <quien> agrega "<receta>" en el almuerzo del 19 de diciembre de 2026
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>
    And Ana no ve ninguna pregunta ni aviso

    Examples:
      | quien | tildado        | receta           | lista                                                                      |
      | Beto  | Huevos 2 y más | Tortilla         | Ajo; Cebolla 300 g; Huevos 5 y más; Lechuga 1; Papa 1 kg; Zapallo 1 kg     |
      | Ana   | Huevos 2 y más | Tortilla         | Ajo; Cebolla 300 g; Huevos 5 y más; Lechuga 1; Papa 1 kg; Zapallo 1 kg     |
      | Beto  | Cebolla 300 g  | Tarta de zapallo | Ajo; Cebolla 600 g; Huevos 4 y más; Lechuga 1; Zapallo 2 kg                |
      | Beto  | Cebolla 300 g  | Tortilla         | Ajo; Huevos 5 y más; Lechuga 1; Papa 1 kg; Zapallo 1 kg; ✓ Cebolla 300 g   |
      | Ana   | Ajo            | Ensalada         | Cebolla 300 g; Huevos 2 y más; Lechuga 2; Zapallo 1 kg; ✓ Ajo              |
      | Beto  | Ajo            | Pan de ajo       | Ajo 1 y más; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Pan 1; Zapallo 1 kg |

  # tildes 5: quitar una receta que baja la cantidad que se ve también destilda el ítem; un ítem sin cantidad queda tildado mientras se siga viendo sin cantidad
  Scenario Outline: tildes 5
    Given "Casa" tiene el 18 de diciembre de 2026: Almuerzo: Tarta de zapallo
    When Ana tilda "<tildado>"
    And <quien> quita "Tarta de zapallo" del almuerzo del <fecha>
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>

    Examples:
      | quien | tildado       | fecha                   | lista                                                         |
      | Beto  | Cebolla 600 g | 18 de diciembre de 2026 | Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg   |
      | Ana   | Zapallo 2 kg  | 17 de diciembre de 2026 | Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg   |
      | Beto  | Lechuga 1     | 18 de diciembre de 2026 | Ajo; Cebolla 300 g; Huevos 2 y más; Zapallo 1 kg; ✓ Lechuga 1 |
      | Ana   | Ajo           | 17 de diciembre de 2026 | Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo |

  # tildes 6: cambiar Personas destilda los ítems cuya cantidad cambia, y no los que se ven igual
  Scenario Outline: tildes 6
    Given la receta "Tarta de zapallo" tiene 2 porciones
    When Ana tilda "<tildado>"
    And <quien> abre el día 17 de diciembre de 2026
    And <quien> escribe "<personas>" en Personas del almuerzo
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>

    Examples:
      | quien | tildado       | personas | lista                                                         |
      | Beto  | Cebolla 300 g | 4        | Ajo; Cebolla 600 g; Huevos 4 y más; Lechuga 1; Zapallo 2 kg   |
      | Ana   | Zapallo 1 kg  | 1        | Ajo; Cebolla 150 g; Huevos 1 y más; Lechuga 1; Zapallo 0,5 kg |
      | Beto  | Cebolla 300 g | 2        | Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g |

  # tildes 7: editar los ingredientes destilda el ítem si cambia lo que se ve después del nombre, también si aparece o desaparece «y más»; un cambio que redondeado da lo mismo o solo de mayúsculas no lo destilda
  Scenario Outline: tildes 7
    Given la receta "Tarta de zapallo" tiene 3 porciones
    And "Casa" tiene Personas del almuerzo del 17 de diciembre de 2026: 1
    When Ana tilda "<tildado>"
    And <quien> toca "Editar" en "<receta>"
    And <quien> cambia el ingrediente "<ingrediente>" a "<nombre>" con cantidad "<cantidad>" y unidad "<unidad>"
    And <quien> toca "Guardar"
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>

    Examples:
      | quien | tildado           | receta           | ingrediente | nombre  | cantidad | unidad | lista                                                               |
      | Beto  | Zapallo 0,33 kg   | Tarta de zapallo | Zapallo     | Zapallo | 0,99     | kg     | Ajo; Cebolla 100 g; Huevos 0,67 y más; Lechuga 1; ✓ Zapallo 0,33 kg |
      | Ana   | Zapallo 0,33 kg   | Tarta de zapallo | Zapallo     | Zapallo | 1,2      | kg     | Ajo; Cebolla 100 g; Huevos 0,67 y más; Lechuga 1; Zapallo 0,4 kg    |
      | Beto  | Cebolla 100 g     | Tarta de zapallo | Cebolla     | cebolla | 300      | g      | Ajo; Huevos 0,67 y más; Lechuga 1; Zapallo 0,33 kg; ✓ cebolla 100 g |
      | Beto  | Lechuga 1         | Ensalada         | Huevos      | Lechuga |          |        | Ajo; Cebolla 100 g; Huevos 0,67; Lechuga 1 y más; Zapallo 0,33 kg   |
      | Ana   | Huevos 0,67 y más | Ensalada         | Huevos      | Pepino  |          |        | Ajo; Cebolla 100 g; Huevos 0,67; Lechuga 1; Pepino; Zapallo 0,33 kg |

  # tildes 8: cambiar las Porciones de una receta destilda los ítems cuya cantidad cambia; un ítem sin cantidad queda tildado
  Scenario Outline: tildes 8
    Given la receta "Tarta de zapallo" tiene 3 porciones
    And "Casa" tiene Personas del almuerzo del 17 de diciembre de 2026: 1
    When Ana tilda "<tildado>"
    And <quien> toca "Editar" en "Tarta de zapallo"
    And <quien> escribe "<porciones>" en el campo porciones
    And <quien> toca "Guardar"
    And Ana toca la pestaña Compras
    Then Ana ve la lista: <lista>

    Examples:
      | quien | tildado           | porciones | lista                                                              |
      | Beto  | Cebolla 100 g     | 6         | Ajo; Cebolla 50 g; Huevos 0,33 y más; Lechuga 1; Zapallo 0,17 kg   |
      | Ana   | Huevos 0,67 y más |           | Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg        |
      | Beto  | Ajo               | 6         | Cebolla 50 g; Huevos 0,33 y más; Lechuga 1; Zapallo 0,17 kg; ✓ Ajo |

  # tildes 9: un ítem que desaparece de la lista y vuelve en el mismo rango vuelve tildado solo si se ve con la misma cantidad que cuando se tildó
  Scenario Outline: tildes 9
    Given "Casa" tiene las recetas: Ensalada chica, Ensalada grande
    And la receta "Ensalada chica" tiene los ingredientes: Lechuga (1)
    And la receta "Ensalada grande" tiene los ingredientes: Lechuga (2)
    When Ana tilda "Lechuga 1"
    And Beto quita "Ensalada" de la cena del 17 de diciembre de 2026
    Then Ana ve la lista: Ajo; Cebolla 300 g; Huevos 2; Zapallo 1 kg
    When Beto agrega "<vuelve>" en la cena del <fecha>
    Then Ana ve la lista: <lista>

    Examples:
      | vuelve          | fecha                   | lista                                                         |
      | Ensalada        | 18 de diciembre de 2026 | Ajo; Cebolla 300 g; Huevos 2 y más; Zapallo 1 kg; ✓ Lechuga 1 |
      | Ensalada chica  | 17 de diciembre de 2026 | Ajo; Cebolla 300 g; Huevos 2; Zapallo 1 kg; ✓ Lechuga 1       |
      | Ensalada grande | 17 de diciembre de 2026 | Ajo; Cebolla 300 g; Huevos 2; Lechuga 2; Zapallo 1 kg         |

  # tildes 10: un ítem que se destildó porque cambió su cantidad no se vuelve a tildar si la cantidad vuelve a ser la de antes, lo cambie otro miembro mientras se mira la lista o quien lo tildó desde el calendario
  Scenario Outline: tildes 10
    When Ana tilda "Lechuga 1"
    And <quien> agrega "Ensalada" en el almuerzo del 18 de diciembre de 2026
    And <quien> quita "Ensalada" del almuerzo del 18 de diciembre de 2026
    And Ana toca la pestaña Compras
    Then Ana ve la lista: Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg

    Examples:
      | quien |
      | Beto  |
      | Ana   |
