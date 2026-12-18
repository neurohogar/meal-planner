Feature: compras-del-grupo
  La lista de compras y sus tildes son del grupo: quién los ve y los cambia, qué les pasa cuando alguien sale o el grupo se borra, y cómo llegan los cambios de los demás.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo; «Esta semana» va del 13 al 19 de diciembre.
  Un ingrediente se anota «nombre (cantidad unidad)»: «Zapallo (1 kg)», «Lechuga (1)», «Ajo». Varios se separan con «; ».
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas».
  La lista se anota con cada ítem tal como se ve, en el orden en que se ven, separados con «; ». Un ítem tildado lleva «✓ » adelante: se ve tachado, en la parte de los tildados.
  Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P tiene abierta la pestaña Compras» es haber abierto la app y tocado la pestaña Compras, que muestra «Esta semana».
  «P tilda "X"» es tocar el tilde del ítem sin tildar que se ve como X; «P destilda "X"» es tocar el tilde del ítem tildado que se ve como X.
  «P agrega "R" en el almuerzo del F» es abrir el día F en la pestaña Calendario, buscar R en el buscador del almuerzo y tocar el resultado R.
  «P quita "R" del almuerzo del F» es abrir el día F y tocar la cruz de R en el almuerzo.
  «P toca "Editar" en "R"» es tocar la pestaña Recetas, abrir R desde la lista y tocar «Editar».
  «P borra la receta "R"» es tocar la pestaña Recetas, abrir R desde la lista, tocar «Borrar» y confirmar.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Ensalada, Tortilla
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Cebolla (300 g); Huevos (2); Ajo
    And la receta "Ensalada" tiene los ingredientes: Lechuga (1); Huevos; Ajo
    And la receta "Tortilla" tiene los ingredientes: Huevos (3); Papa (1 kg)
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo / Cena: Ensalada

  # compras-del-grupo 1: todos los miembros ven la misma lista y tildan y destildan por igual; el tilde de otro miembro aparece sin recargar y queda el último que se guardó
  Scenario Outline: compras-del-grupo 1
    Given Ana tiene abierta la pestaña Compras
    And Beto tiene abierta la pestaña Compras
    When <primero> tilda "Cebolla 300 g"
    Then <segundo> ve la lista: Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g
    When <segundo> destilda "Cebolla 300 g"
    Then <primero> ve la lista: Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg
    And <segundo> ve la lista: Ajo; Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg

    Examples:
      | primero | segundo |
      | Ana     | Beto    |
      | Beto    | Ana     |

  # compras-del-grupo 2: quien no es del grupo no ve su lista ni sus tildes
  Scenario Outline: compras-del-grupo 2
    Given el grupo "Oficina" con Caro
    And Dani no tiene grupo
    And Ana tiene abierta la pestaña Compras
    When Ana tilda "Cebolla 300 g"
    And <persona> abre la app
    Then <persona> no ve la lista de compras ni los tildes de "Casa"

    Examples:
      | persona |
      | Caro    |
      | Dani    |

  # compras-del-grupo 3: si una persona deja el grupo, sus tildes quedan para los demás
  Scenario Outline: compras-del-grupo 3
    Given el grupo "Oficina" con Caro
    And Ana tiene abierta la pestaña Compras
    When Ana tilda "Cebolla 300 g"
    And Ana <se_va>
    Then Ana no ve la lista de compras ni los tildes de "Casa"
    When Beto abre la app
    And Beto toca la pestaña Compras
    Then Beto ve la lista: Ajo; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Cebolla 300 g

    Examples:
      | se_va               |
      | sale del grupo      |
      | se pasa a "Oficina" |

  # compras-del-grupo 4: si el grupo se borra, sus tildes se borran con él
  Scenario Outline: compras-del-grupo 4
    Given el grupo "Oficina" con Caro
    And "Oficina" tiene las recetas: Guiso de lentejas
    And la receta "Guiso de lentejas" tiene los ingredientes: Lentejas (500 g)
    And "Oficina" tiene el 17 de diciembre de 2026: Almuerzo: Guiso de lentejas
    And Caro tiene abierta la pestaña Compras
    When Caro tilda "Lentejas 500 g"
    And Caro <se_va>
    Then el grupo "Oficina" ya no existe
    And no queda ningún tilde de "Oficina"

    Examples:
      | se_va            |
      | sale del grupo   |
      | se pasa a "Casa" |

  # compras-del-grupo 5: lo que otro miembro cambia en el calendario o en las recetas aparece en la lista sin recargar
  Scenario Outline: compras-del-grupo 5
    Given la receta "Tortilla" tiene 2 porciones
    And Ana tiene abierta la pestaña Compras
    When Beto agrega "Tortilla" en el almuerzo del 18 de diciembre de 2026
    Then Ana ve la lista: Ajo; Cebolla 300 g; Huevos 5 y más; Lechuga 1; Papa 1 kg; Zapallo 1 kg
    When Beto escribe "<personas>" en Personas del almuerzo
    Then Ana ve la lista: <con_personas>
    When Beto quita "Tarta de zapallo" del almuerzo del 17 de diciembre de 2026
    Then Ana ve la lista: <sin_tarta>
    When Beto toca "Editar" en "Ensalada"
    And Beto cambia el ingrediente "Lechuga" a "Rúcula" con cantidad "1" y unidad "atado"
    And Beto toca "Guardar"
    Then Ana ve la lista: <editada>
    When Beto borra la receta "Tortilla"
    Then Ana ve la lista: Ajo; Huevos; Rúcula 1 atado

    Examples:
      | personas | con_personas                                                               | sin_tarta                                     | editada                                            |
      | 4        | Ajo; Cebolla 300 g; Huevos 8 y más; Lechuga 1; Papa 2 kg; Zapallo 1 kg     | Ajo; Huevos 6 y más; Lechuga 1; Papa 2 kg     | Ajo; Huevos 6 y más; Papa 2 kg; Rúcula 1 atado     |
      | 1        | Ajo; Cebolla 300 g; Huevos 3,5 y más; Lechuga 1; Papa 0,5 kg; Zapallo 1 kg | Ajo; Huevos 1,5 y más; Lechuga 1; Papa 0,5 kg | Ajo; Huevos 1,5 y más; Papa 0,5 kg; Rúcula 1 atado |

  # compras-del-grupo 6: si falla tildar o destildar, se avisa y no cambia nada
  Scenario Outline: compras-del-grupo 6
    Given Ana tiene abierta la pestaña Compras
    When Ana tilda "Ajo"
    And Ana quiere <accion> y la acción falla
    Then Ana ve un aviso de que la acción falló
    And Ana ve la lista: Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo
    When Beto abre la app
    And Beto toca la pestaña Compras
    Then Beto ve la lista: Cebolla 300 g; Huevos 2 y más; Lechuga 1; Zapallo 1 kg; ✓ Ajo

    Examples:
      | accion                 |
      | tildar "Cebolla 300 g" |
      | destildar "Ajo"        |
