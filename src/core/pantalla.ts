export type Pantalla = 'entrada' | 'sin-grupo' | 'grupo' | 'recetas'

export type Pestana = 'recetas'

/** S2: la barra de navegación muestra solo las pestañas que ya existen. */
export const PESTANAS: readonly Pestana[] = ['recetas']

interface SituacionDeLaPersona {
  conSesion: boolean
  tieneGrupo: boolean
}

/** S7, S11, S2: después de crear un grupo o unirse se ve la pantalla del grupo. */
export function pantallaDe({ conSesion, tieneGrupo }: SituacionDeLaPersona): Pantalla {
  if (!conSesion) return 'entrada'
  return tieneGrupo ? 'grupo' : 'sin-grupo'
}

/** S2: quien tiene grupo, al abrir la app (también por el link del propio grupo), ve la pestaña Recetas. */
export function pantallaAlAbrir(situacion: SituacionDeLaPersona): Pantalla {
  const pantalla = pantallaDe(situacion)
  return pantalla === 'grupo' ? 'recetas' : pantalla
}
