Feature: lo-escrito-al-volver
  Al volver de una receta, la lista de Recetas conserva lo escrito en su buscador; el buscador del día, en cambio, se cierra y se vacía al salir de él.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo.
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas». Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P tiene abierta la pestaña Calendario en el día F» es haber abierto la app y tocado el día F: se ve su detalle.
  «P vuelve atrás» es tocar el botón «Volver»; «P usa el atrás» es usar el atrás del navegador, o el gesto o el botón de atrás del teléfono.
  «P <acción>» en una tabla es hacer lo que dice esa columna, con las mismas palabras que el paso de ese nombre.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Tarta de choclo, Ensalada
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo / Cena: Ensalada

  # lo-escrito-al-volver 1: al volver de una receta con «Volver» o con el atrás, la lista de Recetas sigue con lo escrito en el buscador
  Scenario Outline: lo-escrito-al-volver 1
    Given Ana tiene abierta la pestaña Recetas
    When Ana busca "<texto>"
    And Ana toca la receta "Tarta de choclo"
    And Ana <vuelve>
    Then Ana ve la pestaña Recetas
    And Ana ve las recetas: <lista>

    Examples:
      | texto  | vuelve       | lista                             |
      | tarta  | vuelve atrás | Tarta de choclo, Tarta de zapallo |
      | choclo | usa el atrás | Tarta de choclo                   |

  # lo-escrito-al-volver 2: después de editar y guardar, al volver la lista sigue con lo escrito y muestra lo que encuentra con el nombre nuevo
  Scenario Outline: lo-escrito-al-volver 2
    Given Ana tiene abierta la pestaña Recetas
    When Ana busca "tarta"
    And Ana toca la receta "Tarta de choclo"
    And Ana toca "Editar"
    And Ana escribe "<nombre>" en el campo nombre
    And Ana toca "Guardar"
    And Ana vuelve atrás
    Then Ana ve las recetas: <lista>

    Examples:
      | nombre                  | lista                                     |
      | Tarta de choclo y queso | Tarta de choclo y queso, Tarta de zapallo |
      | Pastel de choclo        | Tarta de zapallo                          |

  # lo-escrito-al-volver 3: al borrar la receta abierta, se vuelve a la lista con lo escrito, sin esa receta
  Scenario Outline: lo-escrito-al-volver 3
    Given Ana tiene abierta la pestaña Recetas
    When Ana busca "tarta"
    And Ana toca la receta "<receta>"
    And Ana toca "Borrar"
    And Ana confirma
    Then Ana ve la pestaña Recetas
    And Ana ve las recetas: <lista>

    Examples:
      | receta           | lista            |
      | Tarta de choclo  | Tarta de zapallo |
      | Tarta de zapallo | Tarta de choclo  |

  # lo-escrito-al-volver 4: si otro miembro borra la receta que se ve, se vuelve a la lista con «Esta receta se borró.» y con lo escrito
  Scenario Outline: lo-escrito-al-volver 4
    Given Ana tiene abierta la pestaña Recetas
    When Ana busca "tarta"
    And Ana toca la receta "<receta>"
    And Beto borra la receta "<receta>"
    Then Ana ve el mensaje "Esta receta se borró."
    And Ana ve las recetas: <lista>

    Examples:
      | receta           | lista            |
      | Tarta de choclo  | Tarta de zapallo |
      | Tarta de zapallo | Tarta de choclo  |

  # lo-escrito-al-volver 5: el buscador del día no conserva lo escrito: al abrir una receta del día y volver, está cerrado
  Scenario Outline: lo-escrito-al-volver 5
    Given Ana tiene abierta la pestaña Calendario en el día 17 de diciembre de 2026
    When Ana busca "<texto>" en el almuerzo
    And Ana toca la receta "Ensalada"
    And Ana <vuelve>
    Then Ana ve el detalle del día "Jueves 17 de diciembre"
    And Ana ve el buscador cerrado

    Examples:
      | texto  | vuelve       |
      | choclo | vuelve atrás |
      | tar    | usa el atrás |
