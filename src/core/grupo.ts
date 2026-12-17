export interface Persona {
  id: string
  nombre: string
  foto: string | null
}

export interface Grupo {
  id: string
  nombre: string
  /** Código del link de invitación vigente. */
  codigo: string
  /** En orden de llegada: la primera persona es la que lleva más tiempo. */
  miembros: readonly Persona[]
}

export type AccionDeMiembro = 'copiar-link' | 'nuevo-link' | 'salir'

const ACCIONES_DE_MIEMBRO: readonly AccionDeMiembro[] = ['copiar-link', 'nuevo-link', 'salir']

function esMiembro(grupo: Grupo, personaId: string): boolean {
  return grupo.miembros.some(({ id }) => id === personaId)
}

/** S13, S28: quien se suma, o vuelve, queda al final del orden de llegada. */
export function sumarMiembro(grupo: Grupo, persona: Persona): Grupo {
  if (esMiembro(grupo, persona.id)) return grupo
  return { ...grupo, miembros: [...grupo.miembros, persona] }
}

/** S29: quien sale o se pasa a otro grupo deja a los demás como estaban, con el mismo link. */
export function quitarMiembro(grupo: Grupo, personaId: string): Grupo {
  return { ...grupo, miembros: grupo.miembros.filter(({ id }) => id !== personaId) }
}

/** S26: sacar a alguien reemplaza además el link de invitación. */
export function sacarMiembro(grupo: Grupo, personaId: string, codigoNuevo: string): Grupo {
  return { ...quitarMiembro(grupo, personaId), codigo: codigoNuevo }
}

/** S10, S23, S28: puede sacar quien lleva más tiempo en el grupo; al principio, quien lo creó. */
export function quienPuedeSacar(grupo: Grupo): Persona | undefined {
  return grupo.miembros[0]
}

/** S24: «Sacar» va junto a cada uno de los demás miembros, solo para quien tiene el permiso. */
export function aQuienesPuedeSacar(grupo: Grupo, personaId: string): Persona[] {
  if (quienPuedeSacar(grupo)?.id !== personaId) return []
  return grupo.miembros.filter(({ id }) => id !== personaId)
}

/** S9, S12: todos los miembros tienen las mismas acciones, y ninguna cambia el nombre del grupo. */
export function accionesEnElGrupo(grupo: Grupo, personaId: string): readonly AccionDeMiembro[] {
  return esMiembro(grupo, personaId) ? ACCIONES_DE_MIEMBRO : []
}

/** S30: es la última persona si es miembro y no queda nadie más. */
export function esLaUltimaPersona(grupo: Grupo, personaId: string): boolean {
  return grupo.miembros.length === 1 && esMiembro(grupo, personaId)
}

/** S13: inicial que se muestra cuando la persona no tiene foto. */
export function inicialDe(nombre: string): string {
  const [primera = '?'] = nombre.trim()
  return primera.toLocaleUpperCase('es')
}
