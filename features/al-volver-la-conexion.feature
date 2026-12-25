Feature: al-volver-la-conexion
  Qué pasa cuando vuelve la conexión con la app abierta: lo que cambiaron los demás aparece sin recargar, el aviso desaparece y el formulario abierto se actualiza.
  Los tildes pendientes están en tildes-pendientes; a quien sacaron sin conexión, en borrar-lo-guardado.
  Todas las personas ya entraron con Google, cada una en su propio dispositivo. «Hoy» es la fecha del dispositivo; «Esta semana» va del 13 al 19 de diciembre.
  «P se queda sin conexión» es que el dispositivo de P pierde la conexión y la app lo sabe. «P vuelve a tener conexión» es que la recupera, con la app abierta.
  «El aviso de arriba» es el aviso fijo debajo del encabezado. No es uno de los avisos de «P no ve ninguna pregunta ni aviso».
  Un ingrediente se anota «nombre (cantidad unidad)»: «Zapallo (1 kg)», «Huevos (3)». Varios se separan con «; ».
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas»; «nada» es un día sin recetas.
  La lista se anota con cada ítem tal como se ve, en el orden en que se ven, separados con «; ». Un ítem tildado lleva «✓ » adelante.
  «P agrega "R" en la cena del F» es abrir el día F en la pestaña Calendario, buscar R en el buscador de la cena y tocar el resultado R.
  «P toca "Editar" en "R"» es tocar la pestaña Recetas, abrir R desde la lista y tocar «Editar».
  «P edita "R" y escribe "T" en el campo C» es abrir R, tocar «Editar», escribir T en C y tocar «Guardar».
  «P agrega la receta "N"» es tocar «+» en la pestaña Recetas, escribir N en el nombre y tocar «Guardar».
  «P borra la receta "R"» es abrir R, tocar «Borrar» y confirmar.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Tortilla
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Cebolla (300 g)
    And la receta "Tortilla" tiene los ingredientes: Huevos (3); Papa (1 kg)
    And la receta "Tortilla" tiene 4 porciones
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo

  # al-volver-la-conexion 1: lo que otro miembro cambió en el calendario mientras tanto aparece al volver la conexión, sin recargar, y el aviso desaparece
  Scenario Outline: al-volver-la-conexion 1
    Given Ana tiene abierta la pestaña Calendario
    When Ana se queda sin conexión
    And Beto agrega "<receta>" en la cena del <fecha>
    Then Ana ve en el mes el <fecha>: <antes>
    When Ana vuelve a tener conexión
    Then Ana ve en el mes el <fecha>: <despues>
    And Ana no ve ningún aviso arriba

    Examples:
      | receta           | fecha                   | antes                      | despues                                     |
      | Tortilla         | 17 de diciembre de 2026 | Almuerzo: Tarta de zapallo | Almuerzo: Tarta de zapallo / Cena: Tortilla |
      | Tarta de zapallo | 18 de diciembre de 2026 | nada                       | Cena: Tarta de zapallo                      |

  # al-volver-la-conexion 2: los tildes de otro miembro y los cambios que cambian la lista aparecen en Compras al volver la conexión
  Scenario Outline: al-volver-la-conexion 2
    Given Ana tiene abierta la pestaña Compras
    And Beto tiene abierta la pestaña Compras
    When Ana se queda sin conexión
    And Beto tilda "<tildado>"
    And Beto agrega "Tortilla" en la cena del 18 de diciembre de 2026
    Then Ana ve la lista: Cebolla 300 g; Zapallo 1 kg
    When Ana vuelve a tener conexión
    Then Ana ve la lista: <lista>

    Examples:
      | tildado       | lista                                              |
      | Cebolla 300 g | Huevos 3; Papa 1 kg; Zapallo 1 kg; ✓ Cebolla 300 g |
      | Zapallo 1 kg  | Cebolla 300 g; Huevos 3; Papa 1 kg; ✓ Zapallo 1 kg |

  # al-volver-la-conexion 3: las recetas que otro miembro editó o agregó mientras tanto aparecen al volver la conexión, en la receta abierta y en la lista
  Scenario Outline: al-volver-la-conexion 3
    Given Ana tiene abierta la receta "Tortilla"
    When Ana se queda sin conexión
    And Beto edita "Tortilla" y escribe "<nombre>" en el campo nombre
    And Beto agrega la receta "<nueva>"
    Then Ana ve la receta "Tortilla"
    When Ana vuelve a tener conexión
    Then Ana ve la receta "<nombre>"
    When Ana toca la pestaña Recetas
    Then Ana ve las recetas: <recetas>

    Examples:
      | nombre            | nueva     | recetas                                        |
      | Tortilla de papas | Milanesas | Milanesas, Tarta de zapallo, Tortilla de papas |
      | Omelette          | Ñoquis    | Ñoquis, Omelette, Tarta de zapallo             |

  # al-volver-la-conexion 4: los miembros y el link de invitación se actualizan al volver la conexión
  Scenario: al-volver-la-conexion 4
    Given Caro no tiene grupo
    And Ana tiene abierta la pantalla del grupo
    When Ana se queda sin conexión
    And Caro abre el link de "Casa"
    And Beto toca "Nuevo link"
    Then Ana ve estos miembros: Ana, Beto
    And Ana ve el link anterior de "Casa"
    When Ana vuelve a tener conexión
    Then Ana ve estos miembros: Ana, Beto, Caro
    And Ana ve el link nuevo de "Casa"

  # al-volver-la-conexion 5: un formulario abierto conserva lo escrito sin conexión y, al volver, se actualiza con lo que guardó otro miembro con las reglas de «Formulario abierto»
  Scenario Outline: al-volver-la-conexion 5
    Given Ana tiene abierta la edición de "Tortilla"
    When Ana se queda sin conexión
    And Ana escribe "<de_ana>" en el campo nombre
    And Beto toca "Editar" en "Tortilla"
    And Beto escribe "<porciones>" en el campo porciones
    And Beto toca "Guardar"
    Then Ana ve "4" en el campo porciones
    When Ana vuelve a tener conexión
    Then Ana ve "<porciones>" en el campo porciones
    And Ana ve "<de_ana>" en el campo nombre
    And Ana ve arriba del formulario: Otro miembro cambió esta receta.
    When Ana toca "Guardar"
    Then Ana ve la receta "<de_ana>"
    And Ana ve las porciones: Rinde <porciones> porciones

    Examples:
      | de_ana            | porciones |
      | Tortilla de papas | 6         |
      | Omelette          | 2         |

  # al-volver-la-conexion 6: si otro miembro borró la receta que se estaba editando, al volver la conexión se vuelve a la lista con «Esta receta se borró.» y lo escrito no se guarda
  Scenario: al-volver-la-conexion 6
    Given Ana tiene abierta la edición de "Tortilla"
    When Ana se queda sin conexión
    And Ana escribe "Tortilla de papas" en el campo nombre
    And Beto borra la receta "Tortilla"
    Then Ana ve "Tortilla de papas" en el campo nombre
    When Ana vuelve a tener conexión
    Then Ana ve la pestaña Recetas
    And Ana ve el mensaje "Esta receta se borró."
    And las recetas de "Casa" son: Tarta de zapallo
