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

export function isEquivalent(feature: Feature, candidate: { scenario: number; example: number; key: string; mutated: string }): boolean {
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
