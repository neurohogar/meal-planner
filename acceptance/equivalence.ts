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
  const noEsNumero = /^\p{L}+$/u.test(texto)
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
    case 'formulario-abierto:formulario-abierto 14':
      // S38, S49: quien edita cambió otro campo del formulario.
      return key === 'campo_de_quien_edita' && CAMPOS_DEL_FORMULARIO.includes(mutated)
    default:
      return false
  }
}

export function isEquivalent(feature: Feature, candidate: Candidato): boolean {
  if (esEquivalenteDeRecetas(feature, candidate)) return true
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
