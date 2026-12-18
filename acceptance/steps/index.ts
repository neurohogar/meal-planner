import { pasosDeAcciones } from './acciones'
import { pasosDeEstado } from './estado'
import { pasosDeRecetas } from './pasos-recetas'
import { pasosDeResultados } from './resultados'
import type { StepDefinition } from './world'

export { createWorld, type StepDefinition, type World } from './world'

export const steps: StepDefinition[] = [...pasosDeEstado, ...pasosDeAcciones, ...pasosDeResultados, ...pasosDeRecetas]
