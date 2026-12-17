export type Pantalla = 'entrada' | 'sin-grupo' | 'grupo'

/** S7, S11: la pantalla depende solo de si hay sesión y de si la persona tiene grupo. */
export function pantallaDe({ conSesion, tieneGrupo }: { conSesion: boolean; tieneGrupo: boolean }): Pantalla {
  if (!conSesion) return 'entrada'
  return tieneGrupo ? 'grupo' : 'sin-grupo'
}
