import { esLaUltimaPersona, type Grupo, type Persona } from './grupo'
import {
  avisoDeBorradoAlCambiar,
  avisoDeBorradoAlSalir,
  LINK_NO_SIRVE,
  preguntaDeCambio,
  preguntaDeSacar,
  preguntaDeSalir,
} from './textos'

/** Lo que la persona lee antes de confirmar. Se muestra cada texto que no es null. */
export interface Confirmacion {
  pregunta: string | null
  avisoDeBorrado: string | null
}

export interface LinkAbierto {
  /** null si no hay sesión. */
  personaId: string | null
  grupoActual: Grupo | null
  /** null si el link no existe, fue reemplazado o su grupo se borró. */
  grupoDelLink: Pick<Grupo, 'id' | 'nombre'> | null
}

type Preguntar = { tipo: 'preguntar'; confirmacion: Confirmacion }

export type ResultadoDeLink =
  | { tipo: 'guardar-invitacion' }
  | { tipo: 'unirse' }
  | { tipo: 'ya-es-miembro' }
  | { tipo: 'link-no-sirve'; mensaje: string }
  | Preguntar

export type ResultadoDeCambio = ResultadoDeLink | { tipo: 'cambiar'; borraElAnterior: boolean }

export type ResultadoDeSalida = Preguntar | { tipo: 'salir'; borraElGrupo: boolean }

/** S4, S16 a S19, S21, S22: qué pasa al abrir un link, según la persona y el grupo del link. */
export function abrirLink({ personaId, grupoActual, grupoDelLink }: LinkAbierto): ResultadoDeLink {
  if (personaId === null) return { tipo: 'guardar-invitacion' }
  if (!grupoDelLink) return { tipo: 'link-no-sirve', mensaje: LINK_NO_SIRVE }
  if (!grupoActual) return { tipo: 'unirse' }
  if (grupoActual.id === grupoDelLink.id) return { tipo: 'ya-es-miembro' }
  return {
    tipo: 'preguntar',
    confirmacion: {
      pregunta: preguntaDeCambio(grupoActual.nombre, grupoDelLink.nombre),
      avisoDeBorrado: esLaUltimaPersona(grupoActual, personaId)
        ? avisoDeBorradoAlCambiar(grupoActual.nombre, grupoDelLink.nombre)
        : null,
    },
  }
}

/**
 * S20, S31: el cambio se decide con los grupos como están al confirmar, y nunca borra sin haber avisado.
 * `vioAvisoDeBorrado` se refiere al aviso de `grupoActual`.
 */
export function confirmarCambio({ vioAvisoDeBorrado, ...link }: LinkAbierto & { vioAvisoDeBorrado: boolean }): ResultadoDeCambio {
  const resultado = abrirLink(link)
  if (resultado.tipo !== 'preguntar') return resultado
  const esLaUltima = resultado.confirmacion.avisoDeBorrado !== null
  if (esLaUltima && !vioAvisoDeBorrado) return resultado
  return { tipo: 'cambiar', borraElAnterior: esLaUltima }
}

/** S29, S30: la última persona ve el aviso de borrado en lugar de la pregunta común. */
export function preguntarSalida(grupo: Grupo, personaId: string): Confirmacion {
  return esLaUltimaPersona(grupo, personaId)
    ? { pregunta: null, avisoDeBorrado: avisoDeBorradoAlSalir(grupo.nombre) }
    : { pregunta: preguntaDeSalir(grupo.nombre), avisoDeBorrado: null }
}

/** S31: la salida se decide con los miembros que hay al confirmar, y nunca borra sin haber avisado. */
export function confirmarSalida(grupo: Grupo, personaId: string, vioAvisoDeBorrado: boolean): ResultadoDeSalida {
  const esLaUltima = esLaUltimaPersona(grupo, personaId)
  if (esLaUltima && !vioAvisoDeBorrado) return { tipo: 'preguntar', confirmacion: preguntarSalida(grupo, personaId) }
  return { tipo: 'salir', borraElGrupo: esLaUltima }
}

/** S25: confirmación de «Sacar». */
export function preguntarSacar(persona: Persona): Confirmacion {
  return { pregunta: preguntaDeSacar(persona.nombre), avisoDeBorrado: null }
}
