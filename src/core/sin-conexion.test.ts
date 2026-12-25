import { describe, expect, test } from 'vitest'
import { itemsDelRango, type ItemDeCompras, type RecetaDeCompras, type TildeDeCompras } from './compras'
import { DIA_VACIO, type Dia } from './dia'
import { fechaISO, type Fecha } from './mes'
import { elegirFechas, type Rango } from './rango'
import {
  anotarPendiente,
  avisoDeArriba,
  CONTROLES,
  estaGuardadoElMes,
  estaGuardadoElRango,
  estaPrendido,
  estaSinConexion,
  guardarDias,
  loGuardadoSigue,
  mensajeDelMes,
  pantallaAlAbrirSinConexion,
  periodoParaGuardar,
  rangoParaMostrar,
  sePuedenMandarLosPendientes,
  siFallaElEnvio,
  tildesAlMandar,
  tildesConPendientes,
  tildesParaGuardar,
  type Control,
  type DiasGuardados,
} from './sin-conexion'
import { ACCION_FALLIDA, AVISO_SIN_CONEXION, ERROR_FECHAS_AL_REVES, MES_SIN_GUARDAR, RANGO_SIN_GUARDAR } from './textos'

const f = (dia: number, mes = 12, anio = 2026): Fecha => ({ anio, mes, dia })
const iso = (dia: number, mes = 12, anio = 2026): string => fechaISO(f(dia, mes, anio))
const SEMANA: Rango = { inicio: f(13), fin: f(19) }
const conAlmuerzo = (...recetas: string[]): Dia => ({ ...DIA_VACIO, almuerzo: { recetas, personas: null } })

/** Lo que guarda la app al recibir el periodo de `periodoParaGuardar` con hoy 17 de diciembre de 2026. */
const guardadosDeHoy = (): DiasGuardados => guardarDias({}, periodoParaGuardar(f(17)), [[iso(17), conAlmuerzo('tarta')]])

describe('sin conexión (S1)', () => {
  test('es sin conexión cuando el dispositivo lo dice o una lectura falló por la red; si no, aunque sea lenta, hay conexión', () => {
    expect(estaSinConexion({ dispositivoSinConexion: true, lecturaFallidaPorLaRed: false })).toBe(true)
    expect(estaSinConexion({ dispositivoSinConexion: false, lecturaFallidaPorLaRed: true })).toBe(true)
    expect(estaSinConexion({ dispositivoSinConexion: false, lecturaFallidaPorLaRed: false })).toBe(false)
  })
})

describe('qué se guarda (S4, S5)', () => {
  test('con hoy a mitad de mes, se guardan del 1 del mes de hoy al último del siguiente', () => {
    expect(periodoParaGuardar(f(17))).toEqual({ inicio: f(1), fin: f(31, 1, 2027) })
  })

  test('se suman los días del mes anterior que faltan para completar «Esta semana» (lo-guardado 7)', () => {
    expect(periodoParaGuardar(f(1, 1, 2027))).toEqual({ inicio: f(27), fin: f(28, 2, 2027) })
    expect(periodoParaGuardar(f(3, 3, 2027))).toEqual({ inicio: f(28, 2, 2027), fin: f(30, 4, 2027) })
  })

  test('«Semana que viene» queda siempre adentro, también con hoy el último día del mes', () => {
    expect(periodoParaGuardar(f(31))).toEqual({ inicio: f(1), fin: f(31, 1, 2027) })
  })

  test('cada día del periodo recibido queda guardado, también los que no tienen comidas', () => {
    const guardados = guardarDias({}, { inicio: f(30), fin: f(1, 1, 2027) }, [[iso(31), conAlmuerzo('tarta')]])
    expect(guardados).toEqual({ [iso(30)]: DIA_VACIO, [iso(31)]: conAlmuerzo('tarta'), [iso(1, 1, 2027)]: DIA_VACIO })
  })

  test('lo recibido reemplaza lo guardado de esos días y conserva los demás (lo-guardado 3, lo-guardado 8)', () => {
    const antes = guardarDias({}, { inicio: f(1, 11), fin: f(31) }, [[iso(28, 11), conAlmuerzo('tortilla')], [iso(18), conAlmuerzo('tarta')]])
    const despues = guardarDias(antes, { inicio: f(18), fin: f(18) }, [])
    expect(despues[iso(18)]).toEqual(DIA_VACIO)
    expect(despues[iso(28, 11)]).toEqual(conAlmuerzo('tortilla'))
  })

  test('un día recibido fuera del periodo no cuenta como guardado', () => {
    expect(guardarDias({}, { inicio: f(1), fin: f(1) }, [[iso(2), conAlmuerzo('tarta')]])).toEqual({ [iso(1)]: DIA_VACIO })
  })

  test('se guardan los tildes de los rangos con todos sus días guardados', () => {
    const tilde = (inicio: string, fin: string): TildeDeCompras => ({ inicio, fin, item: 'ajo', cantidad: '' })
    const tildes = [tilde(iso(13), iso(19)), tilde(iso(28), iso(3, 1, 2027)), tilde(iso(30, 11), iso(6)), tilde(iso(31, 1, 2027), iso(1, 2, 2027))]
    expect(tildesParaGuardar(tildes, guardadosDeHoy())).toEqual([tildes[0], tildes[1]])
  })
})

describe('disponible sin conexión (S5, S9, S10)', () => {
  test('un mes está disponible solo si todos sus días están guardados (lo-guardado 1, 2, 7)', () => {
    const guardados = guardarDias({}, periodoParaGuardar(f(1, 1, 2027)), [])
    expect(estaGuardadoElMes({ anio: 2027, mes: 1 }, guardados)).toBe(true)
    expect(estaGuardadoElMes({ anio: 2027, mes: 2 }, guardados)).toBe(true)
    expect(estaGuardadoElMes({ anio: 2026, mes: 12 }, guardados)).toBe(false)
    expect(estaGuardadoElMes({ anio: 2027, mes: 3 }, guardados)).toBe(false)
  })

  test('un rango está disponible solo si todos sus días, de inicio a fin, están guardados (lo-guardado 4, 5)', () => {
    const guardados = guardadosDeHoy()
    expect(estaGuardadoElRango({ inicio: f(28), fin: f(3, 1, 2027) }, guardados)).toBe(true)
    expect(estaGuardadoElRango({ inicio: f(30, 11), fin: f(6) }, guardados)).toBe(false)
    expect(estaGuardadoElRango({ inicio: f(31, 1, 2027), fin: f(1, 2, 2027) }, guardados)).toBe(false)
  })

  test('sin conexión, un mes sin guardar muestra el mensaje; guardado o con conexión, nada', () => {
    const guardados = guardadosDeHoy()
    expect(mensajeDelMes({ anio: 2027, mes: 2 }, guardados, false)).toBe(MES_SIN_GUARDAR)
    expect(mensajeDelMes({ anio: 2027, mes: 1 }, guardados, false)).toBeNull()
    expect(mensajeDelMes({ anio: 2027, mes: 2 }, guardados, true)).toBeNull()
  })

  test('sin conexión, un rango sin guardar da el mensaje en lugar de la lista; con conexión o guardado, el rango', () => {
    const guardados = guardadosDeHoy()
    const sinGuardar = elegirFechas(f(30, 11), f(6))
    expect(rangoParaMostrar(sinGuardar, guardados, false)).toEqual({ ok: false, error: RANGO_SIN_GUARDAR })
    expect(rangoParaMostrar(sinGuardar, guardados, true)).toEqual(sinGuardar)
    expect(rangoParaMostrar({ ok: true, rango: SEMANA }, guardados, false)).toEqual({ ok: true, rango: SEMANA })
  })

  test('un rango al revés da primero el error de las fechas, aunque tampoco esté guardado (lo-guardado 5)', () => {
    expect(rangoParaMostrar(elegirFechas(f(3, 2, 2027), f(1, 2, 2027)), guardadosDeHoy(), false)).toEqual({
      ok: false,
      error: ERROR_FECHAS_AL_REVES,
    })
  })
})

describe('el aviso de arriba y qué se ve al abrir (S13, S14, S15)', () => {
  test('se ve solo con sesión, sin conexión y sin saber que no tiene grupo', () => {
    expect(avisoDeArriba({ conSesion: true, tieneGrupo: true, conConexion: false })).toBe(AVISO_SIN_CONEXION)
    expect(avisoDeArriba({ conSesion: true, tieneGrupo: null, conConexion: false })).toBe(AVISO_SIN_CONEXION)
    expect(avisoDeArriba({ conSesion: true, tieneGrupo: true, conConexion: true })).toBeNull()
    expect(avisoDeArriba({ conSesion: true, tieneGrupo: false, conConexion: false })).toBeNull()
    expect(avisoDeArriba({ conSesion: false, tieneGrupo: null, conConexion: false })).toBeNull()
  })

  test('al abrir sin conexión: sin sesión, la entrada; con lo guardado del grupo, el calendario; sin nada guardado, solo el aviso', () => {
    expect(pantallaAlAbrirSinConexion({ conSesion: false, tieneGrupo: null })).toBe('entrada')
    expect(pantallaAlAbrirSinConexion({ conSesion: true, tieneGrupo: true })).toBe('calendario')
    expect(pantallaAlAbrirSinConexion({ conSesion: true, tieneGrupo: false })).toBe('sin-grupo')
    expect(pantallaAlAbrirSinConexion({ conSesion: true, tieneGrupo: null })).toBe('solo-aviso')
  })
})

describe('prendido o apagado (S16, S17, D29)', () => {
  const APAGADOS: Control[] = [
    'agregar-receta',
    'editar-receta',
    'borrar-receta',
    'guardar-receta',
    'buscador-de-comida',
    'quitar-de-comida',
    'crear-receta',
    'personas',
    'nuevo-link',
    'sacar',
    'salir-del-grupo',
    'confirmar-cambio',
  ]

  test('sin conexión se apagan los controles que cambian algo', () => {
    for (const control of APAGADOS) expect(estaPrendido(control, false), control).toBe(false)
  })

  test('sin conexión siguen prendidos mirar, tildar, copiar el link, cancelar, escribir, cerrar sesión y crear un grupo', () => {
    const prendidos = CONTROLES.filter((control) => !APAGADOS.includes(control))
    expect(prendidos).toEqual(
      expect.arrayContaining(['tildar', 'destildar', 'copiar-link', 'cancelar', 'campos-del-formulario', 'cerrar-sesion', 'crear-grupo']),
    )
    for (const control of prendidos) expect(estaPrendido(control, false), control).toBe(true)
  })

  test('con conexión todo está prendido', () => {
    for (const control of CONTROLES) expect(estaPrendido(control, true), control).toBe(true)
  })
})

describe('tildes pendientes (S20 a S24)', () => {
  const recetas: RecetaDeCompras[] = [
    { id: 'tarta', porciones: null, ingredientes: [{ id: 'i1', nombre: 'Huevos', cantidad: 2, unidad: null }, { id: 'i2', nombre: 'Ajo', cantidad: null, unidad: null }] },
    { id: 'ensalada', porciones: null, ingredientes: [{ id: 'i3', nombre: 'Huevos', cantidad: null, unidad: null }, { id: 'i4', nombre: 'Cebolla', cantidad: 300, unidad: 'g' }] },
    { id: 'tortilla', porciones: null, ingredientes: [{ id: 'i5', nombre: 'Huevos', cantidad: 3, unidad: null }] },
  ]
  const dias = (...extra: [string, Dia][]): [string, Dia][] => [[iso(17), { almuerzo: { recetas: ['tarta'], personas: null }, cena: { recetas: ['ensalada'], personas: null } }], ...extra]
  const items = itemsDelRango(SEMANA, dias(), recetas)
  const item = (nombre: string): ItemDeCompras => items.find((i) => i.nombre === nombre)!
  const tildeDel = (nombre: string): TildeDeCompras => ({ inicio: iso(13), fin: iso(19), item: item(nombre).clave, cantidad: item(nombre).cantidad })

  test('de cada ítem de cada rango queda solo lo último que se hizo', () => {
    let pendientes = anotarPendiente([], 'tildar', SEMANA, item('Huevos'))
    pendientes = anotarPendiente(pendientes, 'tildar', SEMANA, item('Ajo'))
    pendientes = anotarPendiente(pendientes, 'destildar', SEMANA, item('Huevos'))
    expect(pendientes).toEqual([
      { accion: 'tildar', ...tildeDel('Ajo') },
      { accion: 'destildar', ...tildeDel('Huevos') },
    ])
  })

  test('un pendiente de otro rango es otro pendiente', () => {
    const mes: Rango = { inicio: f(1), fin: f(31) }
    const pendientes = anotarPendiente(anotarPendiente([], 'tildar', SEMANA, item('Ajo')), 'destildar', mes, item('Ajo'))
    expect(pendientes).toHaveLength(2)
  })

  test('se ve lo guardado del grupo con los pendientes encima', () => {
    const delGrupo = [tildeDel('Ajo'), tildeDel('Cebolla')]
    let pendientes = anotarPendiente([], 'destildar', SEMANA, item('Ajo'))
    pendientes = anotarPendiente(pendientes, 'tildar', SEMANA, item('Huevos'))
    expect(tildesConPendientes(delGrupo, pendientes)).toEqual([tildeDel('Cebolla'), tildeDel('Huevos')])
  })

  test('al mandarlos, cada uno pisa lo que haya en el grupo (tildes-pendientes 3)', () => {
    const delGrupo = [{ ...tildeDel('Cebolla'), cantidad: 'otra' }, tildeDel('Huevos')]
    let pendientes = anotarPendiente([], 'tildar', SEMANA, item('Cebolla'))
    pendientes = anotarPendiente(pendientes, 'destildar', SEMANA, item('Huevos'))
    expect(tildesAlMandar(delGrupo, pendientes, dias(), recetas)).toEqual([tildeDel('Cebolla')])
  })

  test('un tilde cuya cantidad ya no es la que se ve se quita al mandarlo (tildes-pendientes 4)', () => {
    let pendientes = anotarPendiente([], 'tildar', SEMANA, item('Huevos'))
    pendientes = anotarPendiente(pendientes, 'tildar', SEMANA, item('Cebolla'))
    const conTortilla = dias([iso(19), conAlmuerzo('tortilla')])
    expect(tildesAlMandar([], pendientes, conTortilla, recetas)).toEqual([tildeDel('Cebolla')])
  })

  test('si no llegaron por la red, siguen pendientes y no se avisa nada (S23)', () => {
    const pendientes = anotarPendiente([], 'tildar', SEMANA, item('Ajo'))
    expect(siFallaElEnvio('sin-conexion', pendientes)).toEqual({ pendientes, aviso: null })
  })

  test('si llegaron y fueron rechazados, se descartan y se avisa la falla (S23, tildes-pendientes 6)', () => {
    const pendientes = anotarPendiente([], 'tildar', SEMANA, item('Ajo'))
    expect(siFallaElEnvio('rechazado', pendientes)).toEqual({ pendientes: [], aviso: ACCION_FALLIDA })
  })
})

describe('cuándo se borra lo guardado (S25, S26, S28, S29)', () => {
  const deAnaEnCasa = { personaId: 'ana', grupoId: 'casa' }

  test('sigue con la misma persona, la sesión que sirve y el mismo grupo', () => {
    expect(loGuardadoSigue(deAnaEnCasa, { personaId: 'ana', sesionSirve: true, grupoId: 'casa' })).toBe(true)
  })

  test('sin conexión, sin saber el grupo actual, sigue (borrar-lo-guardado 3)', () => {
    expect(loGuardadoSigue(deAnaEnCasa, { personaId: 'ana', sesionSirve: true })).toBe(true)
  })

  test('se borra sin sesión, con la sesión que ya no sirve, con otra persona, en otro grupo o sin grupo', () => {
    expect(loGuardadoSigue(deAnaEnCasa, { personaId: null, sesionSirve: true })).toBe(false)
    expect(loGuardadoSigue(deAnaEnCasa, { personaId: 'ana', sesionSirve: false })).toBe(false)
    expect(loGuardadoSigue(deAnaEnCasa, { personaId: 'beto', sesionSirve: true, grupoId: 'casa' })).toBe(false)
    expect(loGuardadoSigue(deAnaEnCasa, { personaId: 'ana', sesionSirve: true, grupoId: 'oficina' })).toBe(false)
    expect(loGuardadoSigue(deAnaEnCasa, { personaId: 'ana', sesionSirve: true, grupoId: null })).toBe(false)
  })

  test('los pendientes se mandan solo sabiendo que la persona sigue en el grupo de los pendientes (S26)', () => {
    expect(sePuedenMandarLosPendientes(deAnaEnCasa, { personaId: 'ana', sesionSirve: true, grupoId: 'casa' })).toBe(true)
    expect(sePuedenMandarLosPendientes(deAnaEnCasa, { personaId: 'ana', sesionSirve: true })).toBe(false)
    expect(sePuedenMandarLosPendientes(deAnaEnCasa, { personaId: 'ana', sesionSirve: true, grupoId: 'oficina' })).toBe(false)
    expect(sePuedenMandarLosPendientes(deAnaEnCasa, { personaId: 'beto', sesionSirve: true, grupoId: 'casa' })).toBe(false)
    expect(sePuedenMandarLosPendientes(deAnaEnCasa, { personaId: 'ana', sesionSirve: false, grupoId: 'casa' })).toBe(false)
  })
})
