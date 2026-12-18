Feature: mes
  La pestaña Calendario: qué mes se ve, cómo se navega y qué muestra cada día.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo.
  Lo que muestra un día se anota «Almuerzo: recetas / Cena: recetas», con las recetas en el orden en que se ven, separadas con «, ».
  Una comida sin recetas no se anota, y un día sin ninguna se anota «nada». Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  En la grilla, cada semana se anota de domingo a sábado y «-» es el lugar vacío de un día de otro mes.

  Background:
    Given el grupo "Casa" con Ana, Beto

  # mes 1: al abrir la app se ve la pestaña Calendario en el mes actual, con el título en castellano y hoy marcado
  Scenario Outline: mes 1
    Given hoy es <hoy>
    When Ana abre la app
    Then Ana ve la pestaña Calendario en el mes actual
    And Ana ve el mes "<titulo>"
    And Ana ve marcado como hoy: <dia>

    Examples:
      | hoy                      | titulo          | dia |
      | 17 de diciembre de 2026  | Diciembre 2026  | 17  |
      | 1 de enero de 2027       | Enero 2027      | 1   |
      | 28 de febrero de 2027    | Febrero 2027    | 28  |
      | 31 de marzo de 2027      | Marzo 2027      | 31  |
      | 15 de abril de 2027      | Abril 2027      | 15  |
      | 9 de mayo de 2027        | Mayo 2027       | 9   |
      | 30 de junio de 2027      | Junio 2027      | 30  |
      | 4 de julio de 2027       | Julio 2027      | 4   |
      | 22 de agosto de 2027     | Agosto 2027     | 22  |
      | 11 de septiembre de 2027 | Septiembre 2027 | 11  |
      | 31 de octubre de 2027    | Octubre 2027    | 31  |
      | 2 de noviembre de 2027   | Noviembre 2027  | 2   |
      | 29 de febrero de 2028    | Febrero 2028    | 29  |

  # mes 2: el mes se navega con ◀ y ▶ sin límite, y no hay botón para volver al mes actual
  Scenario Outline: mes 2
    Given hoy es 17 de diciembre de 2026
    When Ana abre la app
    And Ana toca "<ida>" <veces> veces
    Then Ana ve el mes "<titulo>"
    And Ana ve marcado como hoy: ningún día
    And Ana no ve ningún botón para volver al mes actual
    When Ana toca "<vuelta>" <veces> veces
    Then Ana ve el mes "Diciembre 2026"
    And Ana ve marcado como hoy: 17

    Examples:
      | ida | veces | titulo         | vuelta |
      | ▶   | 2     | Febrero 2027   | ◀      |
      | ◀   | 2     | Octubre 2026   | ▶      |
      | ◀   | 12    | Diciembre 2025 | ▶      |
      | ▶   | 13    | Enero 2028     | ◀      |
      | ▶   | 1200  | Diciembre 2126 | ◀      |
      | ◀   | 1200  | Diciembre 1926 | ▶      |

  # mes 3: mientras la app sigue abierta, al volver a la pestaña se ve el mes que se estaba mirando; al volver a abrirla, el mes actual
  Scenario Outline: mes 3
    Given hoy es 17 de diciembre de 2026
    When Ana abre la app
    And Ana toca "<flecha>" <veces> veces
    And Ana toca la pestaña Recetas
    And Ana toca la pestaña Calendario
    Then Ana ve el mes "<mirado>"
    When Ana abre el grupo desde el encabezado
    And Ana toca la pestaña Calendario
    Then Ana ve el mes "<mirado>"
    When Ana cierra la app y la vuelve a abrir
    Then Ana ve el mes "Diciembre 2026"

    Examples:
      | flecha | veces | mirado         |
      | ▶      | 2     | Febrero 2027   |
      | ◀      | 3     | Septiembre 2026 |

  # mes 4: «hoy» es la fecha del dispositivo: si cambia, al volver a abrir la app se ve el mes de la fecha nueva
  Scenario Outline: mes 4
    Given hoy es 31 de diciembre de 2026
    When Ana abre la app
    And hoy es <nueva>
    And Ana cierra la app y la vuelve a abrir
    Then Ana ve el mes "<titulo>"
    And Ana ve marcado como hoy: <dia>

    Examples:
      | nueva                   | titulo         | dia |
      | 1 de enero de 2027      | Enero 2027     | 1   |
      | 30 de noviembre de 2026 | Noviembre 2026 | 30  |

  # mes 5: en pantalla ancha, una grilla de semanas de domingo a sábado, con los lugares de días de otros meses vacíos
  Scenario Outline: mes 5
    Given hoy es <hoy>
    And Ana usa una pantalla ancha
    When Ana abre la app
    Then Ana ve en la grilla <semanas> semanas
    And Ana ve en la grilla la primera semana: <primera>
    And Ana ve en la grilla la última semana: <ultima>

    Examples:
      | hoy                     | semanas | primera                   | ultima                     |
      | 17 de diciembre de 2026 | 5       | -, -, 1, 2, 3, 4, 5       | 27, 28, 29, 30, 31, -, -   |
      | 10 de febrero de 2026   | 4       | 1, 2, 3, 4, 5, 6, 7       | 22, 23, 24, 25, 26, 27, 28 |
      | 5 de agosto de 2026     | 6       | -, -, -, -, -, -, 1       | 30, 31, -, -, -, -, -      |
      | 29 de febrero de 2028   | 5       | -, -, 1, 2, 3, 4, 5       | 27, 28, 29, -, -, -, -     |

  # mes 6: en pantalla angosta, la lista de todos los días del mes con el nombre del día; en el mes actual arranca mostrando hoy
  Scenario Outline: mes 6
    Given hoy es <hoy>
    And Ana usa una pantalla angosta
    When Ana abre la app
    Then Ana ve en la lista <cantidad> días, de "<primero>" a "<ultimo>"
    And Ana ve la lista arrancando en "<arranca>"

    Examples:
      | hoy                     | cantidad | primero   | ultimo     | arranca    |
      | 17 de diciembre de 2026 | 31       | Martes 1  | Jueves 31  | Jueves 17  |
      | 1 de febrero de 2026    | 28       | Domingo 1 | Sábado 28  | Domingo 1  |
      | 30 de agosto de 2026    | 31       | Sábado 1  | Lunes 31   | Domingo 30 |
      | 29 de febrero de 2028   | 29       | Martes 1  | Martes 29  | Martes 29  |
      | 19 de mayo de 2027      | 31       | Sábado 1  | Lunes 31   | Miércoles 19 |
      | 2 de julio de 2027      | 31       | Jueves 1  | Sábado 31  | Viernes 2  |

  # mes 7: la grilla y la lista muestran lo mismo: almuerzo y cena con los nombres completos en el orden en que se agregaron, nada para una comida sin recetas y nunca las personas
  Scenario Outline: mes 7
    Given hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Ensalada, Milanesas, Tarta de calabaza y queso con cebolla de verdeo sobre masa integral con semillas
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo, Ensalada / Cena: Milanesas
    And "Casa" tiene el 18 de diciembre de 2026: Cena: Tarta de calabaza y queso con cebolla de verdeo sobre masa integral con semillas
    And "Casa" tiene Personas del almuerzo del 17 de diciembre de 2026: 4
    And "Casa" tiene Personas de la cena del 19 de diciembre de 2026: 2
    And Ana usa una pantalla <ancho>
    When Ana abre la app
    Then Ana ve en el mes el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo, Ensalada / Cena: Milanesas
    And Ana ve en el mes el 18 de diciembre de 2026: Cena: Tarta de calabaza y queso con cebolla de verdeo sobre masa integral con semillas
    And Ana ve en el mes el 19 de diciembre de 2026: nada
    And Ana no ve Personas en el mes

    Examples:
      | ancho   |
      | ancha   |
      | angosta |
