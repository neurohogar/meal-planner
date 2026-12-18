# mutation-stamp: sha256=66900933fbd8c472317843be17b3143dabf1f8e6e2bf8357ae15f07396b25c30
# acceptance-mutation-manifest-begin
# {"version":1,"tested_at":"2026-12-18T20:33:11.449039976Z","feature_name":"crear-desde-el-buscador","feature_path":"features/crear-desde-el-buscador.feature","background_hash":"da352f6fd1868a0879648a6ab5efd2204ae76744d9c9207a82d18d2fc675a4f3","implementation_hash":"sha256:c1c657f1101e15bf8a253667a3fab2f0ab62e68fe405d1576e61c3839c3b9203","scenarios":[{"index":0,"name":"crear-desde-el-buscador 1","scenario_hash":"13f4f4e414f06cc35881cd49443b91468e8d76c9e847cf843be1397f497202d3","mutation_count":15,"result":{"Total":15,"Killed":15,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:11.449039976Z"},{"index":3,"name":"crear-desde-el-buscador 4","scenario_hash":"4e787b3f68a79509a07bcaf174312137ff4e80b1057fbb0cdb71cce1e391073c","mutation_count":12,"result":{"Total":12,"Killed":12,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:11.449039976Z"},{"index":6,"name":"crear-desde-el-buscador 7","scenario_hash":"55955b51a21880b262def77b01b1a18b2056bf0f1df5c5d14f4703d5fe933fd4","mutation_count":3,"result":{"Total":3,"Killed":3,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:11.449039976Z"},{"index":7,"name":"crear-desde-el-buscador 8","scenario_hash":"c2ad011d1d3730209083cacc6c0407f9ca12f371048d3dec823091ed5cd5161b","mutation_count":6,"result":{"Total":6,"Killed":6,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:11.449039976Z"},{"index":8,"name":"crear-desde-el-buscador 9","scenario_hash":"1f4afdc47a1588022fbe1dc9243633c1a1d29642a46d533e7ae6db586386aeb5","mutation_count":2,"result":{"Total":2,"Killed":2,"Survived":0,"Errors":0},"tested_at":"2026-12-18T20:33:11.449039976Z"}]}
# acceptance-mutation-manifest-end

Feature: crear-desde-el-buscador
  Si el buscador de una comida no encuentra la receta, se puede crear ahí mismo y queda agregada a esa comida.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo. En los ejemplos, «·» es un espacio.
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas», con las recetas en el orden en que se ven, separadas con «, ».
  Una comida sin recetas no se anota. Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P abre el día F» es, en la pestaña Calendario, ir con ◀ y ▶ al mes de F y tocar el día F.
  «P busca "T" en el almuerzo» es escribir T en el buscador del almuerzo del detalle que está abierto.

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Ensalada
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo
    And Ana abre el día 17 de diciembre de 2026

  # crear-desde-el-buscador 1: con texto y sin resultados aparece «Crear «texto»», salvo que ya haya una receta con ese nombre
  Scenario Outline: crear-desde-el-buscador 1
    When Ana busca "<texto>" en el almuerzo
    Then Ana ve los resultados: ninguno
    And Ana ve el mensaje "<mensaje>"
    And Ana ve la opción para crear: <crear>

    Examples:
      | texto             | mensaje                                 | crear                  |
      | Milanesas         | No hay recetas con «Milanesas».         | Crear «Milanesas»      |
      | pollo al HORNO    | No hay recetas con «pollo al HORNO».    | Crear «pollo al HORNO» |
      | Tarta             | No hay recetas con «Tarta».             | Crear «Tarta»          |
      | tarta de zapállo  | No hay recetas con «tarta de zapállo».  | ninguna                |
      | TARTA DE ZAPALLO· | No hay recetas con «TARTA DE ZAPALLO·». | ninguna                |

  # crear-desde-el-buscador 2: con resultados no aparece «Crear «texto»»
  Scenario Outline: crear-desde-el-buscador 2
    When Ana busca "<texto>" en el almuerzo
    Then Ana ve los resultados: Ensalada
    And Ana ve la opción para crear: ninguna

    Examples:
      | texto    |
      | ensa     |
      | Ensalada |

  # crear-desde-el-buscador 3: si el grupo no tiene recetas, también se puede crear desde el buscador
  Scenario: crear-desde-el-buscador 3
    Given el grupo "Oficina" con Caro
    When Caro abre el día 17 de diciembre de 2026
    And Caro busca "Milanesas" en el almuerzo
    Then Caro ve el mensaje "Todavía no hay recetas."
    And Caro ve la opción para crear: Crear «Milanesas»

  # crear-desde-el-buscador 4: el formulario de receta nueva abre con el texto tal como se escribió; «Guardar» crea la receta, la agrega al final de esa comida y vuelve al detalle del día
  Scenario Outline: crear-desde-el-buscador 4
    When Ana busca "<texto>" en el almuerzo
    And Ana toca "Crear «<texto>»"
    Then Ana ve "<texto>" en el campo nombre
    When Ana escribe "<nombre>" en el campo nombre
    And Ana toca "Guardar"
    Then Ana ve el detalle del día "Jueves 17 de diciembre"
    And Ana ve en el detalle: Almuerzo: Tarta de zapallo, <guardada>
    And en "Casa", el 17 de diciembre de 2026 tiene: Almuerzo: Tarta de zapallo, <guardada>
    And las recetas de "Casa" son: <recetas>

    Examples:
      | texto          | nombre             | guardada           | recetas                                        |
      | Milanesas      | Milanesas          | Milanesas          | Ensalada, Milanesas, Tarta de zapallo          |
      | pollo al HORNO | pollo al HORNO     | pollo al HORNO     | Ensalada, pollo al HORNO, Tarta de zapallo     |
      | Milanesas      | Milanesas de carne | Milanesas de carne | Ensalada, Milanesas de carne, Tarta de zapallo |
      | ··Ñoquis··     | ··Ñoquis··         | Ñoquis             | Ensalada, Ñoquis, Tarta de zapallo             |

  # crear-desde-el-buscador 5: «Crear «texto»» también sirve en la cena
  Scenario: crear-desde-el-buscador 5
    When Ana busca "Milanesas" en la cena
    And Ana toca "Crear «Milanesas»"
    And Ana toca "Guardar"
    Then Ana ve en el detalle: Almuerzo: Tarta de zapallo / Cena: Milanesas

  # crear-desde-el-buscador 6: «Cancelar» sin cambiar nada más que el nombre que puso la app no pregunta y vuelve al detalle del día sin crear ni agregar nada
  Scenario Outline: crear-desde-el-buscador 6
    When Ana busca "<texto>" en el almuerzo
    And Ana toca "Crear «<texto>»"
    And Ana toca "Cancelar"
    Then Ana no ve ninguna pregunta ni aviso
    And Ana ve el detalle del día "Jueves 17 de diciembre"
    And Ana ve en el detalle: Almuerzo: Tarta de zapallo
    And las recetas de "Casa" son: Ensalada, Tarta de zapallo

    Examples:
      | texto     |
      | Milanesas |
      | Ñoquis    |

  # crear-desde-el-buscador 7: «Cancelar» con algo cambiado pregunta y, si se confirma, vuelve al detalle del día sin crear ni agregar nada
  Scenario Outline: crear-desde-el-buscador 7
    When Ana busca "Milanesas" en el almuerzo
    And Ana toca "Crear «Milanesas»"
    And Ana escribe "<escrito>" en el campo <campo>
    And Ana toca "Cancelar"
    Then Ana ve la pregunta "¿Descartar los cambios?"
    When Ana confirma
    Then Ana ve el detalle del día "Jueves 17 de diciembre"
    And en "Casa", el 17 de diciembre de 2026 tiene: Almuerzo: Tarta de zapallo
    And las recetas de "Casa" son: Ensalada, Tarta de zapallo

    Examples:
      | campo     | escrito            |
      | nombre    | Milanesas de carne |
      | nota      | Con puré           |
      | porciones | 4                  |

  # crear-desde-el-buscador 8: un error al guardar se muestra en el formulario y no se crea ni se agrega nada
  Scenario Outline: crear-desde-el-buscador 8
    When Ana busca "Milanesas" en el almuerzo
    And Ana toca "Crear «Milanesas»"
    And Ana escribe "<escrito>" en el campo <campo>
    And Ana toca "Guardar"
    Then Ana ve un error en el campo <campo>
    And en "Casa", el 17 de diciembre de 2026 tiene: Almuerzo: Tarta de zapallo
    And las recetas de "Casa" son: Ensalada, Tarta de zapallo

    Examples:
      | campo                     | escrito |
      | nombre                    |         |
      | nombre                    | ···     |
      | porciones                 | 60      |
      | carbohidratos por porción | -1      |

  # crear-desde-el-buscador 9: un nombre repetido se avisa en el formulario y no se crea ni se agrega nada
  Scenario Outline: crear-desde-el-buscador 9
    When Ana busca "Milanesas" en el almuerzo
    And Ana toca "Crear «Milanesas»"
    And Ana escribe "<nombre>" en el campo nombre
    And Ana toca "Guardar"
    Then Ana ve el mensaje "<mensaje>"
    And Ana ve "<nombre>" en el campo nombre
    And en "Casa", el 17 de diciembre de 2026 tiene: Almuerzo: Tarta de zapallo
    And las recetas de "Casa" son: Ensalada, Tarta de zapallo

    Examples:
      | nombre           | mensaje                               |
      | ensalada         | Ya hay una receta «Ensalada».         |
      | TARTA DE ZAPÁLLO | Ya hay una receta «Tarta de zapallo». |
