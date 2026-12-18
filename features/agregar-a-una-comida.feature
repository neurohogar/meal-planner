Feature: agregar-a-una-comida
  En el detalle de un día, el buscador de cada comida agrega recetas del grupo a esa comida.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo.
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas», con las recetas en el orden en que se ven, separadas con «, ».
  Una comida sin recetas no se anota, y un día sin ninguna se anota «nada». Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  Un ingrediente se anota «nombre (cantidad unidad)», y varios se separan con «; ».
  «P abre el día F» es, en la pestaña Calendario, ir con ◀ y ▶ al mes de F y tocar el día F.
  «P busca "T" en el almuerzo» es escribir T en el buscador del almuerzo del detalle que está abierto.
  «P borra la receta "R"» es abrir R, tocar «Borrar» y confirmar.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Ensalada de frutas, Limonada, Pollo al limón

  # agregar-a-una-comida 1: tocar un resultado agrega la receta al final de esa comida y cierra el buscador, en días pasados y futuros igual
  Scenario Outline: agregar-a-una-comida 1
    Given "Casa" tiene el <fecha>: Almuerzo: Tarta de zapallo
    When Ana abre el día <fecha>
    And Ana busca "<texto>" en el almuerzo
    And Ana toca el resultado "<receta>"
    Then Ana ve el buscador cerrado
    And Ana ve en el detalle: Almuerzo: Tarta de zapallo, <receta>
    When Ana busca "" en la cena
    And Ana toca el resultado "Limonada"
    Then Ana ve en el detalle: Almuerzo: Tarta de zapallo, <receta> / Cena: Limonada
    And en "Casa", el <fecha> tiene: Almuerzo: Tarta de zapallo, <receta> / Cena: Limonada

    Examples:
      | fecha                   | texto  | receta             |
      | 17 de diciembre de 2026 | frutas | Ensalada de frutas |
      | 3 de noviembre de 2026  |        | Limonada           |
      | 5 de enero de 2027      | LIMÓN  | Pollo al limón     |

  # agregar-a-una-comida 2: el buscador de una comida encuentra como el de Recetas: en el nombre, los ingredientes o la nota, en cualquier parte, sin distinguir mayúsculas ni acentos, en orden alfabético; vacío muestra todas
  Scenario Outline: agregar-a-una-comida 2
    Given la receta "Limonada" tiene los ingredientes: Limón (4); Azúcar (1 taza)
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Queso (200 gramos)
    And la receta "Tarta de zapallo" tiene la nota "Con masa casera"
    And la receta "Ensalada de frutas" tiene los ingredientes: Banana (2); Naranja (3)
    When Ana abre el día 17 de diciembre de 2026
    And Ana busca "<texto>" en la cena
    Then Ana ve los resultados: <resultados>

    Examples:
      | texto  | resultados                                                     |
      | limon  | Limonada, Pollo al limón                                       |
      | LIMÓN  | Limonada, Pollo al limón                                       |
      | zapa   | Tarta de zapallo                                               |
      | queso  | Tarta de zapallo                                               |
      | casera | Tarta de zapallo                                               |
      | ada    | Ensalada de frutas, Limonada                                   |
      | nana   | Ensalada de frutas                                             |
      |        | Ensalada de frutas, Limonada, Pollo al limón, Tarta de zapallo |

  # agregar-a-una-comida 3: el buscador no muestra las recetas que ya están en esa comida; sí las que están en la otra comida o en otros días
  Scenario Outline: agregar-a-una-comida 3
    Given "Casa" tiene el 17 de diciembre de 2026: Almuerzo: <en_el_almuerzo>
    And "Casa" tiene el 18 de diciembre de 2026: Almuerzo: Tarta de zapallo, Ensalada de frutas, Limonada, Pollo al limón
    When Ana abre el día 17 de diciembre de 2026
    And Ana busca "" en el almuerzo
    Then Ana ve los resultados: <resultados>
    When Ana busca "" en la cena
    Then Ana ve los resultados: Ensalada de frutas, Limonada, Pollo al limón, Tarta de zapallo

    Examples:
      | en_el_almuerzo           | resultados                                   |
      | Tarta de zapallo         | Ensalada de frutas, Limonada, Pollo al limón |
      | Limonada, Pollo al limón | Ensalada de frutas, Tarta de zapallo         |

  # agregar-a-una-comida 4: si la búsqueda no encuentra nada, el buscador lo dice con el texto escrito
  Scenario Outline: agregar-a-una-comida 4
    Given la receta "Limonada" tiene los ingredientes: Limón (4); Azúcar (1 taza)
    When Ana abre el día 17 de diciembre de 2026
    And Ana busca "<texto>" en el almuerzo
    Then Ana ve los resultados: ninguno
    And Ana ve el mensaje "<mensaje>"

    Examples:
      | texto   | mensaje                       |
      | pescado | No hay recetas con «pescado». |
      | taza    | No hay recetas con «taza».    |

  # agregar-a-una-comida 5: si el grupo no tiene recetas, el buscador lo dice
  Scenario: agregar-a-una-comida 5
    Given el grupo "Oficina" con Caro
    When Caro abre el día 17 de diciembre de 2026
    And Caro busca "" en el almuerzo
    Then Caro ve los resultados: ninguno
    And Caro ve el mensaje "Todavía no hay recetas."

  # agregar-a-una-comida 6: si la receta elegida ya se borró, no se agrega y se avisa como cualquier falla
  Scenario Outline: agregar-a-una-comida 6
    When Ana abre el día 17 de diciembre de 2026
    And Ana busca "" en el almuerzo
    And Ana toca el resultado "<receta>" cuando Beto ya la borró
    Then Ana ve un aviso de que la acción falló
    And en "Casa", el 17 de diciembre de 2026 tiene: nada

    Examples:
      | receta           |
      | Limonada         |
      | Tarta de zapallo |

  # agregar-a-una-comida 7: si dos miembros agregan a la vez la misma receta a la misma comida, queda una sola vez y nadie ve un aviso
  Scenario Outline: agregar-a-una-comida 7
    Given "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Ensalada de frutas
    When Ana y Beto agregan a la vez "<receta>" en el almuerzo del 17 de diciembre de 2026
    Then en "Casa", el 17 de diciembre de 2026 tiene: Almuerzo: Ensalada de frutas, <receta>
    And Ana no ve ninguna pregunta ni aviso
    And Beto no ve ninguna pregunta ni aviso

    Examples:
      | receta           |
      | Tarta de zapallo |
      | Limonada         |
