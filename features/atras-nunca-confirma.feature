Feature: atras-nunca-confirma
  El atrás con algo a medio hacer: un formulario con cambios, una pregunta abierta, el buscador del día abierto o algo que se está guardando o borrando. El atrás nunca confirma nada.
  Todas las personas ya entraron con Google. «Hoy» es la fecha del dispositivo.
  Lo que tiene un día se anota «Almuerzo: recetas / Cena: recetas». Es una forma de anotarlo, no cómo lo dibuja la pantalla.
  «P usa el atrás» es usar el atrás del navegador, o el gesto o el botón de atrás del teléfono.
  «P tiene abierta X» es haber abierto la app y llegado a X tocando, sin usar el atrás:
  «la edición de "R"» es R abierta desde la lista de Recetas, con «Editar» tocado; «el formulario de receta nueva» es el que abre «+» en Recetas;
  «el formulario de «Crear «T»» en el día F» es el que abre «Crear «T»» desde el buscador del almuerzo del día F, con el nombre T que puso la app;
  «la pregunta de borrar "R"» es R abierta desde la lista con «Borrar» tocado; «la pregunta de salir del grupo» y «la pregunta de sacar a P» son las que salen al tocar «Salir del grupo» y «Sacar» junto a P en la pantalla del grupo.
  «P tiene el foco en el buscador del almuerzo» es que el foco está en el campo «Buscar o crear receta» del almuerzo; lo mismo con la cena.
  «La conexión de P es lenta» es que lo que P manda tarda en llegar, con los botones bloqueados mientras tanto, hasta que «a P le llegan los datos».

  Background:
    Given el grupo "Casa" con Ana, Beto
    And hoy es 17 de diciembre de 2026
    And "Casa" tiene las recetas: Tarta de zapallo, Ensalada
    And la receta "Tarta de zapallo" tiene la nota "Horno fuerte"
    And "Casa" tiene el 17 de diciembre de 2026: Almuerzo: Tarta de zapallo

  # atras-nunca-confirma 1: en el formulario con cambios, el atrás pide «¿Descartar los cambios?»; otro atrás la contesta «Cancelar» y se sigue con lo escrito; solo confirmando se sale sin guardar
  Scenario Outline: atras-nunca-confirma 1
    Given Ana tiene abierta <formulario>
    When Ana escribe "Horno suave" en el campo nota
    And Ana usa el atrás
    Then Ana ve la pregunta "¿Descartar los cambios?"
    When Ana usa el atrás
    Then Ana no ve ninguna pregunta ni aviso
    And Ana ve "Horno suave" en el campo nota
    When Ana usa el atrás
    And Ana confirma
    Then Ana ve <vuelve>
    And las recetas de "Casa" son: Ensalada, Tarta de zapallo
    And la receta "Tarta de zapallo" sigue como estaba

    Examples:
      | formulario                                                             | vuelve                                      |
      | la edición de "Tarta de zapallo"                                       | la receta "Tarta de zapallo"                |
      | el formulario de receta nueva                                          | la pestaña Recetas                          |
      | el formulario de «Crear «Milanesas»» en el día 17 de diciembre de 2026 | el detalle del día "Jueves 17 de diciembre" |

  # atras-nunca-confirma 2: en el formulario sin cambios, el atrás sale sin preguntar, como «Cancelar»; el nombre que puso «Crear «texto»» no cuenta como cambio
  Scenario Outline: atras-nunca-confirma 2
    Given Ana tiene abierta <formulario>
    When Ana usa el atrás
    Then Ana no ve ninguna pregunta ni aviso
    And Ana ve <vuelve>
    And las recetas de "Casa" son: Ensalada, Tarta de zapallo

    Examples:
      | formulario                                                             | vuelve                                      |
      | la edición de "Tarta de zapallo"                                       | la receta "Tarta de zapallo"                |
      | el formulario de receta nueva                                          | la pestaña Recetas                          |
      | el formulario de «Crear «Milanesas»» en el día 17 de diciembre de 2026 | el detalle del día "Jueves 17 de diciembre" |

  # atras-nunca-confirma 3: con una pregunta abierta, el atrás la contesta «Cancelar»: se cierra, se sigue en la misma pantalla y no cambia nada
  Scenario Outline: atras-nunca-confirma 3
    Given Ana tiene abierta <pregunta>
    When Ana usa el atrás
    Then Ana no ve ninguna pregunta ni aviso
    And Ana ve <pantalla>
    And las recetas de "Casa" son: Ensalada, Tarta de zapallo
    And Ana ve estos miembros: Ana, Beto

    Examples:
      | pregunta                                 | pantalla                     |
      | la pregunta de borrar "Tarta de zapallo" | la receta "Tarta de zapallo" |
      | la pregunta de salir del grupo           | la pantalla del grupo "Casa" |
      | la pregunta de sacar a Beto              | la pantalla del grupo "Casa" |

  # atras-nunca-confirma 4: con el buscador del día abierto, el atrás lo cierra igual que «Escape», sin agregar ni crear nada, y se queda en el día; el siguiente atrás va al mes
  Scenario Outline: atras-nunca-confirma 4
    Given Ana tiene abierta la pestaña Calendario en el día 17 de diciembre de 2026
    When Ana busca "<texto>" en <comida>
    And Ana usa el atrás
    Then Ana ve el buscador cerrado
    And Ana ve el detalle del día "Jueves 17 de diciembre"
    And Ana tiene el foco en <foco>
    And en "Casa", el 17 de diciembre de 2026 tiene: Almuerzo: Tarta de zapallo
    And las recetas de "Casa" son: Ensalada, Tarta de zapallo
    When Ana usa el atrás
    Then Ana ve el mes "Diciembre 2026"

    Examples:
      | texto     | comida      | foco                     |
      | ensa      | el almuerzo | el buscador del almuerzo |
      | Milanesas | la cena     | el buscador de la cena   |

  # atras-nunca-confirma 5: mientras se guarda, el atrás no hace nada; al terminar de guardar se vuelve como con «Guardar»
  Scenario Outline: atras-nunca-confirma 5
    Given Ana tiene abierta <formulario>
    And la conexión de Ana es lenta
    When Ana escribe "Horno suave" en el campo nota
    And Ana toca "Guardar"
    And Ana usa el atrás
    Then Ana ve "Horno suave" en el campo nota
    When a Ana le llegan los datos
    Then Ana ve <despues>
    And las recetas de "Casa" son: <recetas>

    Examples:
      | formulario                                                             | despues                                     | recetas                               |
      | la edición de "Tarta de zapallo"                                       | la receta "Tarta de zapallo"                | Ensalada, Tarta de zapallo            |
      | el formulario de «Crear «Milanesas»» en el día 17 de diciembre de 2026 | el detalle del día "Jueves 17 de diciembre" | Ensalada, Milanesas, Tarta de zapallo |

  # atras-nunca-confirma 6: mientras se borra, el atrás no hace nada; al terminar de borrar se vuelve a la lista
  Scenario Outline: atras-nunca-confirma 6
    Given Ana tiene abierta <pregunta>
    And la conexión de Ana es lenta
    When Ana confirma
    And Ana usa el atrás
    Then Ana ve la receta "<receta>"
    When a Ana le llegan los datos
    Then Ana ve la pestaña Recetas
    And las recetas de "Casa" son: <quedan>

    Examples:
      | pregunta                                 | receta           | quedan           |
      | la pregunta de borrar "Tarta de zapallo" | Tarta de zapallo | Ensalada         |
      | la pregunta de borrar "Ensalada"         | Ensalada         | Tarta de zapallo |
