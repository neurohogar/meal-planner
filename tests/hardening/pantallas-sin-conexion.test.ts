import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from 'svelte/server'
import { CONTROLES, estaPrendido, mensajeDelMes, type Control } from '../../src/core/sin-conexion'
import type { Grupo, Persona } from '../../src/core/grupo'
import type { Receta } from '../../src/core/receta'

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

const ana: Persona = { id: 'ana', nombre: 'Ana', foto: null }
const beto: Persona = { id: 'beto', nombre: 'Beto', foto: null }
const casa: Grupo = { id: 'g1', nombre: 'Casa', codigo: 'c1', miembros: [ana, beto] }
const tarta: Receta = { id: 'r1', nombre: 'Tarta', porciones: null, carbohidratosPorPorcion: null, nota: null, ingredientes: [] }

let conexion: typeof import('../../src/ui/conexion.svelte')
beforeEach(async () => {
  vi.resetModules()
  conexion = await import('../../src/ui/conexion.svelte')
})

/** La etiqueta de apertura del botón cuyo texto es `texto`. */
function boton(html: string, texto: string): string {
  const encontrado = [...html.matchAll(/<button\b([^>]*)>([^<]*)<\/button>/g)].find((m) => m[2]!.trim() === texto)
  if (!encontrado) throw new Error(`no hay un botón «${texto}»`)
  return encontrado[1]!
}
const apagado = (html: string, texto: string) => /\sdisabled(=|\s|$)/.test(' ' + boton(html, texto))

describe('las pantallas usan lo que dice core (S9, S16, S17)', () => {
  it('el mes que no está guardado muestra el mensaje de mensajeDelMes y no los días; con conexión se ven los días', async () => {
    const { default: Mes } = await import('../../src/ui/MesDelCalendario.svelte')
    const { calendarioEstado } = await import('../../src/ui/calendario.svelte')
    const mensaje = mensajeDelMes(calendarioEstado.mes, {}, false)
    expect(mensaje).toBe('Sin conexión no se puede ver este mes.')

    conexion.conexionEstado.dispositivoSinConexion = true
    const sin = render(Mes).body
    expect(sin).toContain('data-testid="mes-sin-guardar"')
    expect(sin).toContain(mensaje)
    expect(sin).not.toContain('role="grid"')

    conexion.conexionEstado.dispositivoSinConexion = false
    const con = render(Mes).body
    expect(con).not.toContain('mes-sin-guardar')
    expect(con).not.toContain(mensaje!)
  })

  it('el mes que sí está guardado se ve sin el mensaje, también sin conexión', async () => {
    const { default: Mes } = await import('../../src/ui/MesDelCalendario.svelte')
    const { calendarioEstado } = await import('../../src/ui/calendario.svelte')
    const { guardado } = await import('../../src/ui/guardado.svelte')
    const { fechasDelRango } = await import('../../src/core/sin-conexion')
    const { DIA_VACIO } = await import('../../src/core/dia')
    const { mesDe, cantidadDeDias } = await import('../../src/core/mes')
    const mes = mesDe({ ...calendarioEstado.mes, dia: 1 })
    const inicio = { ...mes, dia: 1 }
    for (const f of fechasDelRango({ inicio, fin: { ...mes, dia: cantidadDeDias(mes) } })) guardado.dias[f] = DIA_VACIO
    conexion.conexionEstado.dispositivoSinConexion = true
    expect(render(Mes).body).not.toContain('mes-sin-guardar')
  })

  it('«+» de Recetas se apaga sin conexión y se prende con ella', async () => {
    const { default: Lista } = await import('../../src/ui/ListaDeRecetas.svelte')
    expect(apagado(render(Lista).body, '+')).toBe(false)
    conexion.conexionEstado.dispositivoSinConexion = true
    expect(apagado(render(Lista).body, '+')).toBe(true)
  })

  it('«Editar» y «Borrar» de una receta se apagan sin conexión', async () => {
    const { default: Abierta } = await import('../../src/ui/RecetaAbierta.svelte')
    const { recetasEstado } = await import('../../src/ui/recetas.svelte')
    recetasEstado.recetas = [tarta]
    recetasEstado.abierta = 'r1'
    const con = render(Abierta).body
    expect([apagado(con, 'Editar'), apagado(con, 'Borrar')]).toEqual([false, false])
    conexion.conexionEstado.dispositivoSinConexion = true
    const sin = render(Abierta).body
    expect([apagado(sin, 'Editar'), apagado(sin, 'Borrar')]).toEqual([true, true])
  })

  it('«Sacar», «Nuevo link» y «Salir del grupo» se apagan sin conexión; «Cerrar sesión» y «Copiar link» no', async () => {
    const { default: Grupo } = await import('../../src/ui/PantallaDelGrupo.svelte')
    const { estado } = await import('../../src/ui/estado.svelte')
    vi.stubGlobal('location', { origin: 'https://app.test' })
    estado.sesion = { personaId: 'ana' }
    estado.grupo = casa
    const textos = ['Sacar', 'Nuevo link', 'Salir del grupo']
    const con = render(Grupo).body
    expect(textos.map((t) => apagado(con, t))).toEqual([false, false, false])
    conexion.conexionEstado.dispositivoSinConexion = true
    const sin = render(Grupo).body
    expect(textos.map((t) => apagado(sin, t))).toEqual([true, true, true])
    expect([apagado(sin, 'Cerrar sesión'), apagado(sin, 'Copiar link')]).toEqual([false, false])
  })

  it('«Confirmar» de una pregunta se apaga sin conexión', async () => {
    const { default: Confirmacion } = await import('../../src/ui/Confirmacion.svelte')
    const { estado } = await import('../../src/ui/estado.svelte')
    estado.pendiente = { tipo: 'sacar', persona: beto, confirmacion: { pregunta: '¿Sacar a Beto?' } } as never
    expect(apagado(render(Confirmacion).body, 'Confirmar')).toBe(false)
    conexion.conexionEstado.dispositivoSinConexion = true
    const sin = render(Confirmacion).body
    expect([apagado(sin, 'Confirmar'), apagado(sin, 'Cancelar')]).toEqual([true, false])
  })
})

describe('cada control de core está atado a un control de pantalla', () => {
  const carpeta = join(__dirname, '../../src/ui')
  const fuentes = readdirSync(carpeta)
    .filter((nombre) => nombre.endsWith('.svelte'))
    .map((nombre) => readFileSync(join(carpeta, nombre), 'utf8'))
    .join('\n')

  // Los que se atienden en otra capa: los de navegación y los de Compras no tienen un control apagable que dependa de la
  // conexión, y los demás se ven en los tests de arriba o en los de estado.
  const SIN_CONTROL_APAGABLE: readonly Control[] = [
    'cambiar-pestana', 'navegar-mes', 'abrir-dia', 'abrir-receta', 'abrir-grupo', 'volver', 'buscar-recetas', 'sugerencias',
    'elegir-rango', 'tildar', 'destildar', 'copiar-link', 'cancelar', 'campos-del-formulario', 'cerrar-sesion', 'crear-grupo',
    'entrar-con-google',
  ]

  it.each(CONTROLES.filter((c) => !estaPrendido(c, false)))('«%s» se apaga con prendido(…) en alguna pantalla', (control) => {
    expect(fuentes).toContain(`prendido('${control}')`)
  })

  it('los controles que no se apagan no usan prendido(…) para apagarse', () => {
    for (const control of SIN_CONTROL_APAGABLE) expect(estaPrendido(control, false)).toBe(true)
  })

  it('todo prendido(…) de una pantalla es un control de core', () => {
    for (const [, nombre] of fuentes.matchAll(/prendido\('([^']+)'\)/g)) expect(CONTROLES).toContain(nombre)
  })
})
