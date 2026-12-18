export type Pantalla = 'entrada' | 'sin-grupo' | 'grupo' | 'calendario' | 'recetas'

export type Pestana = 'calendario' | 'recetas'

/** S1: la barra de navegación muestra solo las pestañas que ya existen, con Calendario a la izquierda de Recetas. */
export const PESTANAS: readonly Pestana[] = ['calendario', 'recetas']

interface SituacionDeLaPersona {
  conSesion: boolean
  tieneGrupo: boolean
}

/** S7, S11, S1: después de crear un grupo o unirse se ve la pantalla del grupo. */
export function pantallaDe({ conSesion, tieneGrupo }: SituacionDeLaPersona): Pantalla {
  if (!conSesion) return 'entrada'
  return tieneGrupo ? 'grupo' : 'sin-grupo'
}

/** S1: quien tiene grupo, al abrir la app (también al volver a entrar o por el link del propio grupo), ve la pestaña Calendario. */
export function pantallaAlAbrir(situacion: SituacionDeLaPersona): Pantalla {
  const pantalla = pantallaDe(situacion)
  return pantalla === 'grupo' ? 'calendario' : pantalla
}
