import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DIA_VACIO } from '../../src/core/dia'
import type { Grupo, Persona } from '../../src/core/grupo'
import type { Receta } from '../../src/core/receta'
import type { LoGuardado } from '../../src/core/sin-conexion'
import { AVISO_SIN_CONEXION, avisoDeSacado } from '../../src/core/textos'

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
let cuandoCambiaLaSesion: (sesion: { personaId: string } | null) => void

const vaciar = () => new Promise<void>((resolver) => setTimeout(resolver, 0))

/** Lo que el dispositivo ya tenía guardado antes de abrir la app. */
async function conGuardado(lo: LoGuardado | null, personaId = 'ana') {
  m.sesionGuardada.mockReturnValue({ personaId })
  await almacen.actualizarAlmacen({ epoca: almacen.epocaActual(), personaId }, () => ({ personaId: lo?.personaId ?? personaId, lo }))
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
  app = await import('../../src/ui/estado.svelte')
})

describe('ui/estado sin conexión: al abrir', () => {
  it('con algo guardado se ve enseguida, sin «Cargando…» y sin esperar la red, y se actualiza solo (S6)', async () => {
    await conGuardado(guardadoDeAna())
    let llega!: (grupo: Grupo) => void
    m.leerMiGrupo.mockReturnValue(new Promise<Grupo>((resolver) => (llega = resolver)))
    void app.iniciar()
    await vaciar()
    expect(app.estado.cargando).toBe(false)
    expect(app.estado.grupo?.nombre).toBe('Casa')
    expect(app.pantalla()).toBe('calendario')
    expect(app.avisoSinConexion()).toBeNull()
    expect(ui.guardado.dias['2026-12-17']).toEqual(diaConTarta)
    // Después llega lo de ahora sin aviso ni recarga.
    llega({ ...casa, nombre: 'Casa nueva' })
    await vi.waitFor(() => expect(app.estado.grupo?.nombre).toBe('Casa nueva'))
  })

  it('sin conexión se ve lo guardado con el aviso de arriba y no se pide nada (S13, S8)', async () => {
    await conGuardado(guardadoDeAna())
    conexion.conexionEstado.dispositivoSinConexion = true
    await app.iniciar()
    expect(app.estado.grupo?.nombre).toBe('Casa')
    expect(app.avisoSinConexion()).toBe(AVISO_SIN_CONEXION)
    expect(m.leerMiGrupo).not.toHaveBeenCalled()
    expect(m.leerLosDias).not.toHaveBeenCalled()
    expect(m.leerTildes).not.toHaveBeenCalled()
    expect(m.descartarInvitacion).toHaveBeenCalled()
  })

  it('con sesión y nada guardado, sin conexión se ve solo el aviso (S15)', async () => {
    m.sesionGuardada.mockReturnValue({ personaId: 'ana' })
    conexion.conexionEstado.dispositivoSinConexion = true
    await app.iniciar()
    expect(app.estado.cargando).toBe(false)
    expect(app.pantalla()).toBe('solo-aviso')
    expect(app.avisoSinConexion()).toBe(AVISO_SIN_CONEXION)
  })

  it('si ya se sabía que no tiene grupo, sin conexión ve la pantalla sin grupo y sin aviso (D30)', async () => {
    await conGuardado(null)
    conexion.conexionEstado.dispositivoSinConexion = true
    await app.iniciar()
    expect(app.pantalla()).toBe('sin-grupo')
    expect(app.avisoSinConexion()).toBeNull()
  })

  it('sin sesión nunca hay aviso, y sin conexión se ve la pantalla de entrada (S14)', async () => {
    m.sesionActual.mockResolvedValue(null)
    conexion.conexionEstado.dispositivoSinConexion = true
    await app.iniciar()
    expect(app.pantalla()).toBe('entrada')
    expect(app.avisoSinConexion()).toBeNull()
  })

  it('lo guardado de otra persona se borra antes de mostrar nada (S25)', async () => {
    await conGuardado(guardadoDeAna(casa, 'beto'), 'beto')
    m.sesionGuardada.mockReturnValue({ personaId: 'ana' })
    conexion.conexionEstado.dispositivoSinConexion = true
    await app.iniciar()
    expect(app.estado.grupo).toBeNull()
    expect(app.pantalla()).toBe('solo-aviso')
    expect(await almacen.leerAlmacen()).toBeNull()
    expect(ui.guardado.pendientes).toEqual([])
  })

  it('una lectura que falla por la red deja lo guardado con el aviso, sin «Algo falló» (S1)', async () => {
    const { ErrorDeRed } = await import('../../src/adapters/errores')
    await conGuardado(guardadoDeAna())
    for (const lectura of [m.leerMiGrupo, m.leerRecetas, m.leerTildes, m.leerLosDias]) lectura.mockRejectedValue(new ErrorDeRed('sin red'))
    await app.iniciar()
    await vaciar()
    expect(app.estado.aviso).toBeNull()
    expect(app.estado.grupo?.nombre).toBe('Casa')
    expect(app.avisoSinConexion()).toBe(AVISO_SIN_CONEXION)
  })
})

describe('ui/estado sin conexión: sesión vencida e invitación', () => {
  it('con el token vencido y su refresco sin llegar (401 en las lecturas) se ve lo guardado con el aviso, sin «Algo falló»', async () => {
    const { errorDeLaRespuesta } = await import('../../src/adapters/errores')
    await conGuardado(guardadoDeAna())
    for (const lectura of [m.leerMiGrupo, m.leerRecetas, m.leerTildes, m.leerLosDias]) {
      lectura.mockRejectedValue(errorDeLaRespuesta({ error: { message: 'JWT' }, status: 401 }))
    }
    await app.iniciar()
    await vaciar()
    expect(app.estado.aviso).toBeNull()
    expect(app.estado.grupo?.nombre).toBe('Casa')
    expect(app.avisoSinConexion()).toBe(AVISO_SIN_CONEXION)
  })

  it('una sesión que Supabase rechaza termina en la pantalla de entrada también mientras se reintenta', async () => {
    const { ErrorDeRed } = await import('../../src/adapters/errores')
    await conGuardado(guardadoDeAna())
    for (const lectura of [m.leerMiGrupo, m.leerRecetas, m.leerTildes, m.leerLosDias]) lectura.mockRejectedValue(new ErrorDeRed('sin red'))
    await app.iniciar()
    await vaciar()
    expect(app.avisoSinConexion()).toBe(AVISO_SIN_CONEXION)
    m.sesionGuardada.mockReturnValue(null)
    cuandoCambiaLaSesion(null)
    await vi.waitFor(async () => expect(await almacen.leerAlmacen()).toBeNull())
    expect(app.pantalla()).toBe('entrada')
    expect(app.avisoSinConexion()).toBeNull()
  })

  it('si la lectura falla por la red con grupo guardado, la invitación pendiente se descarta (S19)', async () => {
    const { ErrorDeRed } = await import('../../src/adapters/errores')
    await conGuardado(guardadoDeAna())
    m.invitacionPendiente.mockReturnValue('codigo')
    m.leerMiGrupo.mockRejectedValue(new ErrorDeRed('sin red'))
    await app.iniciar()
    expect(m.descartarInvitacion).toHaveBeenCalled()
  })

  it('si no se sabe el grupo o no tiene, la invitación no se pierde (S1)', async () => {
    const { ErrorDeRed } = await import('../../src/adapters/errores')
    m.sesionGuardada.mockReturnValue({ personaId: 'ana' })
    m.invitacionPendiente.mockReturnValue('codigo')
    m.leerMiGrupo.mockRejectedValue(new ErrorDeRed('sin red'))
    await app.iniciar()
    expect(m.descartarInvitacion).not.toHaveBeenCalled()
    await app.cerrarSesion()
    m.leerMiGrupo.mockReset()
    await conGuardado(null)
    conexion.conexionEstado.dispositivoSinConexion = true
    await app.iniciar()
    expect(m.descartarInvitacion).not.toHaveBeenCalled()
  })
})

describe('ui/estado sin conexión: se borra lo guardado (S18, S25, S26, S28, S29)', () => {
  it('«Cerrar sesión» sin conexión borra lo guardado y los tildes pendientes', async () => {
    await conGuardado(guardadoDeAna())
    conexion.conexionEstado.dispositivoSinConexion = true
    await app.iniciar()
    expect(ui.guardado.pendientes).toHaveLength(1)
    await app.cerrarSesion()
    expect(app.estado.sesion).toBeNull()
    expect(app.pantalla()).toBe('entrada')
    expect(await almacen.leerAlmacen()).toBeNull()
    expect(ui.guardado.pendientes).toEqual([])
    expect(ui.guardado.dias).toEqual({})
  })

  it('la sesión que ya no sirve (SIGNED_OUT) borra lo guardado', async () => {
    await conGuardado(guardadoDeAna())
    await app.iniciar()
    m.sesionGuardada.mockReturnValue(null)
    cuandoCambiaLaSesion(null)
    await vi.waitFor(async () => expect(await almacen.leerAlmacen()).toBeNull())
    expect(app.pantalla()).toBe('entrada')
  })

  it('si sacaron a la persona mientras estaba sin conexión, al volver pasa a la pantalla sin grupo con el aviso y se borra todo', async () => {
    await conGuardado(guardadoDeAna())
    conexion.conexionEstado.dispositivoSinConexion = true
    await app.iniciar()
    expect(app.estado.grupo?.nombre).toBe('Casa')
    // Vuelve la conexión: la lectura dice que ya no tiene grupo y que lo sacaron de «Casa».
    conexion.conexionEstado.dispositivoSinConexion = false
    m.leerMiGrupo.mockResolvedValue(null)
    m.leerAvisosDeSacado.mockResolvedValue(['Casa'])
    const alVolver = m.alVolverALaApp.mock.calls[0]![0] as () => void
    alVolver()
    await vi.waitFor(() => expect(app.estado.aviso).toBe(avisoDeSacado('Casa')))
    expect(app.estado.grupo).toBeNull()
    expect(app.pantalla()).toBe('sin-grupo')
    expect(ui.guardado.pendientes).toEqual([])
    const quedo = await almacen.leerAlmacen()
    expect(quedo?.lo).toBeNull()
    expect(JSON.stringify(quedo)).not.toContain('Tarta')
  })

  it('si pasó a otro grupo desde otro dispositivo, lo del anterior se borra y los pendientes no se mandan al nuevo', async () => {
    const { guardarTilde } = await import('../../src/adapters/compras')
    await conGuardado(guardadoDeAna())
    conexion.conexionEstado.dispositivoSinConexion = true
    await app.iniciar()
    conexion.conexionEstado.dispositivoSinConexion = false
    m.leerMiGrupo.mockResolvedValue(oficina)
    m.leerRecetas.mockResolvedValue([])
    m.leerLosDias.mockResolvedValue({})
    ;(m.alVolverALaApp.mock.calls[0]![0] as () => void)()
    await vi.waitFor(() => expect(app.estado.grupo?.nombre).toBe('Oficina'))
    await vi.waitFor(async () => expect((await almacen.leerAlmacen())?.lo?.grupo.nombre).toBe('Oficina'))
    const quedo = JSON.stringify(await almacen.leerAlmacen())
    expect(quedo).not.toContain('Casa')
    expect(quedo).not.toContain('Tarta')
    expect(ui.guardado.pendientes).toEqual([])
    expect(guardarTilde).not.toHaveBeenCalled()
  })

  it('lo que llega tarde, después de borrar, no vuelve a escribir lo borrado (S25)', async () => {
    await conGuardado(guardadoDeAna())
    await app.iniciar()
    await vaciar()
    const antes = almacen.epocaActual()
    // Una escritura empieza, y antes de que termine otra pestaña cierra sesión.
    const tarde = almacen.actualizarAlmacen({ epoca: antes, personaId: 'ana' }, () => ({ personaId: 'ana', lo: guardadoDeAna() }))
    await almacen.borrarAlmacen({ paraTodasLasPestanas: true })
    expect(await tarde).toBe('rechazado')
    expect(await almacen.leerAlmacen()).toBeNull()
  })
})
