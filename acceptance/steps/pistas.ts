import assert from 'node:assert/strict'
import { mensajeDelBuscador } from '../../src/core/dia'
import { pistaDelCalendario, pistaDelGrupo, sinRecetasSabido, textosDeLaEntrada } from '../../src/core/pistas'
import { mensajeDeLista } from '../../src/core/receta'
import { recetasConocidas } from './dispositivo'
import { diaDeLaPersona } from './diario'
import { tocarLaPestana } from './calendario'
import { recibido, vista } from './repositorio'
import type { StepDefinition, World } from './world'

/** Lo que la pantalla de entrada muestra arriba de «Entrar con Google»: según haya una invitación pendiente. */
function veArribaDeEntrar(w: World, persona: string, destacado: string, texto: string): void {
  assert.equal(recibido(w, persona).pantalla, 'entrada', `${persona} no ve la pantalla de entrada`)
  assert.deepEqual(textosDeLaEntrada(w.invitaciones.has(persona)), { destacado, texto })
}

/** La pista de la pantalla que la persona tiene delante: lo que muestra porque el grupo no tiene recetas, o null. */
function laPista(w: World, persona: string): string | null {
  const conocidas = recetasConocidas(w, persona)
  const v = vista(w, persona)
  switch (recibido(w, persona).pantalla) {
    case 'grupo':
      return pistaDelGrupo(conocidas)?.destacado ?? null
    case 'calendario':
      return pistaDelCalendario(conocidas)
    case 'recetas':
      return sinRecetasSabido(conocidas) ? mensajeDeLista(conocidas, v.buscador) : null
    case 'dia': {
      if (!v.buscadorDia || !v.dia || !sinRecetasSabido(conocidas)) return null
      return mensajeDelBuscador(conocidas, diaDeLaPersona(w, persona, v.dia)[v.buscadorDia.comida], v.buscadorDia.texto)
    }
    default:
      return null
  }
}

function vePista(w: World, persona: string, esperada: string): void {
  assert.equal(laPista(w, persona), esperada === 'ninguna' ? null : esperada)
}

/** El botón de la pista del grupo abre la pestaña Calendario igual que tocarla en la barra. */
function tocarElegirLaPrimeraComida(w: World, persona: string): void {
  assert.equal(recibido(w, persona).pantalla, 'grupo', `${persona} no ve la pantalla del grupo`)
  assert.ok(pistaDelGrupo(recetasConocidas(w, persona)), `${persona} no ve el botón de la pista`)
  tocarLaPestana(w, persona, 'Calendario')
}

export const pasosDePistas: StepDefinition[] = [
  { pattern: /^(\S+) ve arriba de "Entrar con Google": "([^"]+)" y "([^"]+)"$/, run: veArribaDeEntrar },
  { pattern: /^(\S+) ve la pista: (.+)$/, run: vePista },
  { pattern: /^(\S+) toca "Elegir la primera comida"$/, run: tocarElegirLaPrimeraComida },
]
