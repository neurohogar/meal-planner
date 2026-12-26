import {
  focoAlAbrir,
  focoAlVolver,
  type Lugar,
  type SituacionDelAtras,
} from '../../src/core/lugar'
import { loVisto } from './dispositivo'
import { recibido, vista } from './repositorio'
import type { World } from './world'

/** Lo que la persona ve, dicho como el `Lugar` que `core` entiende. */
export function lugarDe(w: World, persona: string): Lugar {
  const { pantalla } = recibido(w, persona)
  const v = vista(w, persona)
  const diaDeOrigen = v.origen === 'dia' ? v.dia : null
  switch (pantalla) {
    case 'entrada':
    case 'solo-aviso':
      return { pantalla: 'entrada' }
    case 'sin-grupo':
      return { pantalla: v.creandoGrupo ? 'crear-grupo' : 'sin-grupo' }
    case 'grupo':
      return { pantalla: 'grupo', pestanaAnterior: v.pestanaAnterior }
    case 'calendario':
    case 'recetas':
    case 'compras':
      return { pantalla }
    case 'dia':
      if (!v.dia) throw new Error(`${persona} no tiene un día abierto`)
      return { pantalla: 'dia', fecha: v.dia }
    case 'receta':
      if (!v.recetaId) throw new Error(`${persona} no tiene una receta abierta`)
      return { pantalla: 'receta', recetaId: v.recetaId, dia: diaDeOrigen }
    case 'formulario':
      if (v.formulario?.agregarA != null && v.dia) return { pantalla: 'crear-desde-el-buscador', dia: v.dia }
      if (v.recetaId) return { pantalla: 'editar', recetaId: v.recetaId, dia: diaDeOrigen }
      return { pantalla: 'receta-nueva' }
  }
}

/** Lo que `core` necesita saber para decidir el atrás: lo que se ve y si algo está a medio hacer. */
export function situacionDelAtras(w: World, persona: string): SituacionDelAtras {
  const v = vista(w, persona)
  return {
    lugar: lugarDe(w, persona),
    ocupado: v.enviando !== null,
    hayPregunta: v.pregunta !== null,
    buscadorDelDia: v.buscadorDia?.comida ?? null,
    formulario: v.formulario?.formulario ?? null,
  }
}

/** Al abrir la pantalla que se ve ahora, el foco va donde dice `core`. */
export function enfocarAlAbrir(w: World, persona: string): void {
  vista(w, persona).foco = focoAlAbrir(lugarDe(w, persona))
}

/** Al volver de `desde` a la pantalla que se ve ahora, el foco va donde dice `core`. */
export function enfocarAlVolver(w: World, persona: string, desde: Lugar): void {
  const sigue =
    desde.pantalla === 'receta' || desde.pantalla === 'editar'
      ? loVisto(w, persona).recetas.some((r) => r.id === desde.recetaId)
      : true
  vista(w, persona).foco = focoAlVolver(desde, sigue)
}
