# mutation-stamp: sha256=7d636e62c522c091484715172260e48539faa6b9018d30ce88a4c7cd94eb7183
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-25T16:24:47.943663936Z","feature_name":"mes","feature_path":"features/mes.feature","background_hash":"1ed22c4783726433ff12fbb9851dd8099a88b72434037760e6430c14e32d69dc","implementation_hash":"sha256:f9f98b9bbb6bbb8fccdf9c5fa9ef5a0eebe0eaf9fa1a261ff33db8520cf0c723","scenarios":[{"index":0,"name":"mes 1","scenario_hash":"c43ebbdf3d9c915151d7d9f1f55ae4db7e69a1431d4ff4a26bc8d73dad4beca8","mutation_count":39,"result":{"Total":39,"Killed":39,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:24:47.943663936Z"},{"index":1,"name":"mes 2","scenario_hash":"ea3dde4fa978a5a083754901a7e51c8d1408bb3cef2813557572297d0be0e590","mutation_count":24,"result":{"Total":24,"Killed":24,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:24:47.943663936Z"},{"index":2,"name":"mes 3","scenario_hash":"ccaa68d50447abc407ff8e7228313984a95a8391e4a4dad9a6798128f38d26a7","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:24:47.943663936Z"},{"index":3,"name":"mes 4","scenario_hash":"b149d626347e8196cd35cb3ac6a7f77bf6a56e6bede49a2edd9ecf3e23d02b80","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:24:47.943663936Z"},{"index":4,"name":"mes 5","scenario_hash":"cd8f20e34e6e6288cc033c603f18264ec32926f17be3d6e5f9d853306fb887ba","mutation_count":16,"result":{"Total":16,"Killed":16,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:24:47.943663936Z"},{"index":5,"name":"mes 6","scenario_hash":"96cc59d13de70b5f7306e9a6ceb357777ed2e3183830d30e0ff7162e456a42ea","mutation_count":30,"result":{"Total":30,"Killed":30,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:24:47.943663936Z"},{"index":6,"name":"mes 7","scenario_hash":"41c3a644a76ea210b720e978f86ab72d78d5ddd019820187a614a4680dc21946","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:24:47.943663936Z"}]}
# acceptance-mutation-manifest-end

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
      | flecha | veces | mirado          |
      | ▶      | 2     | Febrero 2027    |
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
      | hoy                     | semanas | primera             | ultima                     |
      | 17 de diciembre de 2026 | 5       | -, -, 1, 2, 3, 4, 5 | 27, 28, 29, 30, 31, -, -   |
      | 10 de febrero de 2026   | 4       | 1, 2, 3, 4, 5, 6, 7 | 22, 23, 24, 25, 26, 27, 28 |
      | 5 de agosto de 2026     | 6       | -, -, -, -, -, -, 1 | 30, 31, -, -, -, -, -      |
      | 29 de febrero de 2028   | 5       | -, -, 1, 2, 3, 4, 5 | 27, 28, 29, -, -, -, -     |

  # mes 6: en pantalla angosta, la lista de todos los días del mes con el nombre del día; en el mes actual arranca mostrando hoy
  Scenario Outline: mes 6
    Given hoy es <hoy>
    And Ana usa una pantalla angosta
    When Ana abre la app
    Then Ana ve en la lista <cantidad> días, de "<primero>" a "<ultimo>"
    And Ana ve la lista arrancando en "<arranca>"

    Examples:
      | hoy                     | cantidad | primero   | ultimo    | arranca      |
      | 17 de diciembre de 2026 | 31       | Martes 1  | Jueves 31 | Jueves 17    |
      | 1 de febrero de 2026    | 28       | Domingo 1 | Sábado 28 | Domingo 1    |
      | 30 de agosto de 2026    | 31       | Sábado 1  | Lunes 31  | Domingo 30   |
      | 29 de febrero de 2028   | 29       | Martes 1  | Martes 29 | Martes 29    |
      | 19 de mayo de 2027      | 31       | Sábado 1  | Lunes 31  | Miércoles 19 |
      | 2 de julio de 2027      | 31       | Jueves 1  | Sábado 31 | Viernes 2    |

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
