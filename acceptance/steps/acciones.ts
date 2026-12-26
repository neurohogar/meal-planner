import {
  abrirLaApp,
  abrirLinkConCodigo,
  cancelar,
  cerrarSesion,
  cerrarYReabrir,
  codigoAnterior,
  codigoDeUnGrupoBorrado,
  codigoInexistente,
  codigoReemplazadoDe,
  codigoVigente,
  conConexionCortada,
  confirmar,
  crearGrupo,
  entrar,
  grupoDe,
  nuevoLink,
  tocarSacar,
  tocarEntrar,
  tocarSalir,
} from './repositorio'
import { fallandoEnElDetalle } from './calendario'
import { hacerComoElPaso } from './atras'
import { dispositivo } from './dispositivo'
import { agregarLaReceta, borrarLaReceta, confirmarDeRecetas, editarLaReceta } from './recetas'
import type { StepDefinition, World } from './world'

const COLUMNA = '<[A-Za-z0-9_]+>'

function entreComillas(valor: string, forma: RegExp): string {
  const m = forma.exec(valor)
  if (!m) throw new Error(`Valor desconocido: "${valor}"`)
  return m[1]
}

function abrirLo(w: World, persona: string, link: string): void {
  if (link === 'la app') return abrirLaApp(w, persona)
  if (/^el link de "/.test(link)) return abrirLinkConCodigo(w, persona, codigoVigente(w, entreComillas(link, /^el link de "([^"]+)"$/)))
  if (link === 'un link que no existe') return abrirLinkConCodigo(w, persona, codigoInexistente())
  if (link === 'el link de un grupo borrado') return abrirLinkConCodigo(w, persona, codigoDeUnGrupoBorrado(w))
  abrirLinkConCodigo(w, persona, codigoReemplazadoDe(w, entreComillas(link, /^un link reemplazado de "([^"]+)"$/)))
}

function salirYConfirmar(w: World, persona: string): void {
  tocarSalir(w, persona)
  confirmar(w, persona)
}

function pasarseA(w: World, persona: string, grupo: string): void {
  abrirLinkConCodigo(w, persona, codigoVigente(w, grupo))
  if (w.vistas.get(persona)?.pendiente) confirmar(w, persona)
}

function seVa(w: World, persona: string, accion: string): void {
  if (accion === 'sale del grupo') return salirYConfirmar(w, persona)
  const m = /^se pasa a "([^"]+)"$/.exec(accion)
  if (m) return pasarseA(w, persona, m[1])
  hacerComoElPaso(w, `${persona} ${accion}`)
}

function fallando(w: World, persona: string, accion: string): void {
  const cortar = (hacer: () => void): void => conConexionCortada(w, persona, hacer)
  if (fallandoEnElDetalle(w, persona, accion, cortar)) return
  let m = /^agregar la receta "(.*)"$/.exec(accion)
  if (m) return cortar(() => agregarLaReceta(w, persona, m![1]))
  m = /^cambiar el nombre de "([^"]+)" a "(.*)"$/.exec(accion)
  if (m) return cortar(() => editarLaReceta(w, persona, m![1], m![2], 'nombre'))
  m = /^borrar la receta "([^"]+)"$/.exec(accion)
  if (m) return cortar(() => borrarLaReceta(w, persona, m![1]))
  if (accion === 'generar un link nuevo') return cortar(() => nuevoLink(w, persona))
  if (accion === 'salir del grupo') {
    tocarSalir(w, persona)
    return cortar(() => confirmar(w, persona))
  }
  const objetivo = entreComillas(accion, /^sacar a (\S+)$/)
  tocarSacar(w, persona, objetivo)
  cortar(() => confirmar(w, persona))
}

function antesDeConfirmar(w: World, problema: string, persona: string): void {
  if (problema === 'la conexión se corta sin que la app lo note') {
    dispositivo(w, persona).envioCortado = true
    return
  }
  let m = /^(\S+) genera un link nuevo$/.exec(problema)
  if (m) return nuevoLink(w, m[1])
  m = /^(\S+) se suma a "([^"]+)"$/.exec(problema)
  if (m) return abrirLinkConCodigo(w, m[1], codigoVigente(w, m[2]))
  m = /^(\S+) sale de "([^"]+)"$/.exec(problema)
  if (m) {
    if (grupoDe(w, m[1])?.nombre !== m[2]) throw new Error(`${m[1]} no está en "${m[2]}"`)
    return salirYConfirmar(w, m[1])
  }
  throw new Error(`Problema desconocido: "${problema}"`)
}

export const pasosDeAcciones: StepDefinition[] = [
  { pattern: /^(\S+) abre la app$/, run: (w, p) => abrirLaApp(w, p) },
  { pattern: /^(\S+) cierra la app y la vuelve a abrir$/, run: (w, p) => cerrarYReabrir(w, p) },
  { pattern: /^(\S+) toca "Entrar con Google" y (.+)$/, run: (w, p, resultado) => entrar(w, p, resultado) },
  { pattern: /^(\S+) toca "Entrar con Google"$/, run: (w, p) => tocarEntrar(w, p) },
  { pattern: /^(\S+) crea un grupo con el nombre "(.*)"$/, run: (w, p, escrito) => crearGrupo(w, p, escrito) },
  { pattern: /^(\S+) abre el link de "([^"]+)"$/, run: (w, p, g) => abrirLinkConCodigo(w, p, codigoVigente(w, g)) },
  { pattern: /^(\S+) abre el link nuevo de "([^"]+)"$/, run: (w, p, g) => abrirLinkConCodigo(w, p, codigoVigente(w, g)) },
  { pattern: /^(\S+) abre el link anterior de "([^"]+)"$/, run: (w, p, g) => abrirLinkConCodigo(w, p, codigoAnterior(w, g)) },
  { pattern: new RegExp(`^(\\S+) abre (${COLUMNA}|un link .+|el link de un grupo borrado)$`), run: abrirLo },
  { pattern: /^(\S+) toca "Nuevo link"$/, run: (w, p) => nuevoLink(w, p) },
  { pattern: /^(\S+) toca "Salir del grupo"$/, run: (w, p) => tocarSalir(w, p) },
  { pattern: /^(\S+) toca "Cerrar sesión"$/, run: (w, p) => cerrarSesion(w, p) },
  { pattern: /^(\S+) toca "Sacar" junto a (\S+)$/, run: (w, p, objetivo) => tocarSacar(w, p, objetivo) },
  { pattern: /^(\S+) confirma$/, run: (w, p) => void (confirmarDeRecetas(w, p) || confirmar(w, p)) },
  { pattern: /^(\S+) cancela$/, run: (w, p) => cancelar(w, p) },
  {
    pattern: /^(\S+) saca a (\S+)$/,
    run: (w, p, objetivo) => {
      tocarSacar(w, p, objetivo)
      confirmar(w, p)
    },
  },
  { pattern: new RegExp(`^(\\S+) (${COLUMNA}|sale del grupo|se pasa a "[^"]+")$`), run: seVa },
  { pattern: /^(\S+) quiere (.+) y la acción falla$/, run: fallando },
  { pattern: /^(.+) antes de que (\S+) confirme$/, run: antesDeConfirmar },
]

