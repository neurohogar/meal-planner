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

export function isEquivalent(feature: Feature, candidate: { scenario: number; example: number; key: string; mutated: string }): boolean {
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
