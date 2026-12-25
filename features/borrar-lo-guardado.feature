# mutation-stamp: sha256=56a9fdc472e4868ee1e8f73cc325b4cf59ec5546fd861246016d3084b6453b2a
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-25T16:21:08.009699046Z","feature_name":"borrar-lo-guardado","feature_path":"features/borrar-lo-guardado.feature","background_hash":"33ca752a7a3ac5e1c96ba9e906b564b55f874f2b099b5529a369a828d117195e","implementation_hash":"sha256:a660e634cbf9e08717720cdc9c16b783646db3951f00f608bc9206e99f222806","scenarios":[{"index":2,"name":"borrar-lo-guardado 3","scenario_hash":"338297ddc56a2fab34a9e575e26df7d20f8589a4e2ed4607628e8c47db6280dd","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:08.009699046Z"},{"index":5,"name":"borrar-lo-guardado 6","scenario_hash":"5cd6beabe1ff0452449a5eaf68a4cc5513292c0f9ba96a132ee5d808cb79a50b","mutation_count":4,"result":{"Total":4,"Killed":4,"Survived":0,"Errors":0},"tested_at":"2026-12-25T16:21:08.009699046Z"}]}
# acceptance-mutation-manifest-end

Feature: borrar-lo-guardado
  Cuándo se borra lo guardado en el dispositivo y qué pasa con los tildes pendientes: cerrar sesión, una sesión que ya no sirve, ser sacado, pasar a otro grupo y otra cuenta en el mismo dispositivo.
  Todas las personas ya entraron con Google, cada una en su propio dispositivo. «Hoy» es la fecha del dispositivo; «Esta semana» va del 13 al 19 de diciembre.
  «P se queda sin conexión» es que el dispositivo de P pierde la conexión y la app lo sabe. «P vuelve a tener conexión» es que la recupera.
  Lo guardado de P es lo que la app recibió en el dispositivo de P durante el escenario. Un tilde pendiente es uno que se hizo y todavía no se mandó.
  «El aviso de arriba» es el aviso fijo debajo del encabezado. No es uno de los avisos de «P no ve ninguna pregunta ni aviso».
  «La sesión de P deja de servir» es que la sesión de P en su dispositivo ya no es aceptada, sin que P haya tocado «Cerrar sesión».
  «P se pasa a "G" desde otro dispositivo» es que P abre el link de G en otro dispositivo suyo y confirma, mientras su dispositivo de siempre queda como estaba.
  «Q entra con Google en el dispositivo de P» es que, en el dispositivo de P, con la pantalla de entrada, Q toca «Entrar con Google» y elige su cuenta. Desde ahí, lo que hace Q es en ese dispositivo.
  Un ingrediente se anota «nombre (cantidad unidad)»: «Zapallo (1 kg)», «Pan (1)», «Ajo». Varios se separan con «; ».
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas».
  La lista se anota con cada ítem tal como se ve, en el orden en que se ven, separados con «; ». Un ítem tildado lleva «✓ » adelante.
  «P tiene abierta la pestaña Compras» es haber abierto la app con conexión y tocado la pestaña Compras, que muestra «Esta semana».
  «P tilda "X"» es tocar el tilde del ítem sin tildar que se ve como X.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And el grupo "Oficina" con Caro
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo
    And la receta "Tarta de zapallo" tiene los ingredientes: Zapallo (1 kg); Cebolla (300 g); Ajo
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo
    And "Oficina" tiene las recetas: Pan de ajo
    And la receta "Pan de ajo" tiene los ingredientes: Pan (1); Ajo
    And "Oficina" tiene el 17 de diciembre de 2026: Almuerzo: Pan de ajo
    And Ana tiene abierta la pestaña Compras
    And Beto tiene abierta la pestaña Compras

  # borrar-lo-guardado 1: «Cerrar sesión» funciona sin conexión: borra lo guardado y descarta sin aviso los tildes pendientes
  Scenario: borrar-lo-guardado 1
    When Ana se queda sin conexión
    And Ana tilda "Ajo"
    And Ana abre el grupo desde el encabezado
    And Ana toca "Cerrar sesión"
    Then Ana ve la pantalla de entrada
    When Ana abre la app
    Then Ana ve la pantalla de entrada
    And Ana no ve ningún aviso arriba
    When Ana vuelve a tener conexión
    And Ana toca "Entrar con Google" y elige su cuenta
    And Ana toca la pestaña Compras
    Then Ana ve la lista: Ajo; Cebolla 300 g; Zapallo 1 kg
    And Ana no ve ninguna pregunta ni aviso
    And Beto ve la lista: Ajo; Cebolla 300 g; Zapallo 1 kg

  # borrar-lo-guardado 2: sin conexión la sesión sigue abierta; si al volver la conexión ya no sirve, se ve la pantalla de entrada, lo guardado se borra y los tildes pendientes no se mandan
  Scenario: borrar-lo-guardado 2
    When Ana se queda sin conexión
    And Ana tilda "Ajo"
    And la sesión de Ana deja de servir
    And Ana cierra la app y la vuelve a abrir
    Then Ana ve la pestaña Calendario en el mes actual
    And Ana ve arriba el aviso "Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras."
    When Ana vuelve a tener conexión
    Then Ana ve la pantalla de entrada
    When Ana toca "Entrar con Google" y elige su cuenta
    And Ana toca la pestaña Compras
    Then Ana ve la lista: Ajo; Cebolla 300 g; Zapallo 1 kg
    And Beto ve la lista: Ajo; Cebolla 300 g; Zapallo 1 kg

  # borrar-lo-guardado 3: a quien sacan sin conexión sigue viendo lo guardado; al volver la conexión pasa a la pantalla sin grupo con el aviso, sin aviso de falla, y sus tildes pendientes no se mandan, tampoco si vuelve al grupo
  Scenario Outline: borrar-lo-guardado 3
    When Beto se queda sin conexión
    And Beto tilda "<tildado>"
    And Ana saca a Beto
    Then Beto ve la lista: <lista>
    And Beto ve arriba el aviso "Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras."
    When Beto vuelve a tener conexión
    Then Beto ve la pantalla sin grupo
    And Beto ve el mensaje "Ya no estás en el grupo «Casa»."
    And Beto no ve un aviso de que la acción falló
    When Ana toca la pestaña Compras
    Then Ana ve la lista: Ajo; Cebolla 300 g; Zapallo 1 kg
    When Beto abre el link nuevo de "Casa"
    And Beto toca la pestaña Compras
    Then Beto ve la lista: Ajo; Cebolla 300 g; Zapallo 1 kg

    Examples:
      | tildado      | lista                              |
      | Ajo          | Cebolla 300 g; Zapallo 1 kg; ✓ Ajo |
      | Zapallo 1 kg | Ajo; Cebolla 300 g; ✓ Zapallo 1 kg |

  # borrar-lo-guardado 4: si la persona pasó a otro grupo desde otro dispositivo, al enterarse se borra lo guardado y sus tildes pendientes no se mandan a ningún grupo
  Scenario: borrar-lo-guardado 4
    When Ana se queda sin conexión
    And Ana tilda "Ajo"
    And Ana tiene la app cerrada
    And Ana se pasa a "Oficina" desde otro dispositivo
    And Ana vuelve a tener conexión
    And Ana abre la app
    And Ana toca la pestaña Compras
    Then Ana ve la lista: Ajo; Pan 1
    And Ana no ve la lista de compras ni los tildes de "Casa"
    When Caro toca la pestaña Compras
    Then Caro ve la lista: Ajo; Pan 1
    And Beto ve la lista: Ajo; Cebolla 300 g; Zapallo 1 kg

  # borrar-lo-guardado 5: al pasar a otro grupo con un link, lo guardado del grupo anterior se borra: sin conexión no se ve nada de él
  Scenario: borrar-lo-guardado 5
    When Ana abre el link de "Oficina"
    And Ana confirma
    And Ana se queda sin conexión
    And Ana cierra la app y la vuelve a abrir
    Then Ana no ve ninguna receta de "Casa"
    And Ana no ve ningún día de "Casa"
    And Ana no ve la lista de compras ni los tildes de "Casa"
    And Ana no ve el nombre, los miembros ni el link de "Casa"

  # borrar-lo-guardado 6: otra cuenta que entra en el mismo dispositivo nunca ve lo de la anterior, y los tildes pendientes de la anterior no se mandan con ella
  Scenario Outline: borrar-lo-guardado 6
    When Ana se queda sin conexión
    And Ana tilda "Ajo"
    And Ana abre el grupo desde el encabezado
    And Ana toca "Cerrar sesión"
    And Ana vuelve a tener conexión
    And <otra> entra con Google en el dispositivo de Ana
    And <otra> se queda sin conexión
    And <otra> toca la pestaña Compras
    Then <otra> ve la lista: <lista>
    And <otra> ve arriba el aviso "Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras."

    Examples:
      | otra | lista                            |
      | Beto | Ajo; Cebolla 300 g; Zapallo 1 kg |
      | Caro | Ajo; Pan 1                       |
