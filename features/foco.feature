# mutation-stamp: sha256=c6e7428a255d2ceda558487bb500f80f7ee28cd337fb130ccea35b15040985c7
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-26T02:43:44.893806516Z","feature_name":"foco","feature_path":"features/foco.feature","background_hash":"801ae1ef19a223d5a2e2446f8c3e688dd21616ffd47714daf4ecbcf5af9bfae6","implementation_hash":"sha256:c0f7dced5ff46ed0c53873551fd0c25cfae6ac86d30f467a0f8625cbb27f5fd7","scenarios":[{"index":0,"name":"foco 1","scenario_hash":"763a1ade59989dbe1b23ff32be7e0b4553415e1aa668641ceddcb1007737d053","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:43:44.893806516Z"},{"index":1,"name":"foco 2","scenario_hash":"8a430d0775a37c0a7a8040e3c53a20553772fd4d6e751ad629372155372b7859","mutation_count":30,"result":{"Total":30,"Killed":30,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:43:44.893806516Z"},{"index":2,"name":"foco 3","scenario_hash":"f1034d22167a91bd3c2b935b111a24f218a7510e19edcc10887ba1a6bc111724","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:43:44.893806516Z"},{"index":3,"name":"foco 4","scenario_hash":"ccf97555353480524422d1802da9950ef3aa80c7ecd4a92d969741163e11b852","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:43:44.893806516Z"},{"index":4,"name":"foco 5","scenario_hash":"53755b9734c357a66c5f4086a15aa6b860a5692794cb3ea92e81f838c55bda28","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:43:44.893806516Z"},{"index":5,"name":"foco 6","scenario_hash":"2462d7bb66a30074a9abe6b8ea4eb32938d4e29a2bf62aa054e9de67f8593c8d","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:43:44.893806516Z"},{"index":6,"name":"foco 7","scenario_hash":"cb9b8904694fd64188fe11ebb2b5dd9656806f75625286f9cedf2f4c24aa14e7","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-26T02:43:44.893806516Z"}]}
# acceptance-mutation-manifest-end

Feature: foco
  Dónde queda el foco al abrir una pantalla, al volver de ella, al guardar con errores, al cerrar el buscador del día con «Escape» y al tildar en Compras.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo; «Esta semana» va del 13 al 19 de diciembre.
  Un ingrediente se anota «nombre (cantidad unidad)». Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas».
  La lista de Compras se anota con cada ítem tal como se ve, en orden, separados con «; »; un ítem tildado lleva «✓ » adelante. Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P tiene abierta X» es haber abierto la app y llegado a X tocando, sin usar el atrás:
  «la pestaña Calendario en el día F» es el detalle del día F; «la receta "R"» es R abierta desde la lista de Recetas, y «la receta "R" desde el día F», R tocada en el detalle del día F;
  «la edición de "R"» es R abierta desde la lista con «Editar» tocado; «el formulario de receta nueva» es el que abre «+» en Recetas;
  «el formulario de «Crear «T»» en el día F» es el que abre «Crear «T»» desde el buscador del almuerzo del día F; «la pregunta de borrar "R"» es R abierta con «Borrar» tocado, desde la lista o, con «desde el día F», desde el detalle de F.
  «P vuelve atrás» es tocar el botón «Volver»; «P usa el atrás» es usar el atrás del navegador, o el gesto o el botón de atrás del teléfono; «P aprieta Escape» es apretar la tecla Escape.
  «P <acción>» en una tabla es hacer lo que dice esa columna, con las mismas palabras que el paso de ese nombre.
  «P tiene el foco en X» dice qué tiene el foco:
  «el título "T"» es el título de la pantalla que se ve (la fecha del día o el nombre de la receta); «el título de la pestaña Recetas», el de la lista de Recetas;
  «el campo C» es ese campo del formulario de receta, y el campo cantidad es el de la última fila de ingrediente; «el día F» es el día F en el mes;
  «la receta "R"» es el nombre tocable de R en la lista de Recetas o en el detalle del día, según la pantalla que se ve; «el botón "B"» es ese botón;
  «el buscador del almuerzo» es el campo «Buscar o crear receta» del almuerzo, y lo mismo con la cena; «el ítem "X"» es el tilde del ítem que se ve como X, tildado o no.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Ensalada
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Cebolla (300 g); Huevos (2)
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo / Cena: Ensalada

  # foco 1: al abrir un día, una receta o un formulario, el foco va al título de esa pantalla: la fecha, el nombre de la receta o el primer campo del formulario
  Scenario Outline: foco 1
    Given Ana tiene abierta <pantalla>
    Then Ana tiene el foco en <foco>

    Examples:
      | pantalla                                                               | foco                               |
      | la pestaña Calendario en el día 17 de diciembre de 2026                | el título "Jueves 17 de diciembre" |
      | la receta "Tarta de zapallo"                                           | el título "Tarta de zapallo"       |
      | la receta "Ensalada" desde el día 17 de diciembre de 2026              | el título "Ensalada"               |
      | la edición de "Tarta de zapallo"                                       | el campo nombre                    |
      | el formulario de receta nueva                                          | el campo nombre                    |
      | el formulario de «Crear «Milanesas»» en el día 17 de diciembre de 2026 | el campo nombre                    |

  # foco 2: al volver, con «Volver», «Cancelar», «Guardar» o el atrás, el foco vuelve a lo que se tocó para abrir la pantalla; si eso ya no está, al título de la pantalla a la que se volvió
  Scenario Outline: foco 2
    Given Ana tiene abierta <pantalla>
    When Ana <vuelve>
    Then Ana tiene el foco en <foco>

    Examples:
      | pantalla                                                               | vuelve          | foco                               |
      | la pestaña Calendario en el día 17 de diciembre de 2026                | vuelve atrás    | el día 17 de diciembre de 2026     |
      | la pestaña Calendario en el día 5 de enero de 2027                     | usa el atrás    | el día 5 de enero de 2027          |
      | la receta "Tarta de zapallo"                                           | vuelve atrás    | la receta "Tarta de zapallo"       |
      | la receta "Ensalada"                                                   | usa el atrás    | la receta "Ensalada"               |
      | la receta "Ensalada" desde el día 17 de diciembre de 2026              | vuelve atrás    | la receta "Ensalada"               |
      | la edición de "Tarta de zapallo"                                       | toca "Cancelar" | el botón "Editar"                  |
      | la edición de "Tarta de zapallo"                                       | toca "Guardar"  | el botón "Editar"                  |
      | el formulario de receta nueva                                          | usa el atrás    | el botón "+"                       |
      | el formulario de «Crear «Milanesas»» en el día 17 de diciembre de 2026 | toca "Cancelar" | el título "Jueves 17 de diciembre" |
      | el formulario de «Crear «Milanesas»» en el día 17 de diciembre de 2026 | toca "Guardar"  | el título "Jueves 17 de diciembre" |

  # foco 3: si otro miembro borra la receta que se ve o se edita, al volver con «Esta receta se borró.» el foco va al título de la pantalla a la que se volvió
  Scenario Outline: foco 3
    Given Ana tiene abierta <pantalla>
    When Beto borra la receta "<receta>"
    Then Ana ve el mensaje "Esta receta se borró."
    And Ana ve <vuelta>
    And Ana tiene el foco en <foco>

    Examples:
      | pantalla                                                  | receta           | vuelta                                      | foco                               |
      | la receta "Tarta de zapallo"                              | Tarta de zapallo | la pestaña Recetas                          | el título de la pestaña Recetas    |
      | la edición de "Tarta de zapallo"                          | Tarta de zapallo | la pestaña Recetas                          | el título de la pestaña Recetas    |
      | la receta "Ensalada" desde el día 17 de diciembre de 2026 | Ensalada         | el detalle del día "Jueves 17 de diciembre" | el título "Jueves 17 de diciembre" |

  # foco 4: al borrar la receta abierta, se vuelve adonde se abrió y el foco va al título de esa pantalla, porque la receta ya no está
  Scenario Outline: foco 4
    Given Ana tiene abierta <pregunta>
    When Ana confirma
    Then Ana ve <vuelta>
    And Ana tiene el foco en <foco>

    Examples:
      | pregunta                                                              | vuelta                                      | foco                               |
      | la pregunta de borrar "Tarta de zapallo"                              | la pestaña Recetas                          | el título de la pestaña Recetas    |
      | la pregunta de borrar "Ensalada" desde el día 17 de diciembre de 2026 | el detalle del día "Jueves 17 de diciembre" | el título "Jueves 17 de diciembre" |

  # foco 5: al tocar «Guardar» con errores, el foco va al campo del primer error, el de más arriba del formulario, y los demás errores siguen junto a sus campos
  Scenario Outline: foco 5
    Given Ana tiene abierta la edición de "Tarta de zapallo"
    When Ana escribe "<nombre>" en el campo nombre
    And Ana escribe "<cantidad>" en el campo cantidad
    And Ana escribe "<porciones>" en el campo porciones
    And Ana escribe "<carbohidratos>" en el campo carbohidratos por porción
    And Ana toca "Guardar"
    Then Ana tiene el foco en <foco>
    And Ana ve un error en el campo <otro>

    Examples:
      | nombre | cantidad | porciones | carbohidratos | foco               | otro                      |
      |        | 2        | 0         | 30            | el campo nombre    | porciones                 |
      | Tarta  | mucho    | 0         | 30            | el campo cantidad  | porciones                 |
      | Tarta  | 2        | 0         | mucho         | el campo porciones | carbohidratos por porción |
      |        | 2        | 4         | mucho         | el campo nombre    | carbohidratos por porción |

  # foco 6: «Escape» cierra el buscador del día y el foco queda en su campo «Buscar o crear receta»
  Scenario Outline: foco 6
    Given Ana tiene abierta la pestaña Calendario en el día 17 de diciembre de 2026
    When Ana busca "<texto>" en <comida>
    And Ana aprieta Escape
    Then Ana ve el buscador cerrado
    And Ana tiene el foco en <foco>

    Examples:
      | texto | comida      | foco                     |
      | ensa  | el almuerzo | el buscador del almuerzo |
      |       | la cena     | el buscador de la cena   |

  # foco 7: al tildar o destildar en Compras, el foco sigue en el mismo ítem aunque pase a la otra parte de la lista
  Scenario Outline: foco 7
    Given Ana tiene abierta la pestaña Compras
    When Ana tilda "<item>"
    Then Ana ve la lista: <tildada>
    And Ana tiene el foco en <foco>
    When Ana destilda "<item>"
    Then Ana ve la lista: Cebolla 300 g; Huevos 2; Zapallo 1 kg
    And Ana tiene el foco en <foco>

    Examples:
      | item          | tildada                                 | foco                    |
      | Cebolla 300 g | Huevos 2; Zapallo 1 kg; ✓ Cebolla 300 g | el ítem "Cebolla 300 g" |
      | Huevos 2      | Cebolla 300 g; Zapallo 1 kg; ✓ Huevos 2 | el ítem "Huevos 2"      |
