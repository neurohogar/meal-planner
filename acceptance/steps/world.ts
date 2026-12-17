/** State of a scenario run. Each feature adds what its steps need. */
export interface World {}

export function createWorld(): World {
  return {}
}

/** A step: a pattern anchored with ^ and $, and its handler. */
export interface StepDefinition {
  pattern: RegExp
  run: (world: World, ...args: string[]) => void
}
