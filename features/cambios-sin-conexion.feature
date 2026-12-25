# mutation-stamp: sha256=2075ffeee7c59c52aa1e7e940f1e563f4e560ea259503b9dc558ee67be678b6c
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-25T16:21:39.826334778Z","feature_name":"cambios-sin-conexion","feature_path":"features/cambios-sin-conexion.feature","background_hash":"10e20883fe2da308f0522daa2c8e22840cb8e300064012b9cd41893315671f2f","implementation_hash":"sha256:91cc81cfa8c8a51e1a8128e7fae6beeedaf64a50c6eb5e55eecd178453815cbf","scenarios":[{"index":0,"name":"cambios-sin-conexion 1","scenario_hash":"5b37b2eba3f9fe7337600735917c4d719554a83c872d97d416c73fd431b6b4fd","mutation_count":15,"result":{"Total":15,"Killed":15,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:39.826334778Z"},{"index":1,"name":"cambios-sin-conexion 2","scenario_hash":"f84efc3486a97ee290d1e0f56ff4ad6c85c9803d20812772d4620e9aedd0f5b2","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:39.826334778Z"}]}
# acceptance-mutation-manifest-end

Feature: cambios-sin-conexion
  Qué se puede cambiar sin conexión: lo que se ve apagado, el formulario que ya estaba abierto y los links de invitación.
  Tildar y destildar en Compras sin conexión está en tildes-pendientes; «Cerrar sesión», en borrar-lo-guardado.
  Todas las personas ya entraron con Google, cada una en su propio dispositivo. «Hoy» es la fecha del dispositivo.
  «P se queda sin conexión» es que el dispositivo de P pierde la conexión y la app lo sabe. «P vuelve a tener conexión» es que la recupera.
  «El aviso de arriba» es el aviso fijo debajo del encabezado. No es uno de los avisos de «P no ve ninguna pregunta ni aviso».
  «P ve apagados: A, B» es que en la pantalla que P tiene delante esos botones y campos se ven y no se pueden usar; «P ve prendidos: A, B», que se ven y se pueden usar.
  «P tiene abierta la pestaña Calendario en el día F» es tener abierta la pestaña Calendario con el detalle del día F.
  «P toca "+"» es tocar «+» en la pestaña Recetas, que abre el formulario de receta nueva.
  Un ingrediente se anota «nombre (cantidad unidad)»: «Papa (1 kg)», «Huevos». Varios se separan con «; ».

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Tortilla
    And la receta "Tortilla" tiene los ingredientes: Huevos (3); Papa (1 kg)
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo

  # cambios-sin-conexion 1: sin conexión, los botones y campos que cambian algo se ven apagados; mirar, volver, copiar el link y «Cerrar sesión» siguen; al volver la conexión se prenden
  Scenario Outline: cambios-sin-conexion 1
    Given Ana tiene abierta <pantalla>
    When Ana se queda sin conexión
    Then Ana ve apagados: <apagados>
    And Ana ve prendidos: <prendidos>
    When Ana vuelve a tener conexión
    Then Ana ve prendidos: <apagados>

    Examples:
      | pantalla                                                | apagados                                                                                                                   | prendidos                            |
      | la pestaña Recetas                                      | "+"                                                                                                                        | el buscador                          |
      | la receta "Tortilla"                                    | "Editar", "Borrar"                                                                                                         | volver                               |
      | la pestaña Calendario en el día 17 de diciembre de 2026 | el buscador del almuerzo, el buscador de la cena, la cruz de "Tarta de zapallo", Personas del almuerzo, Personas de la cena | la receta "Tarta de zapallo", volver |
      | la pantalla del grupo                                   | "Nuevo link", "Sacar" junto a Beto, "Salir del grupo"                                                                      | copiar el link, "Cerrar sesión"      |
      | la edición de "Tortilla"                                | "Guardar"                                                                                                                  | los campos, "Cancelar"               |

  # cambios-sin-conexion 2: un formulario abierto antes de perder la conexión sigue abierto: se escribe, se eligen sugerencias y se guarda cuando vuelve la conexión
  Scenario Outline: cambios-sin-conexion 2
    Given Ana tiene abierta la pestaña Recetas
    And Ana toca "+"
    When Ana se queda sin conexión
    And Ana escribe "<nombre>" en el campo nombre
    And Ana escribe "<texto>" en el campo nombre del ingrediente
    Then Ana ve las sugerencias: <sugerida>
    And Ana ve apagados: "Guardar"
    When Ana elige la sugerencia "<sugerida>"
    And Ana vuelve a tener conexión
    And Ana toca "Guardar"
    Then Ana ve la receta "<nombre>"
    And Ana ve los ingredientes: <sugerida>
    And las recetas de "Casa" son: <recetas>

    Examples:
      | nombre       | texto | sugerida | recetas                                  |
      | Omelette     | hue   | Huevos   | Omelette, Tarta de zapallo, Tortilla     |
      | Papas fritas | pa    | Papa     | Papas fritas, Tarta de zapallo, Tortilla |

  # cambios-sin-conexion 3: abrir un link de invitación sin conexión no cambia nada: se ve lo que había, y para usarlo hay que abrirlo de nuevo con conexión
  Scenario: cambios-sin-conexion 3
    Given el grupo "Oficina" con Caro
    And Ana abre la app
    When Ana se queda sin conexión
    And Ana abre el link de "Oficina"
    Then Ana ve la pestaña Calendario en el mes actual
    And Ana ve arriba el aviso "Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras."
    And Ana no ve ninguna pregunta ni aviso
    When Ana vuelve a tener conexión
    Then Ana queda en "Casa"
    And Ana no ve ninguna pregunta ni aviso
    When Ana abre el link de "Oficina"
    Then Ana ve la pregunta "Vas a dejar «Casa» y pasar a «Oficina». ¿Seguro?"
