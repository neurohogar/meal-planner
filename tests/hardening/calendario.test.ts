import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ACCION_FALLIDA } from '../../src/core/textos'

const m = vi.hoisted(() => ({
  leerLosDias: vi.fn(),
  agregarALaComida: vi.fn(),
  quitarDeLaComida: vi.fn(),
  cambiarPersonas: vi.fn(),
  alCambiarElCalendario: vi.fn(),
  crearYAgregarALaComida: vi.fn(),
  leerRecetas: vi.fn(),
  alCambiarLasRecetas: vi.fn(),
}))

vi.mock('../../src/adapters/calendario', () => ({
  leerLosDias: m.leerLosDias,
  agregarALaComida: m.agregarALaComida,
  quitarDeLaComida: m.quitarDeLaComida,
  cambiarPersonas: m.cambiarPersonas,
  alCambiarElCalendario: m.alCambiarElCalendario,
  crearYAgregarALaComida: m.crearYAgregarALaComida,
}))
vi.mock('../../src/adapters/recetas', () => ({
  leerRecetas: m.leerRecetas,
  guardarReceta: vi.fn(),
  borrarReceta: vi.fn(),
  alCambiarLasRecetas: m.alCambiarLasRecetas,
}))

type Modulo = typeof import('../../src/ui/calendario.svelte')
let c: Modulo
let g: typeof import('../../src/ui/guardado.svelte')

function diferida<T>() {
  let resolver!: (valor: T) => void
  const promesa = new Promise<T>((res) => {
    resolver = res
  })
  return { promesa, resolver }
}

const flush = async () => {
  for (let i = 0; i < 10; i++) await Promise.resolve()
}

const dia = (ids: string[]) => ({
  almuerzo: { recetas: ids, personas: null },
  cena: { recetas: [], personas: null },
})

beforeEach(async () => {
  vi.resetAllMocks()
  vi.resetModules()
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] })
  vi.setSystemTime(new Date(2026, 4, 17, 12))
  m.leerLosDias.mockResolvedValue({})
  m.alCambiarElCalendario.mockReturnValue(() => {})
  m.leerRecetas.mockResolvedValue([])
  m.alCambiarLasRecetas.mockReturnValue(() => {})
  c = await import('../../src/ui/calendario.svelte')
  g = await import('../../src/ui/guardado.svelte')
})

afterEach(() => vi.useRealTimers())

describe('ui/calendario lectura', () => {
  it('arranca en el mes de hoy y un día sin nada se ve vacío', () => {
    expect(c.calendarioEstado.mes).toEqual({ anio: 2026, mes: 5 })
    expect(c.diaDelCalendario({ anio: 2026, mes: 5, dia: 3 })).toEqual(dia([]))
  })

  it('muestra los días leídos del mes', async () => {
    m.leerLosDias.mockResolvedValue({ '2026-05-03': dia(['a']) })
    c.usarElGrupoDelCalendario('g1')
    await flush()
    // S4: se lee el periodo que se guarda siempre (hoy es el domingo 17 de mayo: mayo, junio y esa semana).
    expect(m.leerLosDias).toHaveBeenCalledTimes(1)
    expect(m.leerLosDias).toHaveBeenCalledWith('2026-05-01', '2026-06-30')
    expect(c.diaDelCalendario({ anio: 2026, mes: 5, dia: 3 })).toEqual(dia(['a']))
    // Un día sin comidas queda guardado como vacío; uno fuera de lo leído, no.
    expect(g.guardado.dias['2026-05-04']).toEqual(dia([]))
    expect(g.guardado.dias['2026-07-01']).toBeUndefined()
  })

  it('el mismo grupo no relee y sin grupo no lee', async () => {
    c.usarElGrupoDelCalendario('g1')
    c.usarElGrupoDelCalendario('g1')
    await flush()
    expect(m.leerLosDias).toHaveBeenCalledTimes(1)
    c.usarElGrupoDelCalendario(null)
    await flush()
    expect(m.leerLosDias).toHaveBeenCalledTimes(1)
    await c.releerElCalendario()
    expect(m.leerLosDias).toHaveBeenCalledTimes(1)
  })

  it('al cambiar de grupo saca lo del anterior y lee el nuevo', async () => {
    m.leerLosDias.mockResolvedValueOnce({ '2026-05-03': dia(['a']) })
    c.usarElGrupoDelCalendario('g1')
    await flush()
    c.abrirElDia({ anio: 2026, mes: 5, dia: 3 }, 40)
    const lectura = diferida<Record<string, unknown>>()
    m.leerLosDias.mockReturnValueOnce(lectura.promesa)
    c.usarElGrupoDelCalendario('g2')
    expect(c.calendarioEstado.dia).toBeNull()
    expect(c.calendarioEstado.desplazamiento).toBeNull()
    expect(m.leerLosDias).toHaveBeenCalledTimes(2)
  })

  it('una respuesta de antes del cambio de grupo no cuenta', async () => {
    const vieja = diferida<Record<string, unknown>>()
    m.leerLosDias.mockReturnValueOnce(vieja.promesa)
    c.usarElGrupoDelCalendario('g1')
    c.usarElGrupoDelCalendario(null)
    vieja.resolver({ '2026-05-03': dia(['a']) })
    await flush()
    expect(g.guardado.dias).toEqual({})
  })

  it('una respuesta más vieja que la última no cuenta, aunque sea del mismo grupo', async () => {
    c.usarElGrupoDelCalendario('g1')
    await flush()
    const primera = diferida<Record<string, unknown>>()
    const segunda = diferida<Record<string, unknown>>()
    m.leerLosDias.mockReturnValueOnce(primera.promesa).mockReturnValueOnce(segunda.promesa)
    const a = c.releerElCalendario()
    const b = c.releerElCalendario()
    segunda.resolver({ '2026-05-03': dia(['nueva']) })
    await flush()
    primera.resolver({ '2026-05-03': dia(['vieja']) })
    await Promise.all([a, b])
    expect(c.diaDelCalendario({ anio: 2026, mes: 5, dia: 3 })).toEqual(dia(['nueva']))
  })

  it('sin conexión se queda lo que había', async () => {
    m.leerLosDias.mockResolvedValueOnce({ '2026-05-03': dia(['a']) })
    c.usarElGrupoDelCalendario('g1')
    await flush()
    const { ErrorDeRed } = await import('../../src/adapters/errores')
    const { conexionEstado } = await import('../../src/ui/conexion.svelte')
    m.leerLosDias.mockRejectedValueOnce(new ErrorDeRed('sin red'))
    await c.releerElCalendario()
    expect(c.diaDelCalendario({ anio: 2026, mes: 5, dia: 3 })).toEqual(dia(['a']))
    // Una lectura que falla por la red deja a la app sin conexión (S1); con el dispositivo sin conexión ni se pide.
    expect(conexionEstado.lecturaFallidaPorLaRed).toBe(true)
    conexionEstado.dispositivoSinConexion = true
    m.leerLosDias.mockClear()
    await c.releerElCalendario()
    expect(m.leerLosDias).not.toHaveBeenCalled()
  })

  it('el mes que se mira, si queda afuera del periodo, también se lee y se guarda', async () => {
    m.leerLosDias.mockImplementation(async (desde: string) => (desde === '2026-08-01' ? { '2026-08-03': dia(['ago']) } : {}))
    c.usarElGrupoDelCalendario('g1')
    await flush()
    c.irAlMesSiguiente()
    c.irAlMesSiguiente()
    c.irAlMesSiguiente()
    await vi.advanceTimersByTimeAsync(120)
    await flush()
    expect(m.leerLosDias).toHaveBeenLastCalledWith('2026-08-01', '2026-08-31')
    expect(c.diaDelCalendario({ anio: 2026, mes: 8, dia: 3 })).toEqual(dia(['ago']))
    // Mayo y junio siguen guardados al mirar agosto.
    expect(g.guardado.dias['2026-05-04']).toEqual(dia([]))
  })
})

describe('ui/calendario meses', () => {
  it('tocar las flechas muchas veces seguidas lee una sola vez, del mes al que se llegó', async () => {
    c.usarElGrupoDelCalendario('g1')
    await flush()
    m.leerLosDias.mockClear()
    c.irAlMesSiguiente()
    c.irAlMesSiguiente()
    c.irAlMesAnterior()
    expect(c.calendarioEstado.mes).toEqual({ anio: 2026, mes: 6 })
    await vi.advanceTimersByTimeAsync(119)
    expect(m.leerLosDias).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    // Junio ya está en el periodo que se guarda siempre: una sola lectura.
    expect(m.leerLosDias).toHaveBeenCalledTimes(1)
    expect(m.leerLosDias).toHaveBeenCalledWith('2026-05-01', '2026-06-30')
  })

  it('cambiar de grupo cancela la lectura que estaba esperando y vuelve al mes de hoy', async () => {
    c.usarElGrupoDelCalendario('g1')
    await flush()
    c.irAlMesSiguiente()
    m.leerLosDias.mockClear()
    c.usarElGrupoDelCalendario('g2')
    expect(c.calendarioEstado.mes).toEqual({ anio: 2026, mes: 5 })
    await vi.advanceTimersByTimeAsync(500)
    expect(m.leerLosDias).toHaveBeenCalledTimes(1)
  })
})

describe('ui/calendario escucha', () => {
  it('al cambiar algo o reconectar relee, y volver a escuchar deja de escuchar lo anterior', async () => {
    const dejar = vi.fn()
    m.alCambiarElCalendario.mockReturnValue(dejar)
    c.usarElGrupoDelCalendario('g1')
    await flush()
    c.escucharElCalendario()
    expect(dejar).not.toHaveBeenCalled()
    const [alCambiar, alReconectar] = m.alCambiarElCalendario.mock.calls[0]
    m.leerLosDias.mockClear()
    alCambiar()
    alReconectar()
    await flush()
    expect(m.leerLosDias).toHaveBeenCalledTimes(2)
    c.escucharElCalendario()
    expect(dejar).toHaveBeenCalledTimes(1)
    c.olvidarElCalendario()
    expect(dejar).toHaveBeenCalledTimes(2)
    c.olvidarElCalendario()
    expect(dejar).toHaveBeenCalledTimes(2)
  })
})

describe('ui/calendario día', () => {
  const fecha = { anio: 2026, mes: 5, dia: 3 }

  it('abrir el buscador de otra comida borra lo escrito; el de la misma lo conserva', () => {
    c.abrirElDia(fecha)
    c.abrirElBuscador('almuerzo')
    c.escribirEnElBuscador('tar')
    c.abrirElBuscador('almuerzo')
    expect(c.calendarioEstado.buscado).toBe('tar')
    c.abrirElBuscador('cena')
    expect(c.calendarioEstado.buscado).toBe('')
    expect(c.calendarioEstado.buscando).toBe('cena')
    c.escribirEnElBuscador('x')
    c.cerrarElBuscadorDeLaComida()
    expect(c.calendarioEstado.buscando).toBeNull()
    expect(c.calendarioEstado.buscado).toBe('')
  })

  it('una acción fallida avisa y vuelve a leer; si cambió el grupo no avisa', async () => {
    c.usarElGrupoDelCalendario('g1')
    await flush()
    c.abrirElDia(fecha)
    m.agregarALaComida.mockRejectedValueOnce(new Error('mal'))
    m.leerLosDias.mockClear()
    await c.agregarReceta('almuerzo', 'r1')
    expect(m.agregarALaComida).toHaveBeenCalledWith(fecha, 'almuerzo', 'r1')
    expect(c.calendarioEstado.aviso).toBe(ACCION_FALLIDA)
    expect(m.leerLosDias).toHaveBeenCalledTimes(1)

    const lenta = diferida<void>()
    m.quitarDeLaComida.mockReturnValueOnce(lenta.promesa)
    const quitando = c.quitarReceta('almuerzo', 'r1')
    expect(c.calendarioEstado.aviso).toBeNull()
    c.usarElGrupoDelCalendario('g2')
    c.abrirElDia(fecha)
    lenta.resolver()
    await quitando
    expect(c.calendarioEstado.aviso).toBeNull()
  })

  it('una acción que falla después de cambiar de grupo no avisa', async () => {
    c.usarElGrupoDelCalendario('g1')
    await flush()
    c.abrirElDia(fecha)
    const lenta = diferida<void>()
    m.quitarDeLaComida.mockReturnValueOnce(lenta.promesa.then(() => Promise.reject(new Error('mal'))))
    const quitando = c.quitarReceta('almuerzo', 'r1')
    c.usarElGrupoDelCalendario('g2')
    lenta.resolver()
    await quitando
    expect(c.calendarioEstado.aviso).toBeNull()
  })
})

describe('ui/calendario: el mes que no está guardado (S9)', () => {
  it('sin conexión, un mes sin guardar da el mensaje; con conexión, o guardado, no', async () => {
    const { conexionEstado } = await import('../../src/ui/conexion.svelte')
    const { fechasDelRango } = await import('../../src/core/sin-conexion')
    expect(c.mensajeDelMesQueSeMira()).toBeNull()
    conexionEstado.dispositivoSinConexion = true
    expect(c.mensajeDelMesQueSeMira()).toBe('Sin conexión no se puede ver este mes.')
    for (const f of fechasDelRango({ inicio: { anio: 2026, mes: 5, dia: 1 }, fin: { anio: 2026, mes: 5, dia: 31 } })) g.guardado.dias[f] = dia([])
    expect(c.mensajeDelMesQueSeMira()).toBeNull()
  })
})
