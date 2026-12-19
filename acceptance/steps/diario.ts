import { DIA_VACIO, quitarRecetaDelDia, type Dia } from '../../src/core/dia'
import { fechaISO, tituloDelMes, type Fecha } from '../../src/core/mes'
import { grupoDe } from './repositorio'
import { reconciliarTildes } from './tildes'
import type { World } from './world'

/** El día del grupo; sin nada guardado, un día vacío. */
export function diaDelGrupo(w: World, grupoId: string, fecha: Fecha): Dia {
  return w.calendarios.get(grupoId)?.get(fechaISO(fecha)) ?? DIA_VACIO
}

export function guardarDia(w: World, grupoId: string, fecha: Fecha, dia: Dia): void {
  const calendario = w.calendarios.get(grupoId) ?? new Map<string, Dia>()
  calendario.set(fechaISO(fecha), dia)
  w.calendarios.set(grupoId, calendario)
  reconciliarTildes(w, grupoId)
}

/** Una receta borrada se quita de todos los días del grupo, pasados y futuros. */
export function quitarRecetaDeLosDias(w: World, grupoId: string, recetaId: string): void {
  for (const [fecha, dia] of w.calendarios.get(grupoId) ?? []) w.calendarios.get(grupoId)!.set(fecha, quitarRecetaDelDia(dia, recetaId))
  reconciliarTildes(w, grupoId)
}

/** El día que recibe la persona: el de su grupo, y nada si no tiene sesión o grupo. */
export function diaDeLaPersona(w: World, persona: string, fecha: Fecha): Dia {
  if (!w.sesiones.has(persona)) return DIA_VACIO
  const g = grupoDe(w, persona)
  return g ? diaDelGrupo(w, g.id, fecha) : DIA_VACIO
}

const NOMBRES_DE_MES = Array.from({ length: 12 }, (_, i) => tituloDelMes({ anio: 2000, mes: i + 1 }).split(' ')[0].toLowerCase())

/** «17 de diciembre de 2026». */
export function fechaEscrita(texto: string): Fecha {
  const m = /^(\d+) de (\S+) de (\d+)$/.exec(texto)
  if (!m) throw new Error(`Fecha ilegible: "${texto}"`)
  const mes = NOMBRES_DE_MES.indexOf(m[2])
  if (mes < 0) throw new Error(`Mes desconocido: "${m[2]}"`)
  return { anio: Number(m[3]), mes: mes + 1, dia: Number(m[1]) }
}
