import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Grupo, Persona } from '../../src/core/grupo'
import { ACCION_FALLIDA, avisoDeSacado } from '../../src/core/textos'

const m = vi.hoisted(() => ({
  sesionActual: vi.fn(),
  alCambiarLaSesion: vi.fn(),
  cerrarSesion: vi.fn(),
  leerMiGrupo: vi.fn(),
  leerAvisosDeSacado: vi.fn(),
  descartarAvisos: vi.fn(),
  salirDelGrupo: vi.fn(),
  alCambiarElGrupo: vi.fn(),
  alVolverALaApp: vi.fn(),
}))

vi.mock('../../src/adapters/entrada', () => ({
  sesionActual: m.sesionActual,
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
  salirDelGrupo: m.salirDelGrupo,
  usarLink: vi.fn(),
}))
vi.mock('../../src/adapters/invitacion', () => ({
  descartarInvitacion: vi.fn(),
  guardarInvitacionDeLaUrl: vi.fn(),
  invitacionPendiente: () => null,
  linkDeInvitacion: (codigo: string) => `https://app/#/${codigo}`,
}))
vi.mock('../../src/adapters/navegador', () => ({
  alVolverALaApp: m.alVolverALaApp,
  copiarAlPortapapeles: vi.fn(),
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
