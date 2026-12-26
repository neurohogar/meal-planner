import { pasosDeAcciones } from './acciones'
import { pasosDeAtras } from './atras'
import { pasosDeCalendario } from './calendario'
import { pasosDeCompras } from './compras'
import { pasosDeConexion } from './conexion'
import { pasosDeEstado } from './estado'
import { pasosDeRecetas } from './pasos-recetas'
import { pasosDePistas } from './pistas'
import { pasosDeResultados } from './resultados'
import type { StepDefinition } from './world'

export { createWorld, type StepDefinition, type World } from './world'

export const steps: StepDefinition[] = [...pasosDeEstado, ...pasosDeAcciones, ...pasosDeResultados, ...pasosDeRecetas, ...pasosDeCalendario, ...pasosDeCompras, ...pasosDeConexion, ...pasosDePistas, ...pasosDeAtras]
