/** Which mutated Examples values leave the scenario's outcome unchanged by the spec. By default, none. */
export function isEquivalent(_feature: unknown, _candidate: { scenario: number; example: number; key: string; mutated: string }): boolean {
  return false
}
