import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Grupo, Persona } from '../../src/core/grupo'
import { DIA_VACIO } from '../../src/core/dia'
import { ACCION_FALLIDA, avisoDeSacado } from '../../src/core/textos'

const m = vi.hoisted(() => ({
  sesionActual: vi.fn(),
  sesionGuardada: vi.fn(() => null),
  alCambiarLaSesion: vi.fn(),
  cerrarSesion: vi.fn(),
  leerMiGrupo: vi.fn(),
  leerAvisosDeSacado: vi.fn(),
  descartarAvisos: vi.fn(),
  salirDelGrupo: vi.fn(),
  alCambiarElGrupo: vi.fn(),
  alVolverALaApp: vi.fn(),
  crearGrupo: vi.fn(),
  generarLinkNuevo: vi.fn(),
  sacarMiembro: vi.fn(),
  usarLink: vi.fn(),
  leerGrupoDelLink: vi.fn(),
  invitacionPendiente: vi.fn(),
  descartarInvitacion: vi.fn(),
  copiarAlPortapapeles: vi.fn(),
  leerRecetas: vi.fn(),
  alCambiarLasRecetas: vi.fn(),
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
  crearGrupo: m.crearGrupo,
  descartarAvisos: m.descartarAvisos,
  generarLinkNuevo: m.generarLinkNuevo,
  leerAvisosDeSacado: m.leerAvisosDeSacado,
  leerGrupoDelLink: m.leerGrupoDelLink,
  leerMiGrupo: m.leerMiGrupo,
  sacarMiembro: m.sacarMiembro,
  salirDelGrupo: m.salirDelGrupo,
  usarLink: m.usarLink,
}))
vi.mock('../../src/adapters/recetas', () => ({
  alCambiarLasRecetas: m.alCambiarLasRecetas,
  borrarReceta: vi.fn(),
  guardarReceta: vi.fn(),
  leerRecetas: m.leerRecetas,
}))
const c = vi.hoisted(() => ({
  leerTildes: vi.fn(),
  guardarTilde: vi.fn(),
  borrarTilde: vi.fn(),
  borrarTildesViejos: vi.fn(),
  leerLosDias: vi.fn(),
}))
vi.mock('../../src/adapters/compras', () => ({
  alCambiarLaLista: vi.fn(() => () => {}),
  leerTildes: c.leerTildes,
  guardarTilde: c.guardarTilde,
  borrarTilde: c.borrarTilde,
  borrarTildesViejos: c.borrarTildesViejos,
}))
vi.mock('../../src/adapters/reloj', () => ({ hoy: () => ({ anio: 2026, mes: 12, dia: 17 }) }))
vi.mock('../../src/adapters/calendario', () => ({
  alCambiarElCalendario: vi.fn(() => () => {}),
  leerElMes: vi.fn(async () => ({})),
  leerLosDias: c.leerLosDias,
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
vi.mock('../../src/adapters/navegador', () => ({
  alVolverALaApp: m.alVolverALaApp,
  copiarAlPortapapeles: m.copiarAlPortapapeles,
}))

const ana: Persona = { id: 'ana', nombre: 'Ana', foto: null }
const beto: Persona = { id: 'beto', nombre: 'Beto', foto: null }
const carla: Persona = { id: 'carla', nombre: 'Carla', foto: null }
const sesionAna = { personaId: 'ana' }
const sesionCarla = { personaId: 'carla' }

const grupo = (id: string, miembros: Persona[]): Grupo => ({ id, nombre: `Grupo ${id}`, codigo: `codigo-${id}`, miembros })

function diferido<T>() {
  let resolver!: (valor: T) => void
  let rechazar!: (error: unknown) => void
  const promesa = new Promise<T>((resolve, reject) => {
    resolver = resolve
    rechazar = reject
  })
  return { promesa, resolver, rechazar }
}

const vaciar = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

/** Una relectura: la lectura del grupo y la de los avisos las resuelve el test cuando quiere. */
function proximaRelectura() {
  const g = diferido<Grupo | null>()
  const a = diferido<string[]>()
  m.leerMiGrupo.mockImplementationOnce(() => g.promesa)
  m.leerAvisosDeSacado.mockImplementationOnce(() => a.promesa)
  return {
    responder(grupoLeido: Grupo | null, avisos: string[] = []) {
      g.resolver(grupoLeido)
      a.resolver(avisos)
    },
    fallar() {
      g.rechazar(new Error('sin conexión'))
      a.resolver([])
    },
  }
}

let estadoApp: typeof import('../../src/ui/estado.svelte')
let cuandoCambiaElGrupo: () => void
let cuandoCambiaLaSesion: (sesion: { personaId: string } | null) => void

async function iniciarCon(grupoInicial: Grupo) {
  m.leerMiGrupo.mockResolvedValueOnce(grupoInicial)
  m.leerAvisosDeSacado.mockResolvedValueOnce([])
  await estadoApp.iniciar()
}

beforeEach(async () => {
  vi.resetModules()
  vi.clearAllMocks()
  m.leerMiGrupo.mockReset()
  m.leerAvisosDeSacado.mockReset()
  m.leerAvisosDeSacado.mockResolvedValue([])
  m.descartarAvisos.mockResolvedValue(undefined)
  m.sesionActual.mockResolvedValue(sesionAna)
  m.cerrarSesion.mockResolvedValue(true)
  m.alCambiarLaSesion.mockImplementation((cb) => {
    cuandoCambiaLaSesion = cb
    return () => {}
  })
  m.alCambiarElGrupo.mockImplementation((alCambiar: () => void) => {
    cuandoCambiaElGrupo = alCambiar
    return () => {}
  })
  m.alVolverALaApp.mockReturnValue(() => {})
  m.leerRecetas.mockReset()
  m.leerRecetas.mockResolvedValue([])
  m.alCambiarLasRecetas.mockReset()
  m.alCambiarLasRecetas.mockReturnValue(() => {})
  for (const f of [m.crearGrupo, m.generarLinkNuevo, m.sacarMiembro, m.usarLink, m.leerGrupoDelLink, m.salirDelGrupo, m.copiarAlPortapapeles]) {
    f.mockReset()
    f.mockResolvedValue(undefined)
  }
  m.invitacionPendiente.mockReset()
  m.invitacionPendiente.mockReturnValue(null)
  estadoApp = await import('../../src/ui/estado.svelte')
})

describe('ui/estado: lecturas solapadas', () => {
  it('si la relectura vieja responde última, queda el grupo de la más nueva', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    const vieja = proximaRelectura()
    cuandoCambiaElGrupo()
    const nueva = proximaRelectura()
    cuandoCambiaElGrupo()

    nueva.responder(grupo('nuevo', [ana]))
    await vaciar()
    vieja.responder(grupo('viejo', [ana, beto, carla]))
    await vaciar()

    expect(estadoApp.estado.grupo?.id).toBe('nuevo')
  })

  it('si la vieja responde última, el aviso de sacado se muestra igual y los avisos se descartan', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    const vieja = proximaRelectura()
    cuandoCambiaElGrupo()
    const nueva = proximaRelectura()
    cuandoCambiaElGrupo()

    nueva.responder(grupo('nuevo', [ana]))
    await vaciar()
    expect(m.descartarAvisos).toHaveBeenCalledTimes(1) // el de iniciar
    vieja.responder(null, ['Grupo 0'])
    await vaciar()

    expect(estadoApp.estado.aviso).toBe(avisoDeSacado('Grupo 0'))
    expect(m.descartarAvisos).toHaveBeenCalledTimes(2)
    expect(estadoApp.estado.grupo?.id).toBe('nuevo')
  })

  it('una acción con la relectura superada espera a la más nueva antes de decidir', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    estadoApp.pedirSalir()
    expect(estadoApp.estado.pendiente?.confirmacion.avisoDeBorrado).toBeNull()

    const delConfirmar = proximaRelectura()
    const confirmando = estadoApp.confirmar()
    const masNueva = proximaRelectura()
    cuandoCambiaElGrupo()

    delConfirmar.responder(grupo('0', [ana, beto]))
    await vaciar()
    expect(m.salirDelGrupo).not.toHaveBeenCalled()

    masNueva.responder(grupo('0', [ana]))
    await confirmando

    expect(m.salirDelGrupo).not.toHaveBeenCalled()
    expect(estadoApp.estado.pendiente?.tipo).toBe('salir')
    expect(estadoApp.estado.pendiente?.confirmacion.avisoDeBorrado).not.toBeNull()
    expect(estadoApp.estado.ocupado).toBe(false)
  })
})

describe('ui/estado: relectura que falla', () => {
  it('deja lo que había y la siguiente funciona', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    const fallida = proximaRelectura()
    cuandoCambiaElGrupo()
    fallida.fallar()
    await vaciar()

    expect(estadoApp.estado.grupo?.id).toBe('0')
    expect(estadoApp.estado.aviso).toBeNull()

    const siguiente = proximaRelectura()
    cuandoCambiaElGrupo()
    siguiente.responder(grupo('1', [ana]))
    await vaciar()

    expect(estadoApp.estado.grupo?.id).toBe('1')
  })
})

describe('ui/estado: la sesión cambia con una relectura en curso', () => {
  it('si se cierra la sesión, la respuesta tardía no deja el grupo anterior', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    const enCurso = proximaRelectura()
    cuandoCambiaElGrupo()

    cuandoCambiaLaSesion(null)
    await vaciar()
    expect(estadoApp.estado.grupo).toBeNull()

    enCurso.responder(grupo('0', [ana, beto]))
    await vaciar()

    expect(estadoApp.estado.sesion).toBeNull()
    expect(estadoApp.estado.grupo).toBeNull()
  })

  it('si entra otra persona, la respuesta tardía de la anterior no pisa su grupo', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    const enCurso = proximaRelectura()
    cuandoCambiaElGrupo()

    m.leerMiGrupo.mockResolvedValueOnce(grupo('carla', [carla]))
    cuandoCambiaLaSesion(sesionCarla)
    await vaciar()
    expect(estadoApp.estado.grupo?.id).toBe('carla')

    enCurso.responder(grupo('0', [ana, beto]))
    await vaciar()

    expect(estadoApp.estado.sesion?.personaId).toBe('carla')
    expect(estadoApp.estado.grupo?.id).toBe('carla')
  })

  it('la respuesta tardía de la sesión anterior no muestra su aviso de sacado ni descarta los avisos de la nueva', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    const enCurso = proximaRelectura()
    cuandoCambiaElGrupo()

    m.leerMiGrupo.mockResolvedValueOnce(grupo('carla', [carla]))
    cuandoCambiaLaSesion(sesionCarla)
    await vaciar()
    const descartadosAntes = m.descartarAvisos.mock.calls.length

    enCurso.responder(null, ['Grupo 0'])
    await vaciar()

    expect(estadoApp.estado.aviso).toBeNull()
    expect(m.descartarAvisos).toHaveBeenCalledTimes(descartadosAntes)
    expect(estadoApp.estado.grupo?.id).toBe('carla')
  })

  it('la pregunta de Ana desaparece al entrar Carla, y la respuesta tardía no borra la de Carla', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    estadoApp.pedirSalir()
    const preguntaDeAna = estadoApp.estado.pendiente
    expect(preguntaDeAna).not.toBeNull()
    const enCurso = proximaRelectura()
    cuandoCambiaElGrupo()

    m.leerMiGrupo.mockResolvedValueOnce(grupo('carla', [carla, beto]))
    cuandoCambiaLaSesion(sesionCarla)
    expect(estadoApp.estado.pendiente).toBeNull()
    await vaciar()
    expect(estadoApp.estado.pendiente).toBeNull()

    estadoApp.pedirSalir()
    const preguntaDeCarla = estadoApp.estado.pendiente
    expect(preguntaDeCarla).not.toBeNull()
    expect(preguntaDeCarla).not.toBe(preguntaDeAna)

    enCurso.responder(null)
    await vaciar()

    expect(estadoApp.estado.pendiente).toBe(preguntaDeCarla)
  })

  it('al cerrar la sesión con cerrarSesion, la respuesta tardía no deja grupo ni aviso ni descarta avisos', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    const enCurso = proximaRelectura()
    cuandoCambiaElGrupo()

    await estadoApp.cerrarSesion()
    const descartadosAntes = m.descartarAvisos.mock.calls.length
    enCurso.responder(null, ['Grupo 0'])
    await vaciar()

    expect(estadoApp.estado.grupo).toBeNull()
    expect(estadoApp.estado.aviso).toBeNull()
    expect(m.descartarAvisos).toHaveBeenCalledTimes(descartadosAntes)
  })

  it('un refresco del token de la misma persona no invalida la relectura en curso', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    const enCurso = proximaRelectura()
    cuandoCambiaElGrupo()

    cuandoCambiaLaSesion(sesionAna)
    await vaciar()
    enCurso.responder(grupo('1', [ana]))
    await vaciar()

    expect(estadoApp.estado.grupo?.id).toBe('1')
  })
})

describe('ui/estado: la sesión cambia durante la lectura inicial', () => {
  async function iniciarSinResponder() {
    const g = diferido<Grupo | null>()
    m.leerMiGrupo.mockImplementationOnce(() => g.promesa)
    m.leerAvisosDeSacado.mockResolvedValueOnce([])
    void estadoApp.iniciar()
    await vaciar()
    return g
  }

  it('si entra otra persona, la lectura inicial tardía no escribe, no escucha y no apaga cargando', async () => {
    const delaAna = await iniciarSinResponder()
    const delaCarla = diferido<Grupo | null>()
    m.leerMiGrupo.mockImplementationOnce(() => delaCarla.promesa)
    cuandoCambiaLaSesion(sesionCarla)
    await vaciar()

    delaAna.resolver(grupo('0', [ana, beto]))
    await vaciar()

    expect(estadoApp.estado.grupo).toBeNull()
    expect(estadoApp.estado.cargando).toBe(true)
    expect(m.alCambiarElGrupo).not.toHaveBeenCalled()
    expect(m.descartarAvisos).not.toHaveBeenCalled()

    delaCarla.resolver(grupo('carla', [carla]))
    await vaciar()

    expect(estadoApp.estado.grupo?.id).toBe('carla')
    expect(estadoApp.estado.cargando).toBe(false)
    expect(m.alCambiarElGrupo).toHaveBeenCalledTimes(1)
    expect(m.descartarAvisos).toHaveBeenCalledTimes(1)
  })

  it('si se cierra la sesión, la lectura inicial tardía no escribe ni escucha', async () => {
    const delaAna = await iniciarSinResponder()
    cuandoCambiaLaSesion(null)
    await vaciar()

    delaAna.resolver(grupo('0', [ana, beto]))
    await vaciar()

    expect(estadoApp.estado.sesion).toBeNull()
    expect(estadoApp.estado.grupo).toBeNull()
    expect(m.alCambiarElGrupo).not.toHaveBeenCalled()
    expect(m.descartarAvisos).not.toHaveBeenCalled()
  })
})

describe('ui/estado: la sesión pasa directo de una persona a otra', () => {
  it('mientras Carla lee no queda el grupo, la pregunta ni el aviso de Ana, y se deja de escuchar', async () => {
    const dejar = vi.fn()
    m.alCambiarElGrupo.mockImplementation((alCambiar: () => void) => {
      cuandoCambiaElGrupo = alCambiar
      return dejar
    })
    await iniciarCon(grupo('0', [ana, beto]))
    estadoApp.pedirSalir()
    estadoApp.estado.aviso = 'aviso de Ana'
    estadoApp.estado.mensaje = 'mensaje de Ana'

    const delaCarla = diferido<Grupo | null>()
    m.leerMiGrupo.mockImplementationOnce(() => delaCarla.promesa)
    cuandoCambiaLaSesion(sesionCarla)
    await vaciar()

    expect(estadoApp.estado.grupo).toBeNull()
    expect(estadoApp.estado.pendiente).toBeNull()
    expect(estadoApp.estado.aviso).toBeNull()
    expect(estadoApp.estado.mensaje).toBeNull()
    expect(estadoApp.estado.cargando).toBe(true)
    expect(dejar).toHaveBeenCalled()
  })

  it('si la lectura de Carla falla, no hay grupo, hay aviso de acción fallida y no se queda cargando', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    m.leerMiGrupo.mockRejectedValueOnce(new Error('sin conexión'))
    cuandoCambiaLaSesion(sesionCarla)
    await vaciar()

    expect(estadoApp.estado.grupo).toBeNull()
    expect(estadoApp.estado.aviso).toBe(ACCION_FALLIDA)
    expect(estadoApp.estado.cargando).toBe(false)
  })
})

describe('ui/estado: los últimos huecos de la sesión que se va', () => {
  async function iniciarSinResponder() {
    const g = diferido<Grupo | null>()
    m.leerMiGrupo.mockImplementationOnce(() => g.promesa)
    m.leerAvisosDeSacado.mockResolvedValueOnce([])
    void estadoApp.iniciar()
    await vaciar()
    return g
  }

  it('si la sesión se cierra mientras se descartan los avisos, no se empieza a escuchar', async () => {
    const descarte = diferido<void>()
    m.descartarAvisos.mockImplementationOnce(() => descarte.promesa)
    const delaAna = await iniciarSinResponder()
    delaAna.resolver(grupo('0', [ana, beto]))
    await vaciar()
    expect(m.descartarAvisos).toHaveBeenCalledTimes(1)

    cuandoCambiaLaSesion(null)
    await vaciar()
    descarte.resolver()
    await vaciar()

    expect(m.alCambiarElGrupo).not.toHaveBeenCalled()
    expect(estadoApp.estado.grupo).toBeNull()
  })

  it('si la lectura inicial falla después de cerrar la sesión, no queda aviso de error', async () => {
    const delaAna = await iniciarSinResponder()
    cuandoCambiaLaSesion(null)
    await vaciar()

    delaAna.rechazar(new Error('sin conexión'))
    await vaciar()

    expect(estadoApp.estado.aviso).toBeNull()
  })

  it('sin sesión al empezar, termina de cargar', async () => {
    m.sesionActual.mockResolvedValue(null)
    await estadoApp.iniciar()

    expect(estadoApp.estado.sesion).toBeNull()
    expect(estadoApp.estado.cargando).toBe(false)
  })

  it('cerrar la sesión dos veces deja de escuchar una sola vez', async () => {
    const dejar = vi.fn()
    m.alCambiarElGrupo.mockImplementation((alCambiar: () => void) => {
      cuandoCambiaElGrupo = alCambiar
      return dejar
    })
    await iniciarCon(grupo('0', [ana, beto]))
    cuandoCambiaLaSesion(null)
    await vaciar()
    cuandoCambiaLaSesion(null)
    await vaciar()

    expect(dejar).toHaveBeenCalledTimes(1)
  })
})

/** Una relectura que responde de inmediato. */
function relecturaCon(grupoLeido: Grupo | null, avisos: string[] = []) {
  m.leerMiGrupo.mockResolvedValueOnce(grupoLeido)
  m.leerAvisosDeSacado.mockResolvedValueOnce(avisos)
}

async function refrescarCon(grupoLeido: Grupo | null, avisos: string[] = []) {
  relecturaCon(grupoLeido, avisos)
  cuandoCambiaElGrupo()
  await vaciar()
}

describe('ui/estado: valores iniciales y derivados', () => {
  it('antes de iniciar: cargando, sin sesión ni grupo, y nada en curso', () => {
    const e = estadoApp.estado
    expect(e).toMatchObject({
      cargando: true,
      sesion: null,
      grupo: null,
      pendiente: null,
      avisoDeEntrada: null,
      aviso: null,
      mensaje: null,
      ocupado: false,
      creando: false,
      errorDeNombre: null,
      linkCopiado: false,
    })
  })

  it('la pantalla y el link salen de la sesión y el grupo', async () => {
    expect(estadoApp.pantalla()).toBe('entrada')
    expect(estadoApp.link()).toBeNull()
    await iniciarCon(grupo('0', [ana]))
    // S1: quien tiene grupo, al abrir la app, ve la pestaña Calendario.
    expect(estadoApp.pantalla()).toBe('calendario')
    expect(estadoApp.link()).toBe('https://app/#/codigo-0')
    await refrescarCon(null)
    expect(estadoApp.pantalla()).toBe('sin-grupo')
    expect(estadoApp.link()).toBeNull()
  })
})

describe('ui/estado: pestañas Calendario, Recetas y Compras y pantalla del grupo (S1)', () => {
  it('la pestaña Compras se abre desde la barra y se sigue viendo Calendario al abrir la app', async () => {
    await iniciarCon(grupo('0', [ana]))
    expect(estadoApp.pantalla()).toBe('calendario')
    estadoApp.verLaPestana('compras')
    expect(estadoApp.pantalla()).toBe('compras')
    estadoApp.verElGrupo()
    expect(estadoApp.pantalla()).toBe('grupo')
    estadoApp.verLaPestana('compras')
    expect(estadoApp.pantalla()).toBe('compras')
  })

  it('la pantalla del grupo se abre desde el encabezado y se vuelve a una pestaña desde la barra', async () => {
    await iniciarCon(grupo('0', [ana]))
    expect(estadoApp.pantalla()).toBe('calendario')
    estadoApp.verElGrupo()
    expect(estadoApp.pantalla()).toBe('grupo')
    estadoApp.verLaPestana('recetas')
    expect(estadoApp.pantalla()).toBe('recetas')
    estadoApp.verLaPestana('calendario')
    expect(estadoApp.pantalla()).toBe('calendario')
    estadoApp.verElGrupo()
    estadoApp.verLasRecetas()
    expect(estadoApp.pantalla()).toBe('recetas')
  })

  it('después de crear un grupo se ve la pantalla del grupo', async () => {
    m.sesionActual.mockResolvedValue(sesionAna)
    m.leerMiGrupo.mockResolvedValueOnce(null)
    m.leerAvisosDeSacado.mockResolvedValueOnce([])
    await estadoApp.iniciar()
    expect(estadoApp.pantalla()).toBe('sin-grupo')
    relecturaCon(grupo('0', [ana]))
    await estadoApp.crearGrupo('Casa')
    expect(estadoApp.pantalla()).toBe('grupo')
  })

  it('después de unirse con un link se ve la pantalla del grupo', async () => {
    m.invitacionPendiente.mockReturnValue('abc')
    m.leerMiGrupo.mockResolvedValueOnce(null)
    m.leerAvisosDeSacado.mockResolvedValueOnce([])
    m.leerGrupoDelLink.mockResolvedValue({ id: '1', nombre: 'Grupo 1' })
    m.usarLink.mockResolvedValue('unido')
    relecturaCon(grupo('1', [ana]))
    await estadoApp.iniciar()
    expect(estadoApp.pantalla()).toBe('grupo')
  })

  it('al abrir con el link del propio grupo se ve la pestaña Calendario', async () => {
    m.invitacionPendiente.mockReturnValue('abc')
    m.leerGrupoDelLink.mockResolvedValue({ id: '0', nombre: 'Grupo 0' })
    await iniciarCon(grupo('0', [ana]))
    expect(estadoApp.pantalla()).toBe('calendario')
  })

  it('una pregunta pendiente se contesta en la pantalla del grupo', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    estadoApp.pedirSalir()
    expect(estadoApp.pantalla()).toBe('grupo')
  })

  it('al cerrar la sesión vuelve a abrir en Calendario', async () => {
    await iniciarCon(grupo('0', [ana]))
    estadoApp.verElGrupo()
    await estadoApp.cerrarSesion()
    expect(estadoApp.pantalla()).toBe('entrada')
    expect(estadoApp.estado.vista).toBe('calendario')
  })

  it('lee las recetas del grupo y las vuelve a leer al cambiar o al volver a la app', async () => {
    await iniciarCon(grupo('0', [ana]))
    await vaciar()
    expect(m.leerRecetas).toHaveBeenCalledTimes(1)
    await refrescarCon(grupo('0', [ana]))
    expect(m.leerRecetas).toHaveBeenCalledTimes(2)
  })

  it('no lee recetas sin grupo', async () => {
    m.leerMiGrupo.mockResolvedValueOnce(null)
    m.leerAvisosDeSacado.mockResolvedValueOnce([])
    await estadoApp.iniciar()
    await vaciar()
    expect(m.leerRecetas).not.toHaveBeenCalled()
  })
})

describe('ui/estado: relectura y preguntas en pantalla', () => {
  it('si el grupo desaparece se va la pregunta de salir o de sacar, pero no la de cambiar', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    estadoApp.pedirSalir()
    await refrescarCon(null)
    expect(estadoApp.estado.pendiente).toBeNull()

    await refrescarCon(grupo('0', [ana, beto]))
    estadoApp.pedirSacar(beto)
    await refrescarCon(null)
    expect(estadoApp.estado.pendiente).toBeNull()
  })

  it('si el grupo sigue, la pregunta sigue; sin pregunta, el grupo nulo no falla y avisos descartados', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    estadoApp.pedirSalir()
    await refrescarCon(grupo('0', [ana, beto]))
    expect(estadoApp.estado.pendiente?.tipo).toBe('salir')

    estadoApp.cancelar()
    await refrescarCon(grupo('0', [ana, beto]), ['Grupo 0'])
    expect(m.descartarAvisos).toHaveBeenCalledTimes(2)
    expect(estadoApp.estado.aviso).toBeNull()
  })

  it('la pregunta de cambiar de grupo sobrevive a una relectura sin grupo', async () => {
    m.invitacionPendiente.mockReturnValue('abc')
    m.leerGrupoDelLink.mockResolvedValue({ id: 'otro', nombre: 'Otro' })
    await iniciarCon(grupo('0', [ana, beto]))
    expect(estadoApp.estado.pendiente?.tipo).toBe('cambiar')
    await refrescarCon(null)
    expect(estadoApp.estado.pendiente?.tipo).toBe('cambiar')
  })

  it('el aviso de sacado solo se muestra si no queda grupo y se pidió mostrarlo', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    m.leerMiGrupo.mockResolvedValueOnce(grupo('1', [ana])).mockResolvedValueOnce(grupo('1', [ana]))
    m.leerAvisosDeSacado.mockResolvedValueOnce(['Grupo 0'])
    cuandoCambiaElGrupo()
    await vaciar()
    expect(estadoApp.estado.grupo?.id).toBe('1')
    expect(estadoApp.estado.aviso).toBeNull()
    expect(m.descartarAvisos).toHaveBeenCalledTimes(2)
    await refrescarCon(null, ['Grupo 1'])
    expect(estadoApp.estado.aviso).toBe(avisoDeSacado('Grupo 1'))
  })

  it('si la sacada cae entre las dos lecturas y llega el aviso con el grupo de antes, se relee el grupo y el aviso se muestra', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    m.leerMiGrupo.mockResolvedValueOnce(grupo('0', [ana, beto])).mockResolvedValueOnce(null)
    m.leerAvisosDeSacado.mockResolvedValueOnce(['Grupo 0'])
    cuandoCambiaElGrupo()
    await vaciar()
    expect(estadoApp.estado.aviso).toBe(avisoDeSacado('Grupo 0'))
    expect(estadoApp.estado.grupo).toBeNull()
    expect(m.descartarAvisos).toHaveBeenCalledTimes(2)
  })

  it('si la sacada cae entre las dos lecturas y ya no hay grupo pero falta el aviso, se releen los avisos y se muestra', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    m.leerMiGrupo.mockResolvedValueOnce(null)
    m.leerAvisosDeSacado.mockResolvedValueOnce([]).mockResolvedValueOnce(['Grupo 0'])
    cuandoCambiaElGrupo()
    await vaciar()
    expect(estadoApp.estado.aviso).toBe(avisoDeSacado('Grupo 0'))
    expect(estadoApp.estado.grupo).toBeNull()
    expect(m.descartarAvisos).toHaveBeenCalledTimes(2)
  })

  it('sin sacada de por medio no se lee nada dos veces', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    m.leerMiGrupo.mockClear()
    m.leerAvisosDeSacado.mockClear()
    await refrescarCon(grupo('0', [ana, beto]))
    await refrescarCon(null, ['Grupo 0'])
    await refrescarCon(null)
    expect(m.leerMiGrupo).toHaveBeenCalledTimes(3)
    expect(m.leerAvisosDeSacado).toHaveBeenCalledTimes(3)
  })

  it('se muestra el aviso del último de varios', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    await refrescarCon(null, ['Primero', 'Ultimo'])
    expect(estadoApp.estado.aviso).toBe(avisoDeSacado('Ultimo'))
  })
})

describe('ui/estado: las acciones no muestran el aviso de sacado', () => {
  const conAviso = () => relecturaCon(null, ['Grupo 0'])

  it('crear grupo', async () => {
    await iniciarCon(grupo('0', [ana]))
    conAviso()
    await estadoApp.crearGrupo('Nuevo')
    expect(m.crearGrupo).toHaveBeenCalledWith('Nuevo')
    expect(m.descartarAvisos).toHaveBeenCalledTimes(2)
    expect(estadoApp.estado.aviso).toBeNull()
  })

  it('nuevo link', async () => {
    await iniciarCon(grupo('0', [ana]))
    conAviso()
    await estadoApp.nuevoLink()
    expect(m.generarLinkNuevo).toHaveBeenCalledTimes(1)
    expect(m.descartarAvisos).toHaveBeenCalledTimes(2)
    expect(estadoApp.estado.aviso).toBeNull()
  })

  it('confirmar sacar', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    estadoApp.pedirSacar(beto)
    conAviso()
    await estadoApp.confirmar()
    expect(m.sacarMiembro).toHaveBeenCalledWith('beto')
    expect(m.descartarAvisos).toHaveBeenCalledTimes(2)
    expect(estadoApp.estado.aviso).toBeNull()
    expect(estadoApp.estado.pendiente).toBeNull()
  })

  it('confirmar salir, en la lectura previa y en la posterior', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    estadoApp.pedirSalir()
    relecturaCon(grupo('0', [ana, beto]), ['Otro'])
    m.leerMiGrupo.mockResolvedValueOnce(grupo('0', [ana, beto])) // con grupo y aviso, el grupo se relee
    conAviso()
    m.salirDelGrupo.mockResolvedValue('salio')
    await estadoApp.confirmar()
    expect(m.salirDelGrupo).toHaveBeenCalledWith(false)
    expect(m.descartarAvisos).toHaveBeenCalledTimes(3)
    expect(estadoApp.estado.aviso).toBeNull()
  })

  it('confirmar cambiar de grupo', async () => {
    m.invitacionPendiente.mockReturnValue('abc')
    m.leerGrupoDelLink.mockResolvedValue({ id: 'otro', nombre: 'Otro' })
    m.usarLink.mockResolvedValue('cambiado')
    await iniciarCon(grupo('0', [ana, beto]))
    relecturaCon(grupo('0', [ana, beto]))
    conAviso()
    await estadoApp.confirmar()
    expect(m.usarLink).toHaveBeenCalledWith('abc', false)
    expect(estadoApp.estado.aviso).toBeNull()
    expect(m.descartarInvitacion).toHaveBeenCalledTimes(1)
  })
})

describe('ui/estado: confirmar salir', () => {
  it('sin pregunta en pantalla no hace nada', async () => {
    await iniciarCon(grupo('0', [ana]))
    await expect(estadoApp.confirmar()).resolves.toBeUndefined()
    expect(m.leerMiGrupo).toHaveBeenCalledTimes(1)
    expect(estadoApp.estado.aviso).toBeNull()
  })

  it('si la base dice que hay que preguntar y el grupo sigue, vuelve a preguntar con el aviso de borrado', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    estadoApp.pedirSalir()
    relecturaCon(grupo('0', [ana, beto]))
    m.salirDelGrupo.mockResolvedValue('preguntar')
    relecturaCon(grupo('0', [ana]))
    await estadoApp.confirmar()
    expect(estadoApp.estado.pendiente?.tipo).toBe('salir')
    expect(estadoApp.estado.pendiente?.confirmacion.avisoDeBorrado).not.toBeNull()
    expect(estadoApp.estado.aviso).toBeNull()
  })

  it('si la base dice que hay que preguntar pero ya no hay grupo, no queda pregunta ni error', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    estadoApp.pedirSalir()
    relecturaCon(grupo('0', [ana, beto]))
    m.salirDelGrupo.mockResolvedValue('preguntar')
    relecturaCon(null)
    await estadoApp.confirmar()
    expect(estadoApp.estado.pendiente).toBeNull()
    expect(estadoApp.estado.aviso).toBeNull()
  })

  it('si salió, no vuelve a preguntar aunque la relectura todavía muestre un grupo', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    estadoApp.pedirSalir()
    relecturaCon(grupo('0', [ana, beto]))
    m.salirDelGrupo.mockResolvedValue('salio')
    relecturaCon(grupo('0', [ana, beto]))
    await estadoApp.confirmar()
    expect(estadoApp.estado.pendiente).toBeNull()
  })

  it('pedir salir sin grupo no hace nada', async () => {
    await iniciarCon(null as unknown as Grupo)
    estadoApp.pedirSalir()
    expect(estadoApp.estado.pendiente).toBeNull()
    expect(estadoApp.estado.aviso).toBeNull()
  })
})

describe('ui/estado: confirmar salir cuando el grupo ya no está', () => {
  it('no sale, no queda pregunta y no se muestra el aviso de sacado', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    estadoApp.pedirSalir()
    relecturaCon(null, ['Grupo 0'])
    await estadoApp.confirmar()
    expect(m.salirDelGrupo).not.toHaveBeenCalled()
    expect(estadoApp.estado.pendiente).toBeNull()
    expect(estadoApp.estado.aviso).toBeNull()
  })
})

describe('ui/estado: invitación pendiente', () => {
  it('sin invitación no consulta ningún link', async () => {
    await iniciarCon(grupo('0', [ana]))
    expect(m.leerGrupoDelLink).not.toHaveBeenCalled()
  })

  it('con invitación y sesión consulta el link', async () => {
    m.invitacionPendiente.mockReturnValue('abc')
    m.leerGrupoDelLink.mockResolvedValue({ id: '0', nombre: 'Grupo 0' })
    await iniciarCon(grupo('0', [ana]))
    expect(m.leerGrupoDelLink).toHaveBeenCalledWith('abc')
    expect(m.descartarInvitacion).toHaveBeenCalledTimes(1)
  })

  it('un link que no sirve se descarta y avisa', async () => {
    m.invitacionPendiente.mockReturnValue('abc')
    m.leerGrupoDelLink.mockResolvedValue(null)
    await iniciarCon(grupo('0', [ana]))
    expect(m.descartarInvitacion).toHaveBeenCalledTimes(1)
    expect(estadoApp.estado.mensaje).not.toBeNull()
  })

  it('si no tenía grupo se une con el link sin haber visto aviso, y relee sin mostrar aviso de sacado', async () => {
    m.invitacionPendiente.mockReturnValue('abc')
    m.leerGrupoDelLink.mockResolvedValue({ id: '1', nombre: 'Grupo 1' })
    m.usarLink.mockResolvedValue('unido')
    m.leerMiGrupo.mockResolvedValueOnce(null).mockResolvedValueOnce(null)
    m.leerAvisosDeSacado.mockResolvedValueOnce([]).mockResolvedValueOnce(['x'])
    await estadoApp.iniciar()
    expect(m.usarLink).toHaveBeenCalledWith('abc', false)
    expect(m.descartarInvitacion).toHaveBeenCalledTimes(1)
    expect(estadoApp.estado.aviso).toBeNull()
  })

  it('si la base pide preguntar, la invitación se conserva y se vuelve a resolver', async () => {
    m.invitacionPendiente.mockReturnValue('abc')
    m.leerGrupoDelLink.mockResolvedValue({ id: '1', nombre: 'Grupo 1' })
    m.usarLink.mockResolvedValue('preguntar')
    m.leerMiGrupo.mockResolvedValueOnce(null).mockResolvedValueOnce(grupo('0', [ana, beto]))
    await estadoApp.iniciar()
    expect(m.descartarInvitacion).not.toHaveBeenCalled()
    expect(m.leerGrupoDelLink).toHaveBeenCalledTimes(2)
    expect(estadoApp.estado.pendiente?.tipo).toBe('cambiar')
  })

  it('si la base dice que el link no sirve, se muestra el mensaje y se descarta', async () => {
    m.invitacionPendiente.mockReturnValue('abc')
    m.leerGrupoDelLink.mockResolvedValue({ id: '1', nombre: 'Grupo 1' })
    m.usarLink.mockResolvedValue('link-no-sirve')
    m.leerMiGrupo.mockResolvedValue(null)
    await estadoApp.iniciar()
    expect(estadoApp.estado.mensaje).not.toBeNull()
    expect(m.descartarInvitacion).toHaveBeenCalledTimes(1)
  })

  it('cancelar la pregunta de cambiar descarta la invitación; cancelar otra no', async () => {
    await iniciarCon(grupo('0', [ana, beto]))
    estadoApp.pedirSalir()
    estadoApp.cancelar()
    expect(estadoApp.estado.pendiente).toBeNull()
    expect(m.descartarInvitacion).not.toHaveBeenCalled()
  })

  it('cancelar la pregunta de cambiar de grupo descarta la invitación', async () => {
    m.invitacionPendiente.mockReturnValue('abc')
    m.leerGrupoDelLink.mockResolvedValue({ id: 'otro', nombre: 'Otro' })
    await iniciarCon(grupo('0', [ana, beto]))
    estadoApp.cancelar()
    expect(m.descartarInvitacion).toHaveBeenCalledTimes(1)
  })
})

describe('ui/estado: sesión', () => {
  it('cerrar y volver a entrar lee el grupo y no limpia el aviso en la primera entrada ni al salir', async () => {
    await iniciarCon(grupo('0', [ana]))
    estadoApp.estado.aviso = 'un aviso'
    cuandoCambiaLaSesion(null)
    await vaciar()
    expect(estadoApp.estado.aviso).toBe('un aviso')

    m.leerMiGrupo.mockResolvedValueOnce(grupo('9', [ana]))
    cuandoCambiaLaSesion(sesionAna)
    await vaciar()
    expect(estadoApp.estado.aviso).toBe('un aviso')
    expect(estadoApp.estado.grupo?.id).toBe('9')
    expect(estadoApp.estado.cargando).toBe(false)
  })

  it('el cambio directo de Ana a Carla lee el grupo de Carla', async () => {
    await iniciarCon(grupo('0', [ana]))
    m.leerMiGrupo.mockResolvedValueOnce(grupo('c', [carla]))
    cuandoCambiaLaSesion(sesionCarla)
    await vaciar()
    expect(estadoApp.estado.grupo?.id).toBe('c')
  })
})

describe('ui/estado: acciones', () => {
  it('mientras una acción está en curso, ocupado y se ignora otra', async () => {
    await iniciarCon(grupo('0', [ana]))
    const d = diferido<void>()
    m.generarLinkNuevo.mockImplementationOnce(() => d.promesa)
    const primera = estadoApp.nuevoLink()
    expect(estadoApp.estado.ocupado).toBe(true)
    await estadoApp.nuevoLink()
    expect(m.generarLinkNuevo).toHaveBeenCalledTimes(1)
    d.resolver()
    await primera
    expect(estadoApp.estado.ocupado).toBe(false)
  })

  it('crear grupo cierra el formulario; empezar y cancelar lo abren y cierran', async () => {
    await iniciarCon(null as unknown as Grupo)
    estadoApp.empezarACrear()
    expect(estadoApp.estado.creando).toBe(true)
    estadoApp.cancelarCrear()
    expect(estadoApp.estado.creando).toBe(false)
    estadoApp.empezarACrear()
    await estadoApp.crearGrupo('Casa')
    expect(estadoApp.estado.creando).toBe(false)
  })

  it('copiar el link: sin grupo no copia; con grupo marca copiado por dos segundos', async () => {
    vi.useFakeTimers()
    try {
      await estadoApp.copiarLink()
      expect(m.copiarAlPortapapeles).not.toHaveBeenCalled()
      await iniciarCon(grupo('0', [ana]))
      m.copiarAlPortapapeles.mockResolvedValue(true)
      await estadoApp.copiarLink()
      expect(m.copiarAlPortapapeles).toHaveBeenCalledWith('https://app/#/codigo-0')
      expect(estadoApp.estado.linkCopiado).toBe(true)
      await vi.advanceTimersByTimeAsync(2000)
      expect(estadoApp.estado.linkCopiado).toBe(false)
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('ui/compras', () => {
const tarta = {
  id: 'r1',
  nombre: 'Tarta',
  porciones: null,
  carbohidratosPorPorcion: null,
  nota: null,
  ingredientes: [
    { id: 'i1', nombre: 'Ajo', cantidad: null, unidad: null },
    { id: 'i2', nombre: 'Cebolla', cantidad: 300, unidad: 'g' },
  ],
}
const dias = { '2026-12-17': { ...DIA_VACIO, almuerzo: { recetas: ['r1'], personas: null } } }
const tildeDeAjo = { inicio: '2026-12-13', fin: '2026-12-19', item: '["ajo",""]', cantidad: '' }
const tildeDeCebolla = { inicio: '2026-12-13', fin: '2026-12-19', item: '["cebolla","g"]', cantidad: '300' }

let compras: typeof import('../../src/ui/compras.svelte')
let avisarQueCambioLaLista: () => void

beforeEach(async () => {
  c.leerTildes.mockReset().mockResolvedValue([])
  c.guardarTilde.mockReset()
  c.borrarTilde.mockReset()
  c.borrarTildesViejos.mockReset()
  c.leerLosDias.mockReset().mockResolvedValue(dias)
  m.leerRecetas.mockResolvedValue([tarta])
  compras = await import('../../src/ui/compras.svelte')
  ;({ avisarQueCambioLaLista } = await import('../../src/ui/cambios-de-la-lista'))
  const { recetasEstado } = await import('../../src/ui/recetas.svelte')
  recetasEstado.recetas = [tarta]
  recetasEstado.leidas = true
  // Lo que `estado` registra al iniciar: de quién es lo que se ve y en qué grupo está.
  m.sesionGuardada.mockReturnValue(sesionAna)
  const guardadoUi = await import('../../src/ui/guardado.svelte')
  guardadoUi.registrarLaFuente(() => ({ personaId: 'ana', grupo: grupo('g1', [ana]), recetas: [tarta], recetasLeidas: true }))
  compras.registrarLaSituacionDeLaSesion(() => ({ personaId: 'ana', grupoId: 'g1' }))
  compras.usarElGrupoDeLasCompras('g1')
  await compras.releerLasCompras()
})

describe('ui/compras: el rango', () => {
  it('al abrir se ve «Esta semana» y se recuerda lo que se eligió hasta que se cambia de grupo', () => {
    expect(compras.comprasEstado.opcion).toBe('esta-semana')
    compras.elegirElRango('este-mes')
    expect(compras.comprasEstado.opcion).toBe('este-mes')
    compras.usarElGrupoDeLasCompras(null)
    compras.usarElGrupoDeLasCompras('g2')
    expect(compras.comprasEstado.opcion).toBe('esta-semana')
  })

  it('«Elegir fechas» arranca con el rango que se veía y pide las dos fechas', () => {
    compras.elegirElRango('elegir-fechas')
    expect(compras.comprasEstado.inicio).toBe('2026-12-13')
    expect(compras.comprasEstado.fin).toBe('2026-12-19')
    compras.escribirLaFecha('fin', '')
    expect(compras.rangoElegido().tipo).toBe('incompleto')
    compras.escribirLaFecha('inicio', '2026-12-18')
    compras.escribirLaFecha('fin', '2026-12-17')
    expect(compras.rangoElegido()).toEqual({ tipo: 'error', error: 'La fecha de fin no puede ser anterior a la de inicio.' })
  })

  it('la lista llega cuando se leyeron los días del rango', async () => {
    compras.elegirElRango('este-mes')
    expect(compras.listaDeCompras()).toBeNull()
    await compras.releerLasCompras()
    expect(c.leerLosDias).toHaveBeenLastCalledWith('2026-12-01', '2026-12-31')
  })
})

describe('ui/compras: tildar y destildar', () => {
  async function ajo() {
    const { rango, lineas } = compras.listaDeCompras() ?? (() => { throw new Error('sin lista') })()
    return { rango, ajo: lineas.find((l) => l.item.nombre === 'Ajo')!.item }
  }
  const tildadoEnPantalla = () => compras.listaDeCompras()!.lineas.find((l) => l.item.nombre === 'Ajo')!.tildado

  it('se ve enseguida, se manda con el grupo en el que se hizo y no queda pendiente', async () => {
    const { rango, ajo: item } = await ajo()
    c.leerTildes.mockResolvedValue([tildeDeAjo])
    await compras.cambiarElTilde(rango, item, true)
    expect(c.guardarTilde).toHaveBeenCalledWith(tildeDeAjo, 'g1')
    const { guardado } = await import('../../src/ui/guardado.svelte')
    expect(guardado.pendientes).toEqual([])
    expect(tildadoEnPantalla()).toBe(true)
    c.leerTildes.mockResolvedValue([])
    await compras.cambiarElTilde(rango, item, false)
    expect(c.borrarTilde).toHaveBeenCalledWith({ inicio: tildeDeAjo.inicio, fin: tildeDeAjo.fin, item: tildeDeAjo.item, cantidad: '' }, 'g1')
    expect(tildadoEnPantalla()).toBe(false)
  })

  it('si el tilde llega y es rechazado, avisa y el ítem vuelve a como estaba', async () => {
    const { rango, ajo: item } = await ajo()
    c.guardarTilde.mockRejectedValueOnce(new Error('rechazado'))
    await compras.cambiarElTilde(rango, item, true)
    expect(compras.comprasEstado.aviso).toBe(ACCION_FALLIDA)
    expect(tildadoEnPantalla()).toBe(false)
    const { guardado } = await import('../../src/ui/guardado.svelte')
    expect(guardado.pendientes).toEqual([])
  })

  it('si no llegó por la red no avisa, se ve tildado y queda pendiente hasta que se pueda mandar', async () => {
    const { ErrorDeRed } = await import('../../src/adapters/errores')
    const { rango, ajo: item } = await ajo()
    c.guardarTilde.mockRejectedValueOnce(new ErrorDeRed('sin red'))
    await compras.cambiarElTilde(rango, item, true)
    expect(compras.comprasEstado.aviso).toBeNull()
    expect(tildadoEnPantalla()).toBe(true)
    const { conexionEstado } = await import('../../src/ui/conexion.svelte')
    expect(conexionEstado.lecturaFallidaPorLaRed).toBe(false)
    // Vuelve la conexión: se manda lo pendiente, una sola vez.
    c.leerTildes.mockResolvedValue([tildeDeAjo])
    await compras.mandarLosPendientes()
    expect(c.guardarTilde).toHaveBeenCalledTimes(2)
    const { guardado } = await import('../../src/ui/guardado.svelte')
    expect(guardado.pendientes).toEqual([])
    expect(tildadoEnPantalla()).toBe(true)
  })

  it('sin conexión se tilda y se destilda sin mandar nada, y de cada ítem solo queda lo último', async () => {
    const { conexionEstado } = await import('../../src/ui/conexion.svelte')
    const { guardado } = await import('../../src/ui/guardado.svelte')
    conexionEstado.dispositivoSinConexion = true
    const { rango, ajo: item } = await ajo()
    await compras.cambiarElTilde(rango, item, true)
    expect(tildadoEnPantalla()).toBe(true)
    await compras.cambiarElTilde(rango, item, false)
    expect(tildadoEnPantalla()).toBe(false)
    expect(guardado.pendientes).toEqual([{ accion: 'destildar', ...tildeDeAjo }])
    expect(c.guardarTilde).not.toHaveBeenCalled()
    expect(c.borrarTilde).not.toHaveBeenCalled()
  })

  it('un tilde que se toca mientras se mandan otros no se pierde', async () => {
    const { guardado } = await import('../../src/ui/guardado.svelte')
    const { rango, lineas } = compras.listaDeCompras()!
    const [ajoItem, cebolla] = [lineas.find((l) => l.item.nombre === 'Ajo')!.item, lineas.find((l) => l.item.nombre === 'Cebolla')!.item]
    const enVuelo = diferido<void>()
    c.guardarTilde.mockImplementationOnce(() => enVuelo.promesa)
    const primero = compras.cambiarElTilde(rango, ajoItem, true)
    await vaciar()
    // Mientras el de Ajo está en vuelo, se toca Cebolla.
    await compras.cambiarElTilde(rango, cebolla, true)
    expect(guardado.pendientes.map((p) => p.item)).toEqual([tildeDeAjo.item, tildeDeCebolla.item])
    enVuelo.resolver()
    await primero
    await vi.waitFor(() => expect(c.guardarTilde).toHaveBeenCalledTimes(2))
    expect(c.guardarTilde).toHaveBeenLastCalledWith(tildeDeCebolla, 'g1')
    await vi.waitFor(() => expect(guardado.pendientes).toEqual([]))
  })

  it('un envío en vuelo no deja que una lectura lo haga parpadear', async () => {
    const { rango, ajo: item } = await ajo()
    const enVuelo = diferido<void>()
    c.guardarTilde.mockImplementationOnce(() => enVuelo.promesa)
    const tocar = compras.cambiarElTilde(rango, item, true)
    await vaciar()
    c.leerTildes.mockResolvedValue([])
    await compras.releerLasCompras()
    expect(tildadoEnPantalla()).toBe(true)
    c.leerTildes.mockResolvedValue([tildeDeAjo])
    enVuelo.resolver()
    await tocar
    expect(tildadoEnPantalla()).toBe(true)
  })

  it('un tilde rechazado se descarta con el aviso y los demás pendientes se siguen mandando', async () => {
    const { conexionEstado } = await import('../../src/ui/conexion.svelte')
    const { guardado } = await import('../../src/ui/guardado.svelte')
    conexionEstado.dispositivoSinConexion = true
    const { rango, lineas } = compras.listaDeCompras()!
    for (const nombre of ['Ajo', 'Cebolla']) await compras.cambiarElTilde(rango, lineas.find((l) => l.item.nombre === nombre)!.item, true)
    expect(guardado.pendientes).toHaveLength(2)
    conexionEstado.dispositivoSinConexion = false
    c.guardarTilde.mockRejectedValueOnce(new Error('rechazado'))
    await compras.mandarLosPendientes()
    expect(c.guardarTilde).toHaveBeenCalledTimes(2)
    expect(c.guardarTilde).toHaveBeenLastCalledWith(tildeDeCebolla, 'g1')
    expect(compras.comprasEstado.aviso).toBe(ACCION_FALLIDA)
    expect(guardado.pendientes).toEqual([])
  })

  it('varios rechazados seguidos dan el mismo aviso', async () => {
    const { conexionEstado } = await import('../../src/ui/conexion.svelte')
    conexionEstado.dispositivoSinConexion = true
    const { rango, lineas } = compras.listaDeCompras()!
    for (const nombre of ['Ajo', 'Cebolla']) await compras.cambiarElTilde(rango, lineas.find((l) => l.item.nombre === nombre)!.item, true)
    conexionEstado.dispositivoSinConexion = false
    c.guardarTilde.mockRejectedValue(new Error('rechazado'))
    await compras.mandarLosPendientes()
    expect(c.guardarTilde).toHaveBeenCalledTimes(2)
    expect(compras.comprasEstado.aviso).toBe(ACCION_FALLIDA)
  })

  it('si cambia el grupo mientras se manda, lo que sigue se decide con la situación de ahora y no con la del primer llamado', async () => {
    const { guardado, registrarLaFuente, anotarElTilde } = await import('../../src/ui/guardado.svelte')
    const { rango, lineas } = compras.listaDeCompras()!
    const item = (n: string) => lineas.find((l) => l.item.nombre === n)!.item
    const enVuelo = diferido<void>()
    c.guardarTilde.mockImplementationOnce(() => enVuelo.promesa)
    const primero = compras.cambiarElTilde(rango, item('Ajo'), true)
    await vaciar()
    // Mientras se manda el de «g1», la persona pasa a «g2» y hace otro tilde ahí.
    const g2 = grupo('g2', [ana])
    registrarLaFuente(() => ({ personaId: 'ana', grupo: g2, recetas: [tarta], recetasLeidas: true }))
    compras.registrarLaSituacionDeLaSesion(() => ({ personaId: 'ana', grupoId: 'g2' }))
    await anotarElTilde('tildar', rango, item('Cebolla'))
    void compras.mandarLosPendientes()
    enVuelo.resolver()
    await primero
    await vi.waitFor(() => expect(c.guardarTilde).toHaveBeenCalledWith(tildeDeCebolla, 'g2'))
    expect(compras.comprasEstado.aviso).toBeNull()
    expect(guardado.pendientes).toEqual([])
  })

  it('los pendientes de otro grupo o de otra persona se descartan sin mandarse ni avisar', async () => {
    const { conexionEstado } = await import('../../src/ui/conexion.svelte')
    const { guardado } = await import('../../src/ui/guardado.svelte')
    conexionEstado.dispositivoSinConexion = true
    const { rango, ajo: item } = await ajo()
    await compras.cambiarElTilde(rango, item, true)
    expect(guardado.pendientes).toHaveLength(1)
    conexionEstado.dispositivoSinConexion = false
    compras.registrarLaSituacionDeLaSesion(() => ({ personaId: 'ana', grupoId: 'g2' }))
    await compras.mandarLosPendientes()
    expect(c.guardarTilde).not.toHaveBeenCalled()
    expect(compras.comprasEstado.aviso).toBeNull()
    expect(guardado.pendientes).toEqual([])
    conexionEstado.dispositivoSinConexion = true
    await compras.cambiarElTilde(rango, item, true)
    conexionEstado.dispositivoSinConexion = false
    compras.registrarLaSituacionDeLaSesion(() => ({ personaId: 'beto', grupoId: 'g1' }))
    await compras.mandarLosPendientes()
    expect(c.guardarTilde).not.toHaveBeenCalled()
    expect(guardado.pendientes).toEqual([])
  })

  it('dos envíos a la vez mandan cada tilde una sola vez', async () => {
    const { conexionEstado } = await import('../../src/ui/conexion.svelte')
    conexionEstado.dispositivoSinConexion = true
    const { rango, ajo: item } = await ajo()
    await compras.cambiarElTilde(rango, item, true)
    conexionEstado.dispositivoSinConexion = false
    await Promise.all([compras.mandarLosPendientes(), compras.mandarLosPendientes()])
    expect(c.guardarTilde).toHaveBeenCalledTimes(1)
  })
})

describe('ui/compras: un cambio en los días o las recetas revisa los tildes (S27)', () => {
  it('borra el tilde de un ítem que se ve con otra cantidad, aunque nadie mire la lista', async () => {
    c.leerTildes.mockResolvedValue([tildeDeAjo, tildeDeCebolla])
    m.leerRecetas.mockResolvedValue([{ ...tarta, ingredientes: [{ id: 'i1', nombre: 'Ajo', cantidad: 1, unidad: null }, tarta.ingredientes[1]!] }])
    avisarQueCambioLaLista()
    await vi.waitFor(() => expect(c.borrarTildesViejos).toHaveBeenCalledTimes(1))
    expect(c.borrarTildesViejos).toHaveBeenCalledWith([tildeDeAjo])
  })

  it('un ítem que ya no está en la lista conserva el tilde', async () => {
    c.leerTildes.mockResolvedValue([tildeDeCebolla])
    c.leerLosDias.mockResolvedValue({})
    avisarQueCambioLaLista()
    await vi.waitFor(() => expect(c.borrarTildesViejos).toHaveBeenCalledWith([]))
  })

  it('si no cambia nada visible no borra nada', async () => {
    c.leerTildes.mockResolvedValue([tildeDeAjo, tildeDeCebolla])
    avisarQueCambioLaLista()
    await vi.waitFor(() => expect(c.borrarTildesViejos).toHaveBeenCalledWith([]))
  })

  it('si la revisión falla no rompe nada', async () => {
    c.leerTildes.mockRejectedValue(new Error('sin conexión'))
    avisarQueCambioLaLista()
    await vi.waitFor(() => expect(c.leerTildes).toHaveBeenCalled())
    expect(c.borrarTildesViejos).not.toHaveBeenCalled()
  })
})
})
