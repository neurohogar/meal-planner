import { cerrarLaApp, crearGrupoCon, noEntro, sinGrupo, vista } from './repositorio'
import type { StepDefinition } from './world'

export const pasosDeEstado: StepDefinition[] = [
  {
    pattern: /^el grupo "([^"]+)" con (.+)$/,
    run: (w, nombre, miembros) => {
      crearGrupoCon(w, nombre, miembros.split(', '))
    },
  },
  { pattern: /^(\S+) no tiene grupo$/, run: (w, p) => sinGrupo(w, p) },
  { pattern: /^(\S+) todavía no entró$/, run: (w, p) => noEntro(w, p) },
  { pattern: /^(\S+) tiene la app abierta$/, run: (w, p) => void (vista(w, p).appAbierta = true) },
  { pattern: /^(\S+) tiene la app cerrada$/, run: (w, p) => cerrarLaApp(w, p) },
]
