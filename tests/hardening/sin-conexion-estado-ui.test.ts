import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DIA_VACIO } from '../../src/core/dia'
import type { Grupo, Persona } from '../../src/core/grupo'
import type { Receta } from '../../src/core/receta'
import type { LoGuardado } from '../../src/core/sin-conexion'
import { ACCION_FALLIDA, AVISO_SIN_CONEXION, avisoDeSacado } from '../../src/core/textos'

const m = vi.hoisted(() => ({
  sesionActual: vi.fn(),
  sesionGuardada: vi.fn(),
  alCambiarLaSesion: vi.fn(),
  cerrarSesion: vi.fn(),
  leerMiGrupo: vi.fn(),
  leerAvisosDeSacado: vi.fn(),
  descartarAvisos: vi.fn(),
  alCambiarElGrupo: vi.fn(),
  alVolverALaApp: vi.fn(),
  leerRecetas: vi.fn(),
  leerTildes: vi.fn(),
  leerLosDias: vi.fn(),
  descartarInvitacion: vi.fn(),
  invitacionPendiente: vi.fn(),
}))

vi.mock('../../src/adapters/entrada', () => ({
  sesionActual: m.sesionActual,
  sesionGuardada: m.sesionGuardada,
  alCambiarLaSesion: m.alCambiarLaSesion,
  cerrarSesion: m.cerrarSesion,
  entrarConClave: vi.fn(),
  entrarConGoogle: vi.fn(),
  huboErrorDeEntradaEnLaUrl: () => false,
}))
vi.mock('../../src/adapters/grupos', () => ({
  alCambiarElGrupo: m.alCambiarElGrupo,
  crearGrupo: vi.fn(),
  descartarAvisos: m.descartarAvisos,
  generarLinkNuevo: vi.fn(),
  leerAvisosDeSacado: m.leerAvisosDeSacado,
  leerGrupoDelLink: vi.fn(),
  leerMiGrupo: m.leerMiGrupo,
  sacarMiembro: vi.fn(),
  salirDelGrupo: vi.fn(),
  usarLink: vi.fn(),
}))
vi.mock('../../src/adapters/recetas', () => ({
  alCambiarLasRecetas: vi.fn(() => () => {}),
  borrarReceta: vi.fn(),
  guardarReceta: vi.fn(),
  leerRecetas: m.leerRecetas,
}))
vi.mock('../../src/adapters/compras', () => ({
  alCambiarLaLista: vi.fn(() => () => {}),
  leerTildes: m.leerTildes,
  guardarTilde: vi.fn(),
  borrarTilde: vi.fn(),
  borrarTildesViejos: vi.fn(),
}))
vi.mock('../../src/adapters/reloj', () => ({ hoy: () => ({ anio: 2026, mes: 12, dia: 17 }) }))
vi.mock('../../src/adapters/calendario', () => ({
  alCambiarElCalendario: vi.fn(() => () => {}),
  leerLosDias: m.leerLosDias,
  agregarALaComida: vi.fn(),
  quitarDeLaComida: vi.fn(),
  cambiarPersonas: vi.fn(),
  crearYAgregarALaComida: vi.fn(),
}))
vi.mock('../../src/adapters/invitacion', () => ({
  descartarInvitacion: m.descartarInvitacion,
  guardarInvitacionDeLaUrl: vi.fn(),
  invitacionPendiente: m.invitacionPendiente,
  linkDeInvitacion: (codigo: string) => `https://app/#/${codigo}`,
}))
vi.mock('../../src/adapters/guardado', async (original) => {
  const real = await original<typeof import('../../src/adapters/guardado')>()
  return { ...real, borrarAlmacen: vi.fn(real.borrarAlmacen), alCambiarDesdeOtraPestana: vi.fn(real.alCambiarDesdeOtraPestana) }
})
vi.mock('../../src/adapters/navegador', () => ({ alVolverALaApp: m.alVolverALaApp, copiarAlPortapapeles: vi.fn() }))

const ana: Persona = { id: 'ana', nombre: 'Ana', foto: null }
const beto: Persona = { id: 'beto', nombre: 'Beto', foto: null }
const casa: Grupo = { id: 'g1', nombre: 'Casa', codigo: 'c1', miembros: [ana, beto] }
const oficina: Grupo = { id: 'g2', nombre: 'Oficina', codigo: 'c2', miembros: [ana] }
const tarta: Receta = { id: 'r1', nombre: 'Tarta', porciones: null, carbohidratosPorPorcion: null, nota: null, ingredientes: [] }
const diaConTarta = { ...DIA_VACIO, almuerzo: { recetas: ['r1'], personas: null } }

const guardadoDeAna = (grupo: Grupo = casa, personaId = 'ana'): LoGuardado => ({
  personaId,
  grupo,
  recetas: [tarta],
  dias: { '2026-12-17': diaConTarta, '2026-12-18': DIA_VACIO },
  tildes: [],
  pendientes: [{ accion: 'tildar', inicio: '2026-12-13', fin: '2026-12-19', item: '["ajo",""]', cantidad: '' }],
})

let app: typeof import('../../src/ui/estado.svelte')
let conexion: typeof import('../../src/ui/conexion.svelte')
let almacen: typeof import('../../src/adapters/guardado')
let ui: typeof import('../../src/ui/guardado.svelte')
let errores: typeof import('../../src/adapters/errores')
let cuandoCambiaLaSesion: (sesion: { personaId: string } | null) => void
let compras: typeof import('../../src/adapters/compras')

const vaciar = () => new Promise<void>((resolver) => setTimeout(resolver, 0))
const borrar = () => almacen.borrarAlmacen as unknown as ReturnType<typeof vi.fn>
const alVolver = () => m.alVolverALaApp.mock.calls.at(-1)![0] as () => void

async function conGuardado(lo: LoGuardado | null, personaId = 'ana') {
  m.sesionGuardada.mockReturnValue({ personaId })
  await almacen.actualizarAlmacen({ epoca: almacen.epocaActual(), personaId }, () => ({ personaId: lo?.personaId ?? personaId, lo }))
  borrar().mockClear()
}

beforeEach(async () => {
  vi.resetModules()
  vi.resetAllMocks()
  m.sesionGuardada.mockReturnValue(null)
  m.sesionActual.mockResolvedValue({ personaId: 'ana' })
  m.cerrarSesion.mockResolvedValue(true)
  m.descartarAvisos.mockResolvedValue(undefined)
  m.leerAvisosDeSacado.mockResolvedValue([])
  m.leerMiGrupo.mockResolvedValue(casa)
  m.leerRecetas.mockResolvedValue([tarta])
  m.leerTildes.mockResolvedValue([])
  m.leerLosDias.mockResolvedValue({ '2026-12-17': diaConTarta })
  m.alVolverALaApp.mockReturnValue(() => {})
  m.alCambiarElGrupo.mockReturnValue(() => {})
  m.invitacionPendiente.mockReturnValue(null)
  m.alCambiarLaSesion.mockImplementation((cb) => {
    cuandoCambiaLaSesion = cb
    return () => {}
  })
  almacen = await import('../../src/adapters/guardado')
  almacen.olvidarTodoParaLasPruebas()
  conexion = await import('../../src/ui/conexion.svelte')
  ui = await import('../../src/ui/guardado.svelte')
  errores = await import('../../src/adapters/errores')
  compras = await import('../../src/adapters/compras')
  app = await import('../../src/ui/estado.svelte')
})
afterEach(() => vi.useRealTimers())

describe('ui/estado: lo guardado no se pierde ni se borra de más', () => {
  it('con el mismo grupo al leer, lo guardado y los pendientes siguen, y no se borra nada', async () => {
    await conGuardado(guardadoDeAna())
    vi.mocked(compras.guardarTilde).mockReturnValue(new Promise(() => {}))
    await app.iniciar()
    await vaciar()
    expect(borrar()).not.toHaveBeenCalled()
    expect(ui.guardado.pendientes).toHaveLength(1)
    expect((await almacen.leerAlmacen())!.lo!.pendientes).toHaveLength(1)
  })

  it('si la persona ya no está en el grupo, borra lo guardado solo de esta pestaña', async () => {
    await conGuardado(guardadoDeAna())
    await app.iniciar()
    m.leerMiGrupo.mockResolvedValue(null)
    alVolver()()
    await vi.waitFor(() => expect(app.estado.grupo).toBeNull())
    expect(borrar()).toHaveBeenCalledWith({ paraTodasLasPestanas: false })
  })

  it('lo guardado de otra persona se borra para todas las pestañas y después se carga lo de ahora', async () => {
    await conGuardado(guardadoDeAna(casa, 'beto'), 'beto')
    m.sesionGuardada.mockReturnValue({ personaId: 'ana' })
    await app.iniciar()
    expect(borrar()).toHaveBeenCalledWith({ paraTodasLasPestanas: true })
    expect(m.leerMiGrupo).toHaveBeenCalled()
    expect(app.estado.grupo?.nombre).toBe('Casa')
  })

  it('si la sesión cambia mientras se borra lo de otra persona, no se sigue con la anterior', async () => {
    await conGuardado(guardadoDeAna(casa, 'beto'), 'beto')
    m.sesionGuardada.mockReturnValue({ personaId: 'ana' })
    let suelta!: () => void
    borrar().mockImplementationOnce(() => new Promise<void>((resolver) => (suelta = resolver)))
    const abriendo = app.iniciar()
    await vaciar()
    m.sesionGuardada.mockReturnValue(null)
    cuandoCambiaLaSesion(null)
    await vaciar()
    suelta()
    await abriendo
    expect(m.leerMiGrupo).not.toHaveBeenCalled()
  })

  it('«Cerrar sesión» borra lo guardado para todas las pestañas, y deja la app sin saber de grupos', async () => {
    await conGuardado(null)
    await app.iniciar()
    expect(app.estado.sabeSinGrupo).toBe(false)
    m.leerMiGrupo.mockResolvedValue(null)
    alVolver()()
    await vi.waitFor(() => expect(app.estado.sabeSinGrupo).toBe(true))
    await app.cerrarSesion()
    expect(borrar()).toHaveBeenCalledWith({ paraTodasLasPestanas: true })
    expect(app.estado.sabeSinGrupo).toBe(false)
  })

  it('pasar directo de una persona a otra deja «Cargando…» sin nada de la anterior y borra para todas las pestañas', async () => {
    await conGuardado(guardadoDeAna())
    await app.iniciar()
    await vaciar()
    m.leerMiGrupo.mockReturnValue(new Promise(() => {}))
    m.sesionGuardada.mockReturnValue({ personaId: 'beto' })
    cuandoCambiaLaSesion({ personaId: 'beto' })
    expect(app.estado.cargando).toBe(true)
    expect(app.estado.grupo).toBeNull()
    await vaciar()
    expect(borrar()).toHaveBeenCalledWith({ paraTodasLasPestanas: true })
  })

  it('si el aviso de Supabase llega mientras se carga esta misma persona, no se vuelve a leer', async () => {
    m.sesionGuardada.mockReturnValue({ personaId: 'ana' })
    m.leerMiGrupo.mockReturnValue(new Promise(() => {}))
    void app.iniciar()
    await vaciar()
    expect(m.leerMiGrupo).toHaveBeenCalledTimes(1)
    cuandoCambiaLaSesion({ personaId: 'ana' })
    await vaciar()
    expect(m.leerMiGrupo).toHaveBeenCalledTimes(1)
  })
})

describe('ui/estado: la misma persona que vuelve a entrar', () => {
  it('si salió mientras se cargaba lo suyo y vuelve a entrar, se carga de nuevo', async () => {
    m.sesionGuardada.mockReturnValue({ personaId: 'ana' })
    m.leerMiGrupo.mockReturnValueOnce(new Promise(() => {}))
    void app.iniciar()
    await vaciar()
    m.sesionGuardada.mockReturnValue(null)
    cuandoCambiaLaSesion(null)
    await vaciar()
    m.sesionGuardada.mockReturnValue({ personaId: 'ana' })
    cuandoCambiaLaSesion({ personaId: 'ana' })
    await vi.waitFor(() => expect(app.estado.grupo?.nombre).toBe('Casa'))
    expect(m.leerMiGrupo).toHaveBeenCalledTimes(2)
  })
})

describe('ui/estado: cuándo se vuelve a leer', () => {
  it('sin conexión no se lee al volver a la app, y sin sesión tampoco', async () => {
    await conGuardado(guardadoDeAna())
    conexion.conexionEstado.dispositivoSinConexion = true
    await app.iniciar()
    const volver = alVolver()
    volver()
    await vaciar()
    expect(m.leerMiGrupo).not.toHaveBeenCalled()
    conexion.conexionEstado.dispositivoSinConexion = false
    await app.cerrarSesion()
    volver()
    await vaciar()
    expect(m.leerMiGrupo).not.toHaveBeenCalled()
  })

  it('al volver a leer el mismo grupo, la pestaña en la que estaba la persona no cambia; si cambió de grupo, vuelve al calendario', async () => {
    await conGuardado(guardadoDeAna())
    let llega!: (grupo: Grupo) => void
    m.leerMiGrupo.mockReturnValue(new Promise<Grupo>((resolver) => (llega = resolver)))
    void app.iniciar()
    await vaciar()
    app.verElGrupo()
    llega(casa)
    await vaciar()
    expect(app.estado.vista).toBe('grupo')
    m.leerMiGrupo.mockResolvedValue(oficina)
    m.leerRecetas.mockResolvedValue([])
    m.leerLosDias.mockResolvedValue({})
    alVolver()()
    await vi.waitFor(() => expect(app.estado.grupo?.nombre).toBe('Oficina'))
  })

  it('una persona con grupo ve el calendario al abrir aunque lo guardado estuviera en otra pestaña', async () => {
    await conGuardado(guardadoDeAna())
    let llega!: (grupo: Grupo) => void
    m.leerMiGrupo.mockReturnValue(new Promise<Grupo>((resolver) => (llega = resolver)))
    void app.iniciar()
    await vaciar()
    app.verLasRecetas()
    llega(oficina)
    await vi.waitFor(() => expect(app.estado.grupo?.nombre).toBe('Oficina'))
    expect(app.estado.vista).toBe('calendario')
  })

  it('la lectura que reintenta sola cuando la señal no vuelve avisa que sacaron a la persona', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    await conGuardado(guardadoDeAna())
    for (const lectura of [m.leerMiGrupo, m.leerRecetas, m.leerTildes, m.leerLosDias]) lectura.mockRejectedValue(new errores.ErrorDeRed('sin red'))
    await app.iniciar()
    await vi.advanceTimersByTimeAsync(0)
    m.leerMiGrupo.mockResolvedValue(null)
    m.leerAvisosDeSacado.mockResolvedValue(['Casa'])
    await vi.advanceTimersByTimeAsync(2000)
    await vi.waitFor(() => expect(app.estado.aviso).toBe(avisoDeSacado('Casa')))
  })
})

describe('ui/estado: lo que no se sabe no se guarda', () => {
  it('con sesión pero sin saber si hay grupo (la lectura falló), no se guarda «sin grupo»', async () => {
    m.sesionGuardada.mockReturnValue({ personaId: 'ana' })
    m.leerMiGrupo.mockRejectedValue(new Error('rechazada'))
    await app.iniciar()
    expect(app.estado.aviso).toBe(ACCION_FALLIDA)
    ui.persistir()
    await vaciar()
    expect(await almacen.leerAlmacen()).toBeNull()
  })
})

describe('ui/estado: otra pestaña cambió la sesión', () => {
  it('si la sesión del dispositivo sigue siendo la de esta persona, no se vuelve a cargar; si se fue, esta pestaña también', async () => {
    await conGuardado(guardadoDeAna())
    await app.iniciar()
    await vaciar()
    m.leerMiGrupo.mockClear()
    const alCambiar = vi.mocked(almacen.alCambiarDesdeOtraPestana).mock.calls[0]![0]
    alCambiar()
    await vaciar()
    expect(app.estado.sesion?.personaId).toBe('ana')
    expect(m.leerMiGrupo).not.toHaveBeenCalled()
    m.sesionGuardada.mockReturnValue(null)
    alCambiar()
    await vi.waitFor(() => expect(app.estado.sesion).toBeNull())
    expect(app.pantalla()).toBe('entrada')
  })
})
