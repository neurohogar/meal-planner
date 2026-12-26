import * as r from './recetas'
import { tenerAbiertaLaPestanaCompras } from './compras'
import { abrirElGrupo, abrirLaApp, tocarSacar, tocarSalir, vista } from './repositorio'
import { abrirElDia, buscarEnLaComida, tocarCrear, tocarLaPestana } from './calendario'
import type { StepDefinition, World } from './world'

const CAMPO = '(.+)'

function entreComillas(valor: string, forma: RegExp): string {
  const m = forma.exec(valor)
  if (!m) throw new Error(`Valor desconocido: "${valor}"`)
  return m[1]
}

function tenerAbierta(w: World, persona: string, pantalla: string): void {
  abrirLaApp(w, persona)
  if (pantalla === 'la pestaña Calendario') return
  if (pantalla === 'la pantalla del grupo') return abrirElGrupo(w, persona)
  if (pantalla === 'la pantalla sin grupo') return
  if (pantalla === 'la pantalla «Crear un grupo»') return void (vista(w, persona).creandoGrupo = true)
  let m = /^la pantalla del grupo desde la pestaña (Recetas|Compras)$/.exec(pantalla)
  if (m) {
    tocarLaPestana(w, persona, m[1])
    return abrirElGrupo(w, persona)
  }
  if (pantalla === 'el formulario de receta nueva') {
    r.tenerAbiertaLaPestana(w, persona)
    return r.tocarMas(w, persona)
  }
  m = /^el formulario de «Crear «(.+)»» en el día (.+)$/.exec(pantalla)
  if (m) {
    abrirElDia(w, persona, m[2])
    buscarEnLaComida(w, persona, m[1], 'el almuerzo')
    return tocarCrear(w, persona, m[1])
  }
  m = /^la receta "([^"]+)" desde el día (.+)$/.exec(pantalla)
  if (m) {
    abrirElDia(w, persona, m[2])
    return r.tocarReceta(w, persona, m[1])
  }
  m = /^la pregunta de borrar "([^"]+)"(?: desde el día (.+))?$/.exec(pantalla)
  if (m) {
    if (m[2] === undefined) {
      r.tenerAbiertaLaPestana(w, persona)
      return r.tocarBorrar(w, persona, m[1])
    }
    abrirElDia(w, persona, m[2])
    r.tocarReceta(w, persona, m[1])
    return r.tocarBorrarLaAbierta(w, persona)
  }
  if (pantalla === 'la pregunta de salir del grupo') {
    abrirElGrupo(w, persona)
    return tocarSalir(w, persona)
  }
  m = /^la pregunta de sacar a (\S+)$/.exec(pantalla)
  if (m) {
    abrirElGrupo(w, persona)
    return tocarSacar(w, persona, m[1])
  }
  if (pantalla.startsWith('la pestaña Calendario en el día ')) return abrirElDia(w, persona, pantalla.slice('la pestaña Calendario en el día '.length))
  if (pantalla.startsWith('la pestaña Calendario con el buscador del almuerzo del ')) {
    abrirElDia(w, persona, pantalla.slice('la pestaña Calendario con el buscador del almuerzo del '.length))
    return buscarEnLaComida(w, persona, '', 'el almuerzo')
  }
  if (pantalla === 'la pestaña Recetas') return r.tenerAbiertaLaPestana(w, persona)
  if (pantalla === 'la pestaña Compras') return tenerAbiertaLaPestanaCompras(w, persona)
  if (pantalla.startsWith('la receta ')) return r.tocarReceta(w, persona, entreComillas(pantalla, /^la receta "([^"]+)"$/))
  const conCambios = pantalla.endsWith(' con cambios sin guardar')
  const nombre = entreComillas(pantalla, /^la edición de "([^"]+)"(?: con cambios sin guardar)?$/)
  r.tenerAbiertaLaEdicion(w, persona, nombre, conCambios)
}

export const pasosDeRecetas: StepDefinition[] = [
  // Estado inicial
  { pattern: /^"([^"]+)" tiene las recetas: (.+)$/, run: (w, g, lista) => r.grupoTieneRecetas(w, g, lista.split(', ')) },
  { pattern: /^la receta "([^"]+)" tiene los ingredientes: (.+)$/, run: (w, n, lista) => r.recetaTieneIngredientes(w, n, lista) },
  { pattern: /^la receta "([^"]+)" tiene (.+) porciones$/, run: (w, n, v) => r.recetaTiene(w, n, 'porciones', v) },
  {
    pattern: /^la receta "([^"]+)" tiene (.+) g de carbohidratos por porción$/,
    run: (w, n, v) => r.recetaTiene(w, n, 'carbohidratosPorPorcion', v),
  },
  { pattern: /^la receta "([^"]+)" tiene la nota "(.*)"$/, run: (w, n, v) => r.recetaTiene(w, n, 'nota', v) },
  { pattern: /^(\S+) tiene abierta (.+)$/, run: tenerAbierta },
  // Acciones
  { pattern: /^(\S+) abre el grupo desde el encabezado$/, run: (w, p) => abrirElGrupo(w, p) },
  { pattern: /^(\S+) toca la receta "([^"]+)"$/, run: (w, p, n) => r.tocarReceta(w, p, n) },
  { pattern: /^(\S+) busca "(.*)"$/, run: (w, p, t) => r.buscar(w, p, t) },
  { pattern: /^(\S+) toca "\+"$/, run: (w, p) => r.tocarMas(w, p) },
  { pattern: /^(\S+) toca "Guardar"$/, run: (w, p) => r.tocarGuardar(w, p) },
  { pattern: /^(\S+) toca "Cancelar"$/, run: (w, p) => r.tocarCancelar(w, p) },
  { pattern: /^(\S+) toca "Editar" en "([^"]+)"$/, run: (w, p, n) => r.tocarEditar(w, p, n) },
  { pattern: /^(\S+) toca "Borrar" en "([^"]+)"$/, run: (w, p, n) => r.tocarBorrar(w, p, n) },
  { pattern: new RegExp(`^(\\S+) escribe "(.*)" en el campo ${CAMPO}$`), run: (w, p, t, c) => r.escribirEnElCampo(w, p, t, c) },
  { pattern: /^(\S+) escribe una nota de (.+) caracteres$/, run: (w, p, n) => r.escribirUnaNota(w, p, n) },
  {
    pattern: /^(\S+) carga el ingrediente "(.*)" con cantidad "(.*)" y unidad "(.*)"$/,
    run: (w, p, n, c, u) => r.cargarIngrediente(w, p, n, c, u),
  },
  { pattern: /^(\S+) deja una fila de ingrediente vacía$/, run: (w, p) => r.dejarFilaVacia(w, p) },
  { pattern: /^(\S+) quita el ingrediente "([^"]+)"$/, run: (w, p, n) => r.quitarIngrediente(w, p, n) },
  {
    pattern: /^(\S+) cambia el ingrediente "([^"]+)" a "(.*)" con cantidad "(.*)" y unidad "(.*)"$/,
    run: (w, p, n, nuevo, c, u) => r.cambiarIngrediente(w, p, n, nuevo, c, u),
  },
  { pattern: /^(\S+) elige la sugerencia "([^"]+)"$/, run: (w, p, s) => r.elegirSugerencia(w, p, s) },
  { pattern: /^(\S+) agrega la receta "(.*)"$/, run: (w, p, n) => r.agregarLaReceta(w, p, n) },
  {
    pattern: new RegExp(`^(\\S+) edita "([^"]+)" y escribe "(.*)" en el campo ${CAMPO}$`),
    run: (w, p, n, t, c) => r.editarLaReceta(w, p, n, t, c),
  },
  { pattern: /^(\S+) borra la receta "([^"]+)"$/, run: (w, p, n) => r.borrarLaReceta(w, p, n) },
  // Resultados
  { pattern: /^(\S+) ve la pestaña Recetas$/, run: (w, p) => r.veLaPestana(w, p) },
  { pattern: /^(\S+) ve la receta "(.+)"$/, run: (w, p, n) => r.veLaReceta(w, p, n) },
  { pattern: /^(\S+) ve los ingredientes: (.+)$/, run: (w, p, l) => r.veLosIngredientes(w, p, l) },
  {
    pattern: /^(\S+) ve el ingrediente "(.*)" con cantidad "(.*)" y unidad "(.*)"$/,
    run: (w, p, n, c, u) => r.veElIngrediente(w, p, n, c, u),
  },
  {
    // El texto puede traer un valor de `Examples` en el medio: el runtime solo reemplaza capturas enteras.
    pattern: /^(\S+) ve las porciones: ([^<]*)(<[A-Za-z0-9_]+>)?([^<]*)$/,
    run: (w, p, antes, valor, despues) => r.veLasPorciones(w, p, `${antes}${valor ?? ''}${despues}`),
  },
  { pattern: /^(\S+) ve los carbohidratos por porción: (.+)$/, run: (w, p, t) => r.veLosCarbohidratos(w, p, t) },
  { pattern: /^(\S+) ve la nota: (.+)$/, run: (w, p, t) => r.veLaNota(w, p, t) },
  { pattern: /^(\S+) ve una nota de (.+) caracteres$/, run: (w, p, n) => r.veUnaNotaDe(w, p, n) },
  { pattern: /^(\S+) ve los botones "Editar" y "Borrar"$/, run: (w, p) => r.veLosBotonesDeLaReceta(w, p) },
  { pattern: /^(\S+) ve el botón "\+"$/, run: (w, p) => r.veElBotonMas(w, p) },
  { pattern: /^(\S+) ve las recetas: (.+)$/, run: (w, p, l) => r.veLasRecetas(w, p, l) },
  { pattern: /^las recetas de "([^"]+)" son: (.+)$/, run: (w, g, l) => r.lasRecetasDelGrupoSon(w, g, l) },
  { pattern: /^la receta "([^"]+)" sigue como estaba$/, run: (w, n) => r.laRecetaSigueComoEstaba(w, n) },
  { pattern: /^(\S+) no ve ninguna receta de "([^"]+)"$/, run: (w, p, g) => r.noVeRecetasDe(w, p, g) },
  { pattern: new RegExp(`^(\\S+) ve un error en el campo ${CAMPO}$`), run: (w, p, c) => r.veUnErrorEnElCampo(w, p, c) },
  { pattern: new RegExp(`^(\\S+) ve "(.*)" en el campo ${CAMPO}$`), run: (w, p, t, c) => r.veEnElCampo(w, p, t, c) },
  {
    pattern: /^(\S+) ve en el formulario los ingredientes: (.+)$/,
    run: (w, p, l) => r.veEnElFormularioLosIngredientes(w, p, l),
  },
  { pattern: /^(\S+) ve arriba del formulario: (.+)$/, run: (w, p, t) => r.veArribaDelFormulario(w, p, t) },
  { pattern: /^(\S+) ve las sugerencias: (.+)$/, run: (w, p, l) => r.veLasSugerencias(w, p, l) },
  { pattern: /^(\S+) ve una sola sugerencia, que es una de: (.+)$/, run: (w, p, l) => r.veUnaSolaSugerencia(w, p, l) },
  { pattern: /^(\S+) no puede cambiar el orden de los ingredientes$/, run: (w, p) => r.noPuedeReordenar(w, p) },
]
