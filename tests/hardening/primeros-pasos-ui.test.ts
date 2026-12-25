import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'svelte/server'
import type { Receta } from '../../src/core/receta'
import {
  AGREGAR_RECETA,
  BUSCAR_O_CREAR_RECETA,
  BUSCADOR_SIN_RECETAS,
  ELEGIR_LA_PRIMERA_COMIDA,
  ENTRADA_DESTACADO,
  ENTRADA_FALLIDA,
  ENTRADA_TEXTO,
  GRUPO_LISTO,
  GRUPO_LISTO_TEXTO,
  INVITACION_DESTACADO,
  INVITACION_TEXTO,
  PISTA_DEL_CALENDARIO,
  RECETAS_SIN_NINGUNA,
  TODAVIA_NO_HAY_RECETAS,
} from '../../src/core/textos'

// El modo de desarrollo de Svelte pide, al armar HTML sin navegador, un contexto que no existe: se ignora el rastro de elementos.
vi.mock('svelte/internal/server', async (original) => ({
  ...(await original<Record<string, unknown>>()),
  push_element: () => {},
  pop_element: () => {},
}))

vi.mock('../../src/adapters/navegador', () => ({
  alCambiarElAncho: () => () => {},
  enPantallaAncha: () => false,
  alVolverALaApp: () => () => {},
  copiarAlPortapapeles: vi.fn(),
}))

const invitacion = vi.hoisted(() => ({ pendiente: null as string | null }))
vi.mock('../../src/adapters/invitacion', () => ({
  invitacionPendiente: () => invitacion.pendiente,
  linkDeInvitacion: (codigo: string) => `https://app.test/?unirse=${codigo}`,
}))

const tarta: Receta = { id: 'r1', nombre: 'Tarta', porciones: null, carbohidratosPorPorcion: null, nota: null, ingredientes: [] }
const casa = { id: 'g1', nombre: 'Casa', codigo: 'c1', miembros: [{ id: 'ana', nombre: 'Ana', foto: null }] }

let conexion: typeof import('../../src/ui/conexion.svelte')
let recetas: typeof import('../../src/ui/recetas.svelte')
let estadoApp: typeof import('../../src/ui/estado.svelte')
beforeEach(async () => {
  vi.resetModules()
  invitacion.pendiente = null
  vi.stubGlobal('location', { origin: 'https://app.test' })
  conexion = await import('../../src/ui/conexion.svelte')
  recetas = await import('../../src/ui/recetas.svelte')
  estadoApp = await import('../../src/ui/estado.svelte')
})

/** El texto de cada elemento <tag> del HTML, sin comentarios de Svelte. */
function textos(html: string, etiqueta: string): string[] {
  return [...html.replaceAll(/<!--.*?-->/g, '').matchAll(new RegExp(`<${etiqueta}\\b[^>]*>([^<]*)</${etiqueta}>`, 'g'))].map((m) => m[1]!.trim())
}
/** La etiqueta de apertura (con sus atributos) del primer elemento que contiene `texto`. */
function etiquetaDe(html: string, etiqueta: string, texto: string): string {
  const m = [...html.replaceAll(/<!--.*?-->/g, '').matchAll(new RegExp(`<(${etiqueta}\\b[^>]*)>([^<]*)</${etiqueta}>`, 'g'))].find((x) => x[2]!.trim() === texto)
  if (!m) throw new Error(`no hay <${etiqueta}> «${texto}»`)
  return m[1]!
}

describe('Entrada: textos según la invitación pendiente (S1, S2, S3)', () => {
  it('sin invitación: el título destacado y el texto de siempre, arriba del botón', async () => {
    const { default: Entrada } = await import('../../src/ui/Entrada.svelte')
    const html = render(Entrada).body
    expect(textos(html, 'h2')).toEqual([ENTRADA_DESTACADO])
    expect(html).toContain(ENTRADA_TEXTO)
    expect(html).not.toContain(INVITACION_DESTACADO)
    expect(html).not.toContain(INVITACION_TEXTO)
    const limpio = html.replaceAll(/<!--.*?-->/g, '')
    expect(limpio.indexOf(ENTRADA_DESTACADO)).toBeLessThan(limpio.indexOf(ENTRADA_TEXTO))
    expect(limpio.indexOf(ENTRADA_TEXTO)).toBeLessThan(limpio.indexOf('Entrar con Google'))
  })

  it('con invitación pendiente: los textos de la invitación en lugar de los otros, sin nombrar nada del grupo', async () => {
    invitacion.pendiente = 'codigo-secreto'
    const { default: Entrada } = await import('../../src/ui/Entrada.svelte')
    const html = render(Entrada).body
    expect(textos(html, 'h2')).toEqual([INVITACION_DESTACADO])
    expect(html).toContain(INVITACION_TEXTO)
    expect(html).not.toContain(ENTRADA_DESTACADO)
    expect(html).not.toContain(ENTRADA_TEXTO)
    expect(html).not.toContain('codigo-secreto')
    const limpio = html.replaceAll(/<!--.*?-->/g, '')
    expect(limpio.indexOf(INVITACION_TEXTO)).toBeLessThan(limpio.indexOf('Entrar con Google'))
  })

  it.each([
    [null, ENTRADA_DESTACADO, ENTRADA_TEXTO],
    ['c1', INVITACION_DESTACADO, INVITACION_TEXTO],
  ])('con el aviso de entrada fallida (invitación %s) siguen los mismos textos y el aviso va primero', async (pendiente, destacado, texto) => {
    invitacion.pendiente = pendiente
    estadoApp.estado.avisoDeEntrada = ENTRADA_FALLIDA
    const { default: Entrada } = await import('../../src/ui/Entrada.svelte')
    const html = render(Entrada).body.replaceAll(/<!--.*?-->/g, '')
    expect(html).toContain(`role="alert">${ENTRADA_FALLIDA}</p>`)
    expect(textos(html, 'h2')).toEqual([destacado])
    expect(html).toContain(texto)
    expect(html.indexOf(ENTRADA_FALLIDA)).toBeLessThan(html.indexOf(destacado))
  })
})

describe('Crear un grupo: el error del nombre queda asociado al campo (S5)', () => {
  async function formulario(error: string | null): Promise<string> {
    const { default: SinGrupo } = await import('../../src/ui/SinGrupo.svelte')
    estadoApp.estado.creando = true
    estadoApp.estado.errorDeNombre = error
    return render(SinGrupo).body.replaceAll(/<!--.*?-->/g, '')
  }
  const campo = (html: string) => /<input\b[^>]*name="nombre"[^>]*>/.exec(html)![0]

  it('con error: aria-invalid, aria-describedby hacia el texto del error, que conserva role="alert"', async () => {
    const html = await formulario('Poné un nombre para el grupo.')
    const entrada = campo(html)
    expect(entrada).toMatch(/aria-invalid="true"/)
    const id = /aria-describedby="([^"]+)"/.exec(entrada)![1]!
    expect(html).toMatch(new RegExp(`<p\\b[^>]*id="${id}"[^>]*>Poné un nombre para el grupo\\.</p>`))
    expect(html).toMatch(new RegExp(`<p\\b[^>]*role="alert"[^>]*id="${id}"|<p\\b[^>]*id="${id}"[^>]*role="alert"`))
  })

  it('sin error: el campo no tiene ni aria-invalid ni aria-describedby', async () => {
    const entrada = campo(await formulario(null))
    expect(entrada).not.toContain('aria-invalid')
    expect(entrada).not.toContain('aria-describedby')
  })
})

describe('Pantalla del grupo: la pista (S4, S8, S10)', () => {
  async function pantalla(): Promise<string> {
    const { default: Grupo } = await import('../../src/ui/PantallaDelGrupo.svelte')
    estadoApp.estado.sesion = { personaId: 'ana' }
    estadoApp.estado.grupo = casa
    return render(Grupo).body.replaceAll(/<!--.*?-->/g, '')
  }

  it('sin recetas sabido y con conexión: el destacado, el segundo texto y el botón, arriba de los miembros', async () => {
    recetas.recetasEstado.leidas = true
    const html = await pantalla()
    expect(html).toMatch(new RegExp(`<p class="destacado">${GRUPO_LISTO}</p>`))
    expect(html).toContain(GRUPO_LISTO_TEXTO)
    expect(etiquetaDe(html, 'button', ELEGIR_LA_PRIMERA_COMIDA)).toContain('type="button"')
    expect(html.indexOf(GRUPO_LISTO)).toBeLessThan(html.indexOf(GRUPO_LISTO_TEXTO))
    expect(html.indexOf(GRUPO_LISTO_TEXTO)).toBeLessThan(html.indexOf(ELEGIR_LA_PRIMERA_COMIDA))
    expect(html.indexOf(ELEGIR_LA_PRIMERA_COMIDA)).toBeLessThan(html.indexOf('Miembros'))
  })

  it.each([
    ['todavía no se leyeron las recetas', () => (recetas.recetasEstado.leidas = false)],
    ['el grupo ya tiene una receta', () => ((recetas.recetasEstado.leidas = true), (recetas.recetasEstado.recetas = [tarta]))],
    ['no hay conexión', () => ((recetas.recetasEstado.leidas = true), (conexion.conexionEstado.dispositivoSinConexion = true))],
  ])('sin pista cuando %s', async (_caso, preparar) => {
    preparar()
    const html = await pantalla()
    expect(html).not.toContain(GRUPO_LISTO)
    expect(html).not.toContain(GRUPO_LISTO_TEXTO)
    expect(html).not.toContain(ELEGIR_LA_PRIMERA_COMIDA)
  })

  it('con lo guardado en el dispositivo (hidratadas) la pista se ve sin esperar la lectura', async () => {
    recetas.hidratarLasRecetas([])
    expect(await pantalla()).toContain(GRUPO_LISTO)
  })
})

describe('Calendario: la pista (S11, S8, S10)', () => {
  async function mes(): Promise<string> {
    const { default: Mes } = await import('../../src/ui/MesDelCalendario.svelte')
    return render(Mes).body.replaceAll(/<!--.*?-->/g, '')
  }

  it('sin recetas sabido y con conexión se ve arriba de los días', async () => {
    recetas.recetasEstado.leidas = true
    const html = await mes()
    expect(html).toMatch(new RegExp(`<p class="pista-del-calendario">${PISTA_DEL_CALENDARIO}</p>`))
    expect(html).toContain('con-pista')
    expect(html.indexOf(PISTA_DEL_CALENDARIO)).toBeLessThan(html.indexOf('lista-de-dias'))
  })

  it.each([
    ['todavía no se leyeron las recetas', () => (recetas.recetasEstado.leidas = false)],
    ['el grupo tiene recetas', () => ((recetas.recetasEstado.leidas = true), (recetas.recetasEstado.recetas = [tarta]))],
    ['no hay conexión (mes sin guardar)', () => ((recetas.recetasEstado.leidas = true), (conexion.conexionEstado.dispositivoSinConexion = true))],
  ])('sin pista cuando %s', async (_caso, preparar) => {
    preparar()
    const html = await mes()
    expect(html).not.toContain(PISTA_DEL_CALENDARIO)
    expect(html).not.toContain('con-pista')
  })
})

describe('Recetas: botón «+» y mensaje (S6, S7, S8, S10)', () => {
  async function lista(): Promise<string> {
    const { default: Lista } = await import('../../src/ui/ListaDeRecetas.svelte')
    return render(Lista).body.replaceAll(/<!--.*?-->/g, '')
  }

  it('el «+» muestra «+» y se llama «Agregar receta»', async () => {
    const etiqueta = etiquetaDe(await lista(), 'button', '+')
    expect(etiqueta).toContain(`aria-label="${AGREGAR_RECETA}"`)
  })

  it('sin leer: «Cargando…» y ninguna pista; leídas sin recetas: la pista, escriba o no en el buscador', async () => {
    expect(await lista()).toContain('Cargando…')
    expect(await lista()).not.toContain(RECETAS_SIN_NINGUNA)
    recetas.recetasEstado.leidas = true
    expect(await lista()).toContain(RECETAS_SIN_NINGUNA)
    recetas.recetasEstado.buscado = 'algo'
    const con = await lista()
    expect(con).toContain(RECETAS_SIN_NINGUNA)
    expect(con).not.toContain('Cargando…')
  })

  it('sin conexión y sin recetas: solo «Todavía no hay recetas.»', async () => {
    recetas.recetasEstado.leidas = true
    conexion.conexionEstado.dispositivoSinConexion = true
    const html = await lista()
    expect(html).toContain(`data-testid="mensaje-de-lista">${TODAVIA_NO_HAY_RECETAS}</p>`)
    expect(html).not.toContain(RECETAS_SIN_NINGUNA)
  })

  it('con recetas y una búsqueda sin resultados: «No hay recetas con «texto».»', async () => {
    recetas.recetasEstado.leidas = true
    recetas.recetasEstado.recetas = [tarta]
    recetas.recetasEstado.buscado = 'zzz'
    expect(await lista()).toContain('No hay recetas con «zzz».')
  })
})

describe('recetasConocidas: las tres partes del dato (S8, S10)', () => {
  it('antes de leer: sin recetas, no sabidas y con conexión', () => {
    expect(recetas.recetasConocidas()).toEqual({ recetas: [], sabidas: false, conConexion: true })
  })

  it('leídas: las recetas del estado, sabidas', () => {
    recetas.recetasEstado.recetas = [tarta]
    recetas.recetasEstado.leidas = true
    expect(recetas.recetasConocidas()).toEqual({ recetas: [tarta], sabidas: true, conConexion: true })
  })

  it('sin conexión: conConexion es falso y lo demás sigue igual', () => {
    recetas.hidratarLasRecetas([tarta])
    conexion.conexionEstado.dispositivoSinConexion = true
    expect(recetas.recetasConocidas()).toEqual({ recetas: [tarta], sabidas: true, conConexion: false })
  })

  it('al leer sin conexión de nuevo con conexión, vuelve a ser verdadero', () => {
    conexion.conexionEstado.dispositivoSinConexion = true
    expect(recetas.recetasConocidas().conConexion).toBe(false)
    conexion.conexionEstado.dispositivoSinConexion = false
    expect(recetas.recetasConocidas().conConexion).toBe(true)
  })
})

describe('Buscador de una comida: el campo y su mensaje (S12, S13)', () => {
  async function comida(): Promise<string> {
    const { default: Comida } = await import('../../src/ui/ComidaDelDetalle.svelte')
    return render(Comida, { props: { comida: 'almuerzo', fecha: { anio: 2026, mes: 12, dia: 17 } } }).body.replaceAll(/<!--.*?-->/g, '')
  }
  const campo = (html: string) => /<input\b[^>]*name="buscador-almuerzo"[^>]*>/.exec(html)![0]

  it('el campo dice siempre «Buscar o crear receta», con y sin conexión (apagado)', async () => {
    expect(campo(await comida())).toContain(`placeholder="${BUSCAR_O_CREAR_RECETA}"`)
    expect(campo(await comida())).not.toMatch(/\sdisabled/)
    conexion.conexionEstado.dispositivoSinConexion = true
    const sin = campo(await comida())
    expect(sin).toContain(`placeholder="${BUSCAR_O_CREAR_RECETA}"`)
    expect(sin).toMatch(/\sdisabled/)
  })

  it('abierto y vacío: sin saber las recetas no hay mensaje; sabiendo que no hay, la pista del buscador', async () => {
    const { calendarioEstado } = await import('../../src/ui/calendario.svelte')
    calendarioEstado.buscando = 'almuerzo'
    calendarioEstado.buscado = ''
    expect(await comida()).not.toContain(BUSCADOR_SIN_RECETAS)
    expect(await comida()).not.toContain(TODAVIA_NO_HAY_RECETAS)
    recetas.recetasEstado.leidas = true
    expect(await comida()).toContain(`<p class="suave">${BUSCADOR_SIN_RECETAS}</p>`)
  })

  it('abierto con texto escrito y sin recetas: «Todavía no hay recetas.» junto a «Crear «texto»»', async () => {
    const { calendarioEstado } = await import('../../src/ui/calendario.svelte')
    calendarioEstado.buscando = 'almuerzo'
    calendarioEstado.buscado = 'flan'
    recetas.recetasEstado.leidas = true
    const html = await comida()
    expect(html).toContain(`<p class="suave">${TODAVIA_NO_HAY_RECETAS}</p>`)
    expect(html).toContain('Crear «flan»')
    expect(html).not.toContain(BUSCADOR_SIN_RECETAS)
  })

  it.each([['vacío', ''], ['con texto', 'flan']])('abierto (%s) al cortarse la conexión, sin recetas: solo «Todavía no hay recetas.»', async (_caso, buscado) => {
    const { calendarioEstado } = await import('../../src/ui/calendario.svelte')
    calendarioEstado.buscando = 'almuerzo'
    calendarioEstado.buscado = buscado
    recetas.recetasEstado.leidas = true
    conexion.conexionEstado.dispositivoSinConexion = true
    const html = await comida()
    expect(html).toContain(`<p class="suave">${TODAVIA_NO_HAY_RECETAS}</p>`)
    expect(html).not.toContain('Crear «')
  })

  it('abierto al cortarse la conexión, con recetas: no se ofrecen resultados ni mensaje', async () => {
    const { calendarioEstado } = await import('../../src/ui/calendario.svelte')
    calendarioEstado.buscando = 'almuerzo'
    calendarioEstado.buscado = ''
    recetas.recetasEstado.leidas = true
    recetas.recetasEstado.recetas = [tarta]
    expect(await comida()).toContain('class="resultados"')
    conexion.conexionEstado.dispositivoSinConexion = true
    expect(await comida()).not.toContain('class="resultados"')
  })
})
