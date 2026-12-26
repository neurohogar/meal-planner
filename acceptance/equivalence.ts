/** Which mutated Examples values leave the scenario's outcome unchanged by the spec. */
interface Feature {
  name: string
  scenarios: { name: string; examples: Record<string, string>[] }[]
}

const MAXIMO = 40

/** S8: los espacios del principio y del final no cuentan; «·» es un espacio en los ejemplos. */
function recortado(escrito: string): string {
  return escrito.replaceAll('·', ' ').trim()
}

/**
 * entrar 4 y salir 2: la columna `miembros` alimenta el Given y el Then, y solo actúa Ana.
 * Renombrar a los otros miembros en los dos lados no cambia nada; Ana sí tiene que seguir siendo Ana.
 */
function renombraSoloAOtros(feature: Feature, candidate: { scenario: number; example: number; mutated: string }): boolean {
  const escenario = feature.scenarios[candidate.scenario]
  const original = escenario?.examples[candidate.example]?.miembros
  if (original === undefined) return false
  const antes = original.split(', ')
  const despues = candidate.mutated.split(', ')
  return (
    antes.length === despues.length &&
    antes.every((nombre, i) => (nombre === 'Ana' ? despues[i] === 'Ana' : despues[i].length > 0 && despues[i] !== 'Ana')) &&
    new Set(despues).size === despues.length
  )
}

type Candidato = { scenario: number; example: number; key: string; mutated: string }

function escenarioDe(feature: Feature, candidate: Candidato): string | undefined {
  return feature.scenarios[candidate.scenario]?.name
}

function ejemploDe(feature: Feature, candidate: Candidato): Record<string, string> {
  return feature.scenarios[candidate.scenario]?.examples[candidate.example] ?? {}
}

/** S8, S12, S17: sin espacios de los bordes, sin mayúsculas y sin acentos; la ñ se conserva. */
function clave(texto: string): string {
  return recortado(texto)
    .toLowerCase()
    .replaceAll('ñ', '\u0000')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('\u0000', 'ñ')
}

/** Un número escrito con coma o punto decimal, con signo opcional. */
const NUMERO = /^-?\d+(?:[.,]\d+)?$/

/**
 * S4, S28 a S35: el texto escrito en ese campo sigue siendo un error del campo. Solo se afirma lo que el spec
 * deja fuera de duda; ante un texto que podría interpretarse como número, no se afirma nada.
 */
function sigueInvalido(campo: string, escritoCrudo: string): boolean {
  const texto = recortado(escritoCrudo)
  // Letras solas, o algo que ni siquiera tiene forma de número (signos o espacios de más, dos separadores).
  const noEsNumero = /^\p{L}+$/u.test(texto) || (texto !== '' && !/^-?\d*[.,]?\d*$/.test(texto))
  switch (campo) {
    case 'nombre':
      return texto.length === 0 || texto.length > 80
    case 'nombre del ingrediente':
      return texto.length === 0 || texto.length > 60
    case 'unidad':
      return texto.length > 20
    case 'cantidad':
      return noEsNumero || (NUMERO.test(texto) && Number(texto.replace(',', '.')) <= 0)
    case 'porciones':
      return (
        noEsNumero ||
        /^-\d+$/.test(texto) ||
        (/^\d+$/.test(texto) && (Number(texto) < 1 || Number(texto) > 50)) ||
        /^\d+[.,]\d*[1-9]\d*$/.test(texto)
      )
    case 'carbohidratos por porción':
      return noEsNumero || /^-0*[1-9]\d*$/.test(texto) || /^\d+[.,]\d*[1-9]\d*$/.test(texto)
    case 'nota':
      return texto.length > 1000
    default:
      return false
  }
}

const BASE_DE_LA_RECETA: Record<string, string> = {
  nombre: 'Tarta de zapallo',
  porciones: '4',
  'carbohidratos por porción': '30',
  nota: 'Horno fuerte',
}

const ENTERO_CANONICO = /^(0|[1-9]\d{0,14})$/

function textoLibre(texto: string, maximo: number, minimo = 1): boolean {
  return texto === recortado(texto) && !/^·|·$/.test(texto) && [...texto].length >= minimo && [...texto].length <= maximo
}

/** Un valor que el campo acepta y que se lee igual al guardarlo (sin ceros de más ni espacios en los bordes). */
function valido(campo: string, texto: string): boolean {
  switch (campo) {
    case 'nombre':
      return textoLibre(texto, 80)
    case 'porciones':
      return ENTERO_CANONICO.test(texto) && Number(texto) >= 1 && Number(texto) <= 50
    case 'carbohidratos por porción':
      return ENTERO_CANONICO.test(texto)
    case 'nota':
      return textoLibre(texto, 1000)
    case 'nombre del ingrediente':
      return textoLibre(texto, 60)
    case 'cantidad':
      return /^([1-9]\d{0,8}|0[.,]\d*[1-9]\d*|[1-9]\d{0,8}[.,]\d+)$/.test(texto)
    case 'unidad':
      return textoLibre(texto, 20, 0)
    default:
      return false
  }
}

type Ejemplo = Record<string, string>

/**
 * formulario-abierto: valores que el spec no ata a un número o un texto en particular. Un valor vale mientras
 * sea válido en su campo y no cambie lo que la regla decide (qué campo está tocado, qué fila se queda).
 */
const VALORES_LIBRES: Record<string, Record<string, (ejemplo: Ejemplo, valor: string) => boolean>> = {
  // S38: lo que escribe cada uno en carbohidratos por porción; solo importa que sean distintos de lo guardado y entre sí.
  'formulario-abierto 1': {
    de_quien_edita: (e, v) => valido('carbohidratos por porción', v) && v !== '30' && v !== e.carbohidratos_del_otro,
    carbohidratos_del_otro: (e, v) => valido('carbohidratos por porción', v) && v !== '30' && v !== e.de_quien_edita,
  },
  // S39: cada campo por separado; si los dos tocaron el mismo, el del otro no se ve.
  'formulario-abierto 2': {
    de_quien_edita: (e, v) =>
      e.campo_de_quien_edita !== e.campo_del_otro && valido(e.campo_de_quien_edita, v) && v !== BASE_DE_LA_RECETA[e.campo_de_quien_edita],
    del_otro: (e, v) => e.campo_de_quien_edita === e.campo_del_otro && valido(e.campo_del_otro, v),
  },
  // S40: lo que escribe el otro no se ve si quien edita dejó el campo distinto de lo guardado.
  'formulario-abierto 3': {
    del_otro: (e, v) => e.deja !== BASE_DE_LA_RECETA.nota && valido('nota', v),
  },
  // S41: quien edita está tocado mientras quede distinto de lo que trajo la actualización.
  'formulario-abierto 4': {
    primero_del_otro: (e, v) => valido('carbohidratos por porción', v) && v !== e.deja,
    segundo_del_otro: (e, v) => valido('carbohidratos por porción', v) && e.deja !== e.primero_del_otro,
  },
  // S43: la fila que tocaron los dos queda como la dejó quien edita.
  'formulario-abierto 6': {
    nombre_del_otro: (_e, v) => valido('nombre del ingrediente', v),
    cantidad_del_otro: (_e, v) => valido('cantidad', v),
    unidad_del_otro: (_e, v) => valido('unidad', v),
  },
  // S45: la fila que quitó quien edita sigue quitada, cambie lo que cambie el otro.
  'formulario-abierto 10': {
    nombre_del_otro: (_e, v) => valido('nombre del ingrediente', v),
    cantidad_del_otro: (_e, v) => valido('cantidad', v),
  },
  'formulario-abierto 11': { nota_del_otro: (_e, v) => valido('nota', v) && v !== BASE_DE_LA_RECETA.nota },
  'formulario-abierto 13': { nota_del_otro: (_e, v) => valido('nota', v) && v !== BASE_DE_LA_RECETA.nota },
  // S49: lo que quien edita escribió se pierde si descarta, con tal de que sea un cambio.
  'formulario-abierto 14': {
    de_quien_edita: (e, v) =>
      valido(e.campo_de_quien_edita, v) && v !== BASE_DE_LA_RECETA[e.campo_de_quien_edita] && !(e.campo_de_quien_edita === 'porciones' && v === '6'),
  },
  // S39, S40: lo que escribe Ana en el nombre y Beto en las porciones son campos distintos; vale cualquier valor válido
  // que cambie lo guardado y no choque con la otra receta del grupo («Tarta de zapallo»).
  'al-volver-la-conexion 5': {
    de_ana: (_e, v) => valido('nombre', v) && clave(v) !== clave('Tarta de zapallo') && v !== 'Tortilla',
    porciones: (_e, v) => valido('porciones', v) && v !== '4',
  },
  // S3, S34: los carbohidratos por porción no tienen límite.
  'receta-nueva 1': { carbohidratos: (_e, v) => valido('carbohidratos por porción', v) },
  'receta-nueva 13': { carbohidratos: (_e, v) => valido('carbohidratos por porción', v) },
  // S21, S22: el nombre que escribe el otro es uno cualquiera, y se ve tal cual.
  'recetas-del-grupo 5': { nombre: (_e, v) => valido('nombre', v) },
  // S50: si falla agregar, el nombre que se quería agregar no cambia lo que pasa.
  'recetas-del-grupo 8': {
    accion: (_e, v) => {
      const nombre = /^agregar la receta "(.+)"$/.exec(v)?.[1]
      return nombre !== undefined && valido('nombre', nombre) && clave(nombre) !== clave('Limonada')
    },
  },
}

/** S12, S17: el buscador y las sugerencias no distinguen mayúsculas ni acentos. */
const BUSCAN_SIN_DISTINGUIR = new Set([
  'lista-de-recetas 4',
  'sugerencias 1',
  'sugerencias 2',
  'sugerencias 3',
  'sugerencias 5',
  // S23, S27: el buscador de una comida encuentra como el de Recetas, y «Crear» solo aparece si no hay una receta con ese nombre.
  'agregar-a-una-comida 1',
  'agregar-a-una-comida 2',
  'crear-desde-el-buscador 2',
  'crear-desde-el-buscador 4',
  'crear-desde-el-buscador 6',
  // S12: sin conexión el buscador de Recetas encuentra igual, sin distinguir mayúsculas ni acentos.
  'lo-guardado 9',
  // S17: las sugerencias de un formulario abierto sin conexión tampoco distinguen mayúsculas ni acentos.
  'cambios-sin-conexion 2',
  // S12: la lista de Recetas sigue con lo escrito en el buscador, que encuentra sin distinguir mayúsculas, y el del día se cierra igual.
  'lo-escrito-al-volver 1',
  'lo-escrito-al-volver 5',
])

/** S31: Personas es un número entero de 1 a 50, como Porciones; lo demás (negativos, decimales, letras) es un error. */
function personasInvalidas(escritoCrudo: string): boolean {
  const texto = recortado(escritoCrudo)
  return texto !== '' && (sigueInvalido('porciones', texto) || /^-\d*[.,]?\d+$/.test(texto))
}

/** Las recetas del grupo en los escenarios del calendario que renombran una receta. */
const RECETAS_DEL_CALENDARIO = ['Tarta de zapallo', 'Ensalada', 'Milanesas']

/** S2, S17, S20: un nombre nuevo cualquiera, válido y que no choca con las otras recetas del grupo (sí con la propia). */
function nombreNuevoLibre(nombre: string, propia: string): boolean {
  return valido('nombre', nombre) && !RECETAS_DEL_CALENDARIO.some((otra) => otra !== propia && clave(otra) === clave(nombre))
}

const CAMPOS_DEL_FORMULARIO = ['nombre', 'porciones', 'carbohidratos por porción', 'nota', 'nombre del ingrediente', 'cantidad', 'unidad']

/** Las celdas de las recetas: lo que sigue dando el mismo resultado según el spec. */
function esEquivalenteDeRecetas(feature: Feature, candidate: Candidato): boolean {
  const escenario = escenarioDe(feature, candidate)
  const ejemplo = ejemploDe(feature, candidate)
  const { key, mutated } = candidate
  switch (`${feature.name}:${escenario}`) {
    case 'receta-nueva:receta-nueva 3':
      // S3: los textos se guardan sin los espacios de los bordes.
      return recortado(mutated) === recortado(ejemplo[key] ?? '\u0000')
    case 'receta-nueva:receta-nueva 5':
      // S31, S32: la nota de hasta 1000 caracteres y la unidad de hasta 20 siguen dentro del largo.
      if (key === 'largo_nota') return /^\d+$/.test(mutated) && Number(mutated) >= 1 && Number(mutated) <= 1000
      return key === 'unidad' && !/^[ ·]|[ ·]$/.test(mutated) && mutated.length >= 1 && mutated.length <= 20
    case 'receta-nueva:receta-nueva 6':
    case 'editar-receta:editar-receta 4':
    case 'crear-desde-el-buscador:crear-desde-el-buscador 8':
      return key === 'escrito' && sigueInvalido(ejemplo.campo ?? '', mutated)
    case 'receta-nueva:receta-nueva 7':
      return key === 'largo_nota' && /^\d+$/.test(mutated) && Number(mutated) > 1000
    case 'receta-nueva:receta-nueva 9': {
      // S6: una fila con cantidad o unidad sigue siendo un error aunque no tenga nombre.
      const otra = key === 'cantidad' ? 'unidad' : 'cantidad'
      return (key === 'cantidad' || key === 'unidad') && (recortado(mutated) !== '' || recortado(ejemplo[otra] ?? '') !== '')
    }
    case 'nombre-unico:nombre-unico 1':
    case 'nombre-unico:nombre-unico 4':
      // S8: sigue chocando con «Tarta de zapallo».
      return key === 'escrito' && clave(mutated) === clave('Tarta de zapallo')
    case 'crear-desde-el-buscador:crear-desde-el-buscador 7':
      // S28: cualquier valor válido es un cambio de lo que puso la app (el nombre, o un campo que estaba vacío).
      return key === 'escrito' && valido(ejemplo.campo ?? '', mutated) && recortado(mutated) !== (ejemplo.campo === 'nombre' ? 'Milanesas' : '')
    case 'crear-desde-el-buscador:crear-desde-el-buscador 9':
      // S8: sigue chocando con la misma receta.
      return key === 'nombre' && clave(mutated) === clave(ejemplo.nombre ?? '\u0000')
    case 'dia:dia 4':
    case 'calendario-del-grupo:calendario-del-grupo 3':
      return key === 'nombre' && nombreNuevoLibre(mutated, 'Tarta de zapallo')
    case 'calendario-del-grupo:calendario-del-grupo 8':
    case 'calendario-del-grupo:calendario-del-grupo 9':
      // Se renombra a una receta que no choca con las otras; en el 9, las personas son cualquier número válido.
      return (key === 'nombre_nuevo' && nombreNuevoLibre(mutated, ejemplo.agregada ?? '')) || (key === 'personas' && valido('porciones', mutated))
    case 'personas:personas 1':
      return (key === 'almuerzo' || key === 'cena') && valido('porciones', mutated)
    case 'personas:personas 2':
      return key === 'antes' && valido('porciones', mutated)
    case 'personas:personas 3':
      // S31: sigue siendo un error del campo y no cambia nada.
      return key === 'escrito' && personasInvalidas(mutated)
    case 'personas:personas 4':
      // S32, S33: cualquier número válido, sin compararlo con las porciones.
      return key === 'personas' && valido('porciones', mutated)
    case 'personas:personas 5':
      // S34: queda el último que se guardó, mientras sean números válidos y distintos.
      return (
        (key === 'primero' || key === 'ultimo') &&
        valido('porciones', mutated) &&
        mutated !== ejemplo[key === 'primero' ? 'ultimo' : 'primero']
      )
    case 'foco:foco 5': {
      // S16: lo que importa de cada campo es si es válido o no: el primer error de arriba y los demás errores siguen igual.
      const campo = { nombre: 'nombre', cantidad: 'cantidad', porciones: 'porciones', carbohidratos: 'carbohidratos por porción' }[key]
      if (campo === undefined) return false
      if (!valido(campo, ejemplo[key] ?? '\u0000')) return sigueInvalido(campo, ejemplo[key] ?? '') && sigueInvalido(campo, mutated)
      if (valido(campo, mutated)) return true
      // Un campo válido puede pasar a inválido si queda después del que recibe el foco y no es el error que se mira.
      const orden = ['nombre', 'cantidad', 'porciones', 'carbohidratos']
      const conFoco = orden.indexOf((ejemplo.foco ?? '').replace('el campo ', ''))
      return conFoco >= 0 && orden.indexOf(key) > conFoco && campo !== ejemplo.otro
    }
    case 'lo-escrito-al-volver:lo-escrito-al-volver 2': {
      // S12: con otras mayúsculas el nombre nuevo encuentra lo mismo con «tarta»; si no está en la lista, no se ve cómo está escrito.
      const original = ejemplo.nombre ?? '\u0000'
      return key === 'nombre' && clave(mutated) === clave(original) && !(ejemplo.lista ?? '').includes(original)
    }
    case 'foco:foco 6':
      // S7, S23: «Escape» cierra el buscador sea lo que sea que se escribió en él.
      return key === 'texto'
    case 'formulario-abierto:formulario-abierto 14':
      // S38, S49: quien edita cambió otro campo del formulario.
      if (key === 'campo_de_quien_edita') return CAMPOS_DEL_FORMULARIO.includes(mutated)
      break
    default:
      break
  }
  if (escenario !== undefined && BUSCAN_SIN_DISTINGUIR.has(escenario) && key === 'texto') {
    return clave(mutated) === clave(ejemplo.texto ?? '\u0000')
  }
  return VALORES_LIBRES[escenario ?? '']?.[key]?.(ejemplo, mutated) ?? false
}


const MIEMBROS_DE_CASA = ['Ana', 'Beto']

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

/** «17 de diciembre de 2026» como días desde 1970, o null si no se lee. */
function diasDeLaFecha(texto: string): number | null {
  const m = /^(\d+) de (\S+) de (\d+)$/.exec(texto)
  if (!m || !MESES.includes(m[2])) return null
  const fecha = new Date(Date.UTC(Number(m[3]), MESES.indexOf(m[2]), Number(m[1])))
  return fecha.getUTCDate() === Number(m[1]) ? Math.floor(fecha.getTime() / 86_400_000) : null
}

/** S9: la semana va de domingo a sábado; el 1/1/1970 fue jueves. */
function semanaDe(dias: number): number {
  return Math.floor((dias + 4) / 7)
}

function mesDe(texto: string): string | null {
  return /^\d+ de (\S+ de \d+)$/.exec(texto)?.[1] ?? null
}

/** El nombre y la unidad de un ingrediente anotado «Nombre (cantidad unidad)», sin cantidad, mayúsculas ni acentos. */
function nombreYUnidad(texto: string): string {
  return clave(texto.replace(/\d+(?:[.,]\d+)?/g, '').replace(/\(\s*\)/g, '').replace(/\s+/g, ' '))
}

const ITEMS_DE_LA_TARTA_Y_LA_ENSALADA = ['ajo', 'cebolla', 'huevos', 'lechuga', 'zapallo']

/** Compras: lo que se ve de un ítem sale de su primera aparición, así que otra aparición con otras mayúsculas da lo mismo. */
function esOtraAparicionDelMismoItem(ejemplo: Record<string, string>, key: string, mutated: string): boolean {
  const primera = nombreYUnidad(ejemplo.de_la_tarta ?? '\u0000')
  return nombreYUnidad(ejemplo[key] ?? '\u0001') === primera && nombreYUnidad(mutated) === primera
}

/** Las celdas de Compras: lo que sigue dando el mismo resultado según el spec. */
function esEquivalenteDeCompras(feature: Feature, candidate: Candidato): boolean {
  const escenario = escenarioDe(feature, candidate)
  const ejemplo = ejemploDe(feature, candidate)
  const { key, mutated } = candidate
  const numero = escenario?.split(' ')[1] ?? ''
  switch (feature.name) {
    case 'tildes':
      // S4, S26: tildan y cambian el calendario o las recetas todos los miembros por igual.
      if (key === 'quien') return ['4', '5', '6', '7', '8', '10'].includes(numero) && MIEMBROS_DE_CASA.includes(mutated)
      if (escenario === 'tildes 7' && key === 'cantidad') {
        // S26: una cantidad que no se puede guardar deja la receta y la lista como estaban; vale si el ejemplo ya las deja así.
        return !NUMERO.test(recortado(mutated)) && (ejemplo.lista ?? '').includes(`✓ ${ejemplo.tildado}`)
      }
      if (escenario === 'tildes 7' && key === 'nombre') {
        // S15: el nombre de un ítem que ya estaba en la lista sale de su primera aparición, no de esta.
        return (
          clave(mutated) === clave(ejemplo.nombre ?? '\u0000') &&
          clave(ejemplo.ingrediente ?? '') !== clave(mutated) &&
          ITEMS_DE_LA_TARTA_Y_LA_ENSALADA.includes(clave(mutated))
        )
      }
      if (escenario === 'tildes 3' && key === 'nuevo_hoy') {
        // S9, S25: mientras «hoy» siga en la misma semana, «Esta semana» es el mismo rango.
        const antes = diasDeLaFecha(ejemplo.nuevo_hoy ?? '')
        const despues = diasDeLaFecha(mutated)
        return antes !== null && despues !== null && semanaDe(antes) === semanaDe(despues)
      }
      return false
    case 'lista-de-compras':
      // S15, S21: el mismo nombre y unidad sin distinguir mayúsculas ni acentos es un solo ítem, con el nombre de la primera aparición.
      return escenario === 'lista-de-compras 3' && key === 'del_guiso' && esOtraAparicionDelMismoItem(ejemplo, key, mutated)
    case 'cantidades':
      if (escenario === 'cantidades 5' && key === 'del_guiso') return esOtraAparicionDelMismoItem(ejemplo, key, mutated)
      if (escenario === 'cantidades 3' && key === 'porciones') {
        // S22: lo que da menos de 0,005 se muestra «0,01»; con más porciones sigue dando menos.
        const cantidad = Number(/\(([\d,]+)/.exec(ejemplo.ingrediente ?? '')?.[1]?.replace(',', '.'))
        const personas = Number(ejemplo.personas)
        const porciones = Number(mutated)
        return /^[1-9]\d*$/.test(mutated) && (cantidad * personas) / porciones < 0.005 && (ejemplo.item ?? '').includes(' 0,01 ')
      }
      return false
    case 'compras-del-grupo':
      // S4: la regla es la misma para todos los miembros; quien no es del grupo (Caro, Dani) tampoco ve nada.
      if (escenario === 'compras-del-grupo 1') return MIEMBROS_DE_CASA.includes(mutated) && (key === 'primero' || key === 'segundo')
      if (escenario === 'compras-del-grupo 2') return key === 'persona' && ['Caro', 'Dani'].includes(mutated)
      // S8: salir del grupo o pasarse a otro deja los tildes y, si era la última persona, borra el grupo.
      if (escenario === 'compras-del-grupo 3' && key === 'se_va') return ['sale del grupo', 'se pasa a "Oficina"'].includes(mutated)
      if (escenario === 'compras-del-grupo 4' && key === 'se_va') return ['sale del grupo', 'se pasa a "Casa"'].includes(mutated)
      return false
    case 'rango':
      if (escenario === 'rango 4' && (key === 'inicio' || key === 'fin')) {
        // S12: con el fin antes del inicio se avisa y no hay lista.
        const inicio = diasDeLaFecha(key === 'inicio' ? mutated : (ejemplo.inicio ?? ''))
        const fin = diasDeLaFecha(key === 'fin' ? mutated : (ejemplo.fin ?? ''))
        return inicio !== null && fin !== null && fin < inicio
      }
      if (escenario === 'rango 5' && key === 'despues') {
        // S9, S10: mientras el rango sea el mismo (la misma semana o el mismo mes que hoy), la lista no cambia.
        const hoy = diasDeLaFecha(ejemplo.hoy ?? '')
        const despues = diasDeLaFecha(mutated)
        if (hoy === null || despues === null) return false
        return ejemplo.rango === 'Este mes' ? mesDe(ejemplo.hoy ?? '') === mesDe(mutated) : semanaDe(hoy) === semanaDe(despues)
      }
      return false
    default:
      return false
  }
}

/** Las pantallas que una persona con grupo puede tener abiertas en `aviso-sin-conexion 1`. */
const PANTALLAS_CON_GRUPO = [
  'la pestaña Calendario',
  'la pestaña Calendario en el día 17 de diciembre de 2026',
  'la pestaña Recetas',
  'la receta "Tortilla"',
  'la edición de "Tortilla"',
  'la pestaña Compras',
  'la pantalla del grupo',
]

/** S13: el aviso de sin conexión es el mismo en todas las pantallas de quien tiene grupo. */
function esEquivalenteDeSinConexion(feature: Feature, candidate: Candidato): boolean {
  return feature.name === 'aviso-sin-conexion' && candidate.key === 'pantalla' && PANTALLAS_CON_GRUPO.includes(candidate.mutated)
}

/** Las personas con grupo en el Background de `pantalla-de-entrada`: Dani no es de ningún grupo. */
const CON_GRUPO_DE_LA_ENTRADA = ['Ana', 'Beto', 'Caro']

/**
 * pantalla-de-entrada 3: `persona` alimenta todos los pasos de la fila y nadie más actúa. Dani no es de ningún grupo:
 * llamarla de otro modo que no sea el de alguien con grupo no cambia nada de lo que se ve ni a dónde queda.
 */
function esEquivalenteDeLaEntrada(feature: Feature, candidate: Candidato): boolean {
  if (feature.name !== 'pantalla-de-entrada' || candidate.key !== 'persona' || escenarioDe(feature, candidate) !== 'pantalla-de-entrada 3') return false
  if (ejemploDe(feature, candidate).persona !== 'Dani') return false
  const nuevo = candidate.mutated.trim()
  return nuevo.length > 0 && !CON_GRUPO_DE_LA_ENTRADA.includes(nuevo)
}

/** Las personas de `atras` que tienen grupo o son conocidas del Background; Dani no es de ningún grupo. */
const CONOCIDAS_DEL_ATRAS = ['Ana', 'Beto', 'Caro', 'Eli']

/**
 * atras 6: `persona` alimenta todos los pasos de la fila y nadie más actúa. Dani no es de ningún grupo: llamarla de otro
 * modo que no sea el de alguien conocido del Background (todos con grupo o ya definidos) no cambia lo que se ve.
 * atras-nunca-confirma 4: el buscador no distingue mayúsculas (S8), y el atrás lo cierra sin importar lo escrito.
 */
function esEquivalenteDelAtras(feature: Feature, candidate: Candidato): boolean {
  const escenario = escenarioDe(feature, candidate)
  if (feature.name === 'atras' && escenario === 'atras 6' && candidate.key === 'persona') {
    if (ejemploDe(feature, candidate).persona !== 'Dani') return false
    const nuevo = candidate.mutated.trim()
    return nuevo.length > 0 && !CONOCIDAS_DEL_ATRAS.includes(nuevo)
  }
  if (feature.name === 'atras-nunca-confirma' && escenario === 'atras-nunca-confirma 4' && candidate.key === 'texto') {
    const original = ejemploDe(feature, candidate).texto ?? ''
    return candidate.mutated !== original && candidate.mutated.toLowerCase() === original.toLowerCase()
  }
  if (feature.name === 'atras-nunca-confirma' && escenario === 'atras-nunca-confirma 2' && candidate.key === 'formulario') {
    // El nombre que puso «Crear «texto»» no cuenta como cambio: escrito con otras mayúsculas el atrás sigue saliendo sin preguntar.
    const crear = /^(.*«Crear «)([^»]*)(»».*)$/
    const antes = crear.exec(ejemploDe(feature, candidate).formulario ?? '')
    const despues = crear.exec(candidate.mutated)
    return (
      antes !== null &&
      despues !== null &&
      antes[1] === despues[1] &&
      antes[3] === despues[3] &&
      antes[2] !== despues[2] &&
      antes[2].toLowerCase() === despues[2].toLowerCase()
    )
  }
  return false
}

export function isEquivalent(feature: Feature, candidate: Candidato): boolean {
  if (esEquivalenteDelAtras(feature, candidate)) return true
  if (esEquivalenteDeLaEntrada(feature, candidate)) return true
  if (esEquivalenteDeSinConexion(feature, candidate)) return true
  if (esEquivalenteDeRecetas(feature, candidate)) return true
  if (esEquivalenteDeCompras(feature, candidate)) return true
  if (candidate.key === 'miembros') {
    const escenario = feature.scenarios[candidate.scenario]?.name
    if ((feature.name === 'entrar' && escenario === 'entrar 4') || (feature.name === 'salir' && escenario === 'salir 2')) {
      return renombraSoloAOtros(feature, candidate)
    }
    return false
  }
  if (feature.name !== 'grupo' || candidate.key !== 'escrito') return false
  const escenario = feature.scenarios[candidate.scenario]?.name
  const nombre = recortado(candidate.mutated)
  if (escenario === 'grupo 1') {
    // S8: el mismo nombre una vez recortado se guarda igual.
    return nombre === feature.scenarios[candidate.scenario].examples[candidate.example]?.guardado
  }
  if (escenario === 'grupo 2') {
    // S8: vacío o de más de 40 caracteres sigue siendo inválido.
    return nombre.length === 0 || nombre.length > MAXIMO
  }
  return false
}
