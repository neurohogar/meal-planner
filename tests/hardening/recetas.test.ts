import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Receta } from '../../src/core/receta'
import { ACCION_FALLIDA, OTRO_MIEMBRO_CAMBIO, PREGUNTA_DESCARTAR, RECETA_BORRADA, preguntaDeBorrarReceta } from '../../src/core/textos'

const m = vi.hoisted(() => ({
  crearYAgregarALaComida: vi.fn(),
  leerRecetas: vi.fn(),
  guardarReceta: vi.fn(),
  borrarReceta: vi.fn(),
  alCambiarLasRecetas: vi.fn(),
}))

vi.mock('../../src/adapters/calendario', () => ({
  crearYAgregarALaComida: m.crearYAgregarALaComida,
}))

vi.mock('../../src/adapters/recetas', () => ({
  leerRecetas: m.leerRecetas,
  guardarReceta: m.guardarReceta,
  borrarReceta: m.borrarReceta,
  alCambiarLasRecetas: m.alCambiarLasRecetas,
}))

type Modulo = typeof import('../../src/ui/recetas.svelte')
let r: Modulo

function diferida<T>() {
  let resolver!: (valor: T) => void
  let rechazar!: (error: unknown) => void
  const promesa = new Promise<T>((res, rej) => {
    resolver = res
    rechazar = rej
  })
  return { promesa, resolver, rechazar }
}

const receta = (id: string, nombre: string, extra: Partial<Receta> = {}): Receta => ({
  id,
  nombre,
  ingredientes: [],
  porciones: null,
  carbohidratosPorPorcion: null,
  nota: null,
  ...extra,
})

const flush = async () => {
  for (let i = 0; i < 10; i++) await Promise.resolve()
}

beforeEach(async () => {
  vi.resetAllMocks()
  vi.resetModules()
  m.alCambiarLasRecetas.mockReturnValue(() => {})
  r = await import('../../src/ui/recetas.svelte')
})

async function conRecetas(...recetas: Receta[]) {
  m.leerRecetas.mockResolvedValue(recetas)
  r.usarElGrupo('g1')
  await flush()
}

describe('ui/recetas lecturas', () => {
  it('al principio no hay nada leído ni ocupado', () => {
    expect(r.recetasEstado.leidas).toBe(false)
    expect(r.recetasEstado.ocupado).toBe(false)
    expect(r.recetasEstado.vista).toBe('lista')
  })

  it('al usar un grupo lee, marca leídas y muestra las recetas; el mismo grupo no relee', async () => {
    await conRecetas(receta('a', 'Tarta'))
    expect(r.recetasEstado.recetas.map((x) => x.nombre)).toEqual(['Tarta'])
    expect(r.recetasEstado.leidas).toBe(true)
    r.usarElGrupo('g1')
    await flush()
    expect(m.leerRecetas).toHaveBeenCalledTimes(1)
  })

  it('con grupo null no lee', async () => {
    r.usarElGrupo(null)
    await r.releerLasRecetas()
    expect(m.leerRecetas).not.toHaveBeenCalled()
  })

  it('una lectura vieja no pisa a una más nueva', async () => {
    await conRecetas()
    const vieja = diferida<Receta[]>()
    const nueva = diferida<Receta[]>()
    m.leerRecetas.mockReturnValueOnce(vieja.promesa).mockReturnValueOnce(nueva.promesa)
    const p1 = r.leerLasRecetas()
    const p2 = r.leerLasRecetas()
    nueva.resolver([receta('b', 'Nueva')])
    await flush()
    vieja.resolver([receta('a', 'Vieja')])
    await Promise.all([p1, p2])
    expect(r.recetasEstado.recetas.map((x) => x.nombre)).toEqual(['Nueva'])
  })

  it('leerLasRecetas espera a la lectura más nueva aunque la suya termine antes', async () => {
    await conRecetas()
    const vieja = diferida<Receta[]>()
    const nueva = diferida<Receta[]>()
    m.leerRecetas.mockReturnValueOnce(vieja.promesa).mockReturnValueOnce(nueva.promesa)
    let termino = false
    const p1 = r.leerLasRecetas().then(() => (termino = true))
    void r.leerLasRecetas()
    vieja.resolver([])
    await flush()
    expect(termino).toBe(false)
    nueva.resolver([receta('b', 'Nueva')])
    await p1
    expect(termino).toBe(true)
  })

  it('una respuesta de después de cambiar de grupo o cerrar sesión no cuenta', async () => {
    const tarde = diferida<Receta[]>()
    m.leerRecetas.mockReturnValueOnce(tarde.promesa)
    r.usarElGrupo('g1')
    m.leerRecetas.mockResolvedValueOnce([receta('z', 'Otra')])
    r.usarElGrupo('g2')
    await flush()
    tarde.resolver([receta('a', 'Del grupo viejo')])
    await flush()
    expect(r.recetasEstado.recetas.map((x) => x.nombre)).toEqual(['Otra'])

    const tarde2 = diferida<Receta[]>()
    m.leerRecetas.mockReturnValueOnce(tarde2.promesa)
    const p = r.releerLasRecetas()
    r.olvidarLasRecetas()
    tarde2.resolver([receta('q', 'De la sesión vieja')])
    await p
    expect(r.recetasEstado.recetas).toEqual([])
    expect(r.recetasEstado.leidas).toBe(false)
  })

  it('cambiar de grupo saca lo del anterior de la pantalla', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.recetasEstado.buscado = 'x'
    r.recetasEstado.avisoDeLista = 'aviso'
    r.recetasEstado.aviso = 'otro'
    m.leerRecetas.mockReturnValue(new Promise(() => {}))
    r.usarElGrupo('g2')
    const e = r.recetasEstado
    expect(e.recetas).toEqual([])
    expect(e.leidas).toBe(false)
    expect(e.buscado).toBe('')
    expect(e.abierta).toBeNull()
    expect(e.vista).toBe('lista')
    expect(e.avisoDeLista).toBeNull()
    expect(e.aviso).toBeNull()
    expect(e.ocupado).toBe(false)
  })

  it('reiniciar deja ocupado en false y suelta el borrado propio', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.pedirBorrar()
    const borrado = diferida<boolean>()
    m.borrarReceta.mockReturnValue(borrado.promesa)
    void r.confirmarLaPregunta()
    expect(r.recetasEstado.ocupado).toBe(true)
    r.olvidarLasRecetas()
    expect(r.recetasEstado.ocupado).toBe(false)
    // Nuevo grupo con la misma receta abierta: que desaparezca es un aviso, no un borrado propio.
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    m.leerRecetas.mockResolvedValue([])
    await r.leerLasRecetas()
    expect(r.recetasEstado.avisoDeLista).toBe(RECETA_BORRADA)
  })

  it('el primer fallo de lectura avisa; con recetas ya leídas, no', async () => {
    m.leerRecetas.mockRejectedValueOnce(new Error('x'))
    r.usarElGrupo('g1')
    await flush()
    expect(r.recetasEstado.aviso).toBe(ACCION_FALLIDA)
    m.leerRecetas.mockRejectedValueOnce(new Error('x'))
    await expect(r.leerLasRecetas()).rejects.toThrow('x')

    m.leerRecetas.mockResolvedValueOnce([])
    await r.leerLasRecetas()
    expect(r.recetasEstado.aviso).toBeNull()
    expect(r.recetasEstado.leidas).toBe(true)
    m.leerRecetas.mockRejectedValueOnce(new Error('x'))
    await expect(r.leerLasRecetas()).rejects.toThrow('x')
    expect(r.recetasEstado.aviso).toBeNull()
  })

  it('un fallo de lectura de una sesión vieja no avisa', async () => {
    const tarde = diferida<Receta[]>()
    m.leerRecetas.mockReturnValueOnce(tarde.promesa)
    r.usarElGrupo('g1')
    r.olvidarLasRecetas()
    tarde.rechazar(new Error('x'))
    await flush()
    expect(r.recetasEstado.aviso).toBeNull()
  })

  it('escuchar relee al cambiar y al reconectar, reemplaza al anterior, y olvidar deja de escuchar', async () => {
    const dejar1 = vi.fn()
    const dejar2 = vi.fn()
    m.alCambiarLasRecetas.mockReturnValueOnce(dejar1).mockReturnValueOnce(dejar2)
    await conRecetas(receta('a', 'Tarta'))
    r.escucharLasRecetas()
    const [alCambiar, alReconectar] = m.alCambiarLasRecetas.mock.calls[0]
    m.leerRecetas.mockClear()
    alCambiar()
    alReconectar()
    await flush()
    expect(m.leerRecetas).toHaveBeenCalledTimes(2)
    expect(dejar1).not.toHaveBeenCalled()
    r.escucharLasRecetas()
    expect(dejar1).toHaveBeenCalledTimes(1)
    r.olvidarLasRecetas()
    expect(dejar2).toHaveBeenCalledTimes(1)
    r.olvidarLasRecetas()
    expect(dejar2).toHaveBeenCalledTimes(1)
  })

  it('releer no lanza si no hay conexión', async () => {
    await conRecetas()
    m.leerRecetas.mockRejectedValue(new Error('sin red'))
    await expect(r.releerLasRecetas()).resolves.toBeUndefined()
  })
})

describe('ui/recetas receta abierta y navegación', () => {
  it('abrir muestra la receta y limpia avisos; volver a la lista limpia todo', async () => {
    await conRecetas(receta('a', 'Tarta'), receta('b', 'Pan'))
    r.recetasEstado.avisoDeLista = 'x'
    r.recetasEstado.aviso = 'y'
    r.abrirReceta('b')
    expect(r.recetasEstado.vista).toBe('receta')
    expect(r.recetaAbierta()?.nombre).toBe('Pan')
    expect(r.recetasEstado.avisoDeLista).toBeNull()
    expect(r.recetasEstado.aviso).toBeNull()
    r.recetasEstado.avisoDeLista = 'x'
    r.recetasEstado.aviso = 'y'
    r.recetasEstado.errorDeNombre = 'z'
    r.recetasEstado.avisoDelFormulario = 'w'
    r.volverALaListaDeRecetas()
    const e = r.recetasEstado
    expect([e.vista, e.abierta, e.formulario, e.errores, e.errorDeNombre, e.avisoDelFormulario, e.pregunta, e.avisoDeLista, e.aviso]).toEqual([
      'lista', null, null, null, null, null, null, null, null,
    ])
  })

  it('recetaAbierta es null si no hay abierta o ya no existe', async () => {
    await conRecetas(receta('a', 'Tarta'))
    expect(r.recetaAbierta()).toBeNull()
    r.abrirReceta('zzz')
    expect(r.recetaAbierta()).toBeNull()
  })

  it('nueva receta abre un formulario vacío con una fila y limpia lo anterior', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.recetasEstado.avisoDeLista = 'x'
    r.recetasEstado.aviso = 'y'
    r.nuevaReceta()
    const e = r.recetasEstado
    expect(e.vista).toBe('formulario')
    expect(e.abierta).toBeNull()
    expect(e.formulario?.base).toBeNull()
    expect(e.formulario?.filas).toHaveLength(1)
    expect(e.avisoDeLista).toBeNull()
    expect(e.aviso).toBeNull()
  })

  it('editar abre el formulario con la receta y limpia errores y avisos; sin receta abierta no hace nada', async () => {
    await conRecetas(receta('a', 'Tarta', { porciones: 4 }))
    r.editarReceta()
    expect(r.recetasEstado.vista).toBe('lista')
    expect(r.recetasEstado.formulario).toBeNull()
    r.abrirReceta('a')
    r.recetasEstado.aviso = 'y'
    r.recetasEstado.errores = { campos: { nombre: 'e' }, filas: {} }
    r.recetasEstado.errorDeNombre = 'n'
    r.recetasEstado.avisoDelFormulario = 'f'
    r.editarReceta()
    const e = r.recetasEstado
    expect(e.vista).toBe('formulario')
    expect(e.formulario?.campos.nombre).toBe('Tarta')
    expect(e.formulario?.campos.porciones).toBe('4')
    expect([e.aviso, e.errores, e.errorDeNombre, e.avisoDelFormulario]).toEqual([null, null, null, null])
  })
})

describe('ui/recetas formulario', () => {
  it('escribir en un campo cambia solo ese campo y borra su error; el nombre borra también el error de nombre repetido', async () => {
    await conRecetas()
    r.nuevaReceta()
    r.recetasEstado.errores = { campos: { nombre: 'a', nota: 'b' }, filas: {} }
    r.recetasEstado.errorDeNombre = 'repetido'
    r.escribirEnElCampo('nota', 'hola')
    expect(r.recetasEstado.formulario?.campos.nota).toBe('hola')
    expect(r.recetasEstado.errores?.campos).toEqual({ nombre: 'a' })
    expect(r.recetasEstado.errorDeNombre).toBe('repetido')
    r.escribirEnElCampo('nombre', 'Tarta')
    expect(r.recetasEstado.errores?.campos).toEqual({})
    expect(r.recetasEstado.errorDeNombre).toBeNull()
    r.escribirEnElCampo('porciones', '3')
    expect(r.recetasEstado.errores?.campos).toEqual({})
  })

  it('escribir sin errores ni formulario no falla', async () => {
    await conRecetas()
    r.escribirEnElCampo('nombre', 'x')
    r.escribirEnLaFila('k', 'nombre', 'x')
    r.agregarUnaFila()
    expect(r.recetasEstado.formulario).toBeNull()
  })

  it('las filas se escriben, agregan y quitan, y escribir en una fila borra solo el error de ese campo', async () => {
    await conRecetas()
    r.nuevaReceta()
    const clave = r.recetasEstado.formulario!.filas[0].clave
    r.agregarUnaFila()
    expect(r.recetasEstado.formulario!.filas).toHaveLength(2)
    r.recetasEstado.errores = { campos: {}, filas: { [clave]: { nombre: 'a', cantidad: 'b' } } }
    r.escribirEnLaFila(clave, 'nombre', 'Harina')
    expect(r.recetasEstado.formulario!.filas[0].nombre).toBe('Harina')
    expect(r.recetasEstado.errores?.filas[clave]).toEqual({ cantidad: 'b' })
    r.quitarUnaFila(clave)
    expect(r.recetasEstado.formulario!.filas).toHaveLength(1)
  })

  it('mientras se guarda, el formulario no cambia', async () => {
    await conRecetas()
    r.nuevaReceta()
    r.escribirEnElCampo('nombre', 'Tarta')
    m.guardarReceta.mockReturnValue(new Promise(() => {}))
    void r.guardar()
    expect(r.recetasEstado.ocupado).toBe(true)
    const antes = r.recetasEstado.formulario
    r.escribirEnElCampo('nombre', 'Otra')
    r.agregarUnaFila()
    r.quitarUnaFila(antes!.filas[0].clave)
    expect(r.recetasEstado.formulario).toEqual(antes)
  })

  it('cancelar sin cambios vuelve a la lista; con cambios pregunta y confirmar descarta', async () => {
    await conRecetas()
    r.pedirCancelar()
    expect(r.recetasEstado.pregunta).toBeNull()
    r.nuevaReceta()
    r.pedirCancelar()
    expect(r.recetasEstado.vista).toBe('lista')
    expect(r.recetasEstado.formulario).toBeNull()
    r.nuevaReceta()
    r.escribirEnElCampo('nombre', 'x')
    r.pedirCancelar()
    expect(r.recetasEstado.pregunta).toEqual({ tipo: 'descartar', texto: PREGUNTA_DESCARTAR })
    r.cancelarLaPregunta()
    expect(r.recetasEstado.pregunta).toBeNull()
    expect(r.recetasEstado.vista).toBe('formulario')
    r.pedirCancelar()
    await r.confirmarLaPregunta()
    expect(r.recetasEstado.pregunta).toBeNull()
    expect(r.recetasEstado.vista).toBe('lista')
  })

  it('cancelar la edición de una receta vuelve a ella; si ya no está, a la lista', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.editarReceta()
    r.pedirCancelar()
    expect(r.recetasEstado.vista).toBe('receta')
    expect(r.recetasEstado.abierta).toBe('a')
    expect(r.recetasEstado.formulario).toBeNull()
  })

  it('cancelar la edición de una receta que ya no está en la lista vuelve a la lista', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.editarReceta()
    r.recetasEstado.recetas = []
    r.pedirCancelar()
    expect(r.recetasEstado.vista).toBe('lista')
    expect(r.recetasEstado.abierta).toBeNull()
  })

  it('confirmar sin pregunta o mientras está ocupado no hace nada', async () => {
    await conRecetas(receta('a', 'Tarta'))
    await r.confirmarLaPregunta()
    expect(m.borrarReceta).not.toHaveBeenCalled()
    r.abrirReceta('a')
    r.pedirBorrar()
    r.recetasEstado.ocupado = true
    await r.confirmarLaPregunta()
    expect(m.borrarReceta).not.toHaveBeenCalled()
    expect(r.recetasEstado.pregunta).not.toBeNull()
  })
})

describe('ui/recetas borrar', () => {
  it('pedir borrar pregunta con el nombre y limpia el aviso; sin receta abierta no hace nada', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.pedirBorrar()
    expect(r.recetasEstado.pregunta).toBeNull()
    r.abrirReceta('a')
    r.recetasEstado.aviso = 'x'
    r.pedirBorrar()
    expect(r.recetasEstado.aviso).toBeNull()
    expect(r.recetasEstado.pregunta).toEqual({ tipo: 'borrar', texto: preguntaDeBorrarReceta('Tarta') })
  })

  it('borrar llama a la base, relee, vuelve a la lista y no avisa; mientras tanto está ocupado', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.pedirBorrar()
    const borrado = diferida<boolean>()
    m.borrarReceta.mockReturnValue(borrado.promesa)
    m.leerRecetas.mockResolvedValue([])
    const p = r.confirmarLaPregunta()
    expect(r.recetasEstado.ocupado).toBe(true)
    expect(m.borrarReceta).toHaveBeenCalledWith('a')
    borrado.resolver(true)
    await p
    const e = r.recetasEstado
    expect(e.ocupado).toBe(false)
    expect(e.vista).toBe('lista')
    expect(e.avisoDeLista).toBeNull()
    expect(e.recetas).toEqual([])
    expect(e.pregunta).toBeNull()
  })

  it('el borrado propio que llega por la lectura no avisa, el ajeno sí', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.pedirBorrar()
    const borrado = diferida<boolean>()
    m.borrarReceta.mockReturnValue(borrado.promesa)
    const p = r.confirmarLaPregunta()
    m.leerRecetas.mockResolvedValue([])
    await r.leerLasRecetas() // llega la lectura (por ejemplo, del canal) antes de que la base conteste
    expect(r.recetasEstado.vista).toBe('lista')
    expect(r.recetasEstado.avisoDeLista).toBeNull()
    borrado.resolver(true)
    await p
    expect(r.recetasEstado.avisoDeLista).toBeNull()

    await conRecetas()
    m.leerRecetas.mockResolvedValue([receta('b', 'Pan')])
    await r.leerLasRecetas()
    r.abrirReceta('b')
    m.leerRecetas.mockResolvedValue([])
    await r.leerLasRecetas()
    expect(r.recetasEstado.avisoDeLista).toBe(RECETA_BORRADA)
    expect(r.recetasEstado.vista).toBe('lista')
  })

  it('después de borrar, el borrado propio se suelta: otra receta que desaparece sí avisa', async () => {
    await conRecetas(receta('a', 'Tarta'), receta('b', 'Pan'))
    r.abrirReceta('a')
    r.pedirBorrar()
    m.borrarReceta.mockResolvedValue(true)
    m.leerRecetas.mockResolvedValue([receta('b', 'Pan')])
    await r.confirmarLaPregunta()
    r.abrirReceta('a')
    r.recetasEstado.recetas = [receta('a', 'Tarta'), receta('b', 'Pan')]
    m.leerRecetas.mockResolvedValue([receta('b', 'Pan')])
    await r.leerLasRecetas()
    expect(r.recetasEstado.avisoDeLista).toBe(RECETA_BORRADA)
  })

  it('si la receta ya no estaba en la base, avisa', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.pedirBorrar()
    m.borrarReceta.mockResolvedValue(false)
    m.leerRecetas.mockResolvedValue([])
    await r.confirmarLaPregunta()
    expect(r.recetasEstado.avisoDeLista).toBe(RECETA_BORRADA)
    expect(r.recetasEstado.vista).toBe('lista')
  })

  it('si no hay conexión para releer después de borrar, igual vuelve a la lista', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.pedirBorrar()
    m.borrarReceta.mockResolvedValue(true)
    m.leerRecetas.mockRejectedValue(new Error('x'))
    await r.confirmarLaPregunta()
    expect(r.recetasEstado.vista).toBe('lista')
    expect(r.recetasEstado.ocupado).toBe(false)
  })

  it('si borrar falla, avisa, saca la pregunta y se queda en la receta', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.pedirBorrar()
    m.borrarReceta.mockRejectedValue(new Error('x'))
    await r.confirmarLaPregunta()
    const e = r.recetasEstado
    expect(e.aviso).toBe(ACCION_FALLIDA)
    expect(e.pregunta).toBeNull()
    expect(e.vista).toBe('receta')
    expect(e.ocupado).toBe(false)
    // Y el borrado propio se soltó.
    m.leerRecetas.mockResolvedValue([])
    await r.leerLasRecetas()
    expect(e.avisoDeLista).toBe(RECETA_BORRADA)
  })

  it('si se cambia de sesión mientras se borra, lo que contesta después no toca la pantalla', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.pedirBorrar()
    const borrado = diferida<boolean>()
    m.borrarReceta.mockReturnValue(borrado.promesa)
    const p = r.confirmarLaPregunta()
    r.olvidarLasRecetas()
    await conRecetas(receta('x', 'Otra'))
    r.nuevaReceta()
    borrado.resolver(false)
    await p
    expect(r.recetasEstado.vista).toBe('formulario')
    expect(r.recetasEstado.avisoDeLista).toBeNull()
    expect(m.leerRecetas).toHaveBeenCalledTimes(2)
  })

  it('si falla el borrado de una sesión vieja, no avisa ni cambia ocupado de la nueva', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.pedirBorrar()
    const borrado = diferida<boolean>()
    m.borrarReceta.mockReturnValue(borrado.promesa)
    const p = r.confirmarLaPregunta()
    r.olvidarLasRecetas()
    await conRecetas(receta('x', 'Otra'))
    r.recetasEstado.ocupado = true
    r.recetasEstado.pregunta = { tipo: 'descartar', texto: 't' }
    borrado.rechazar(new Error('x'))
    await p
    expect(r.recetasEstado.aviso).toBeNull()
    expect(r.recetasEstado.pregunta).not.toBeNull()
    expect(r.recetasEstado.ocupado).toBe(true)
  })

  it('si se cambia de sesión mientras se relee tras borrar, no vuelve a la lista', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.pedirBorrar()
    m.borrarReceta.mockResolvedValue(true)
    const lectura = diferida<Receta[]>()
    m.leerRecetas.mockReturnValue(lectura.promesa)
    const p = r.confirmarLaPregunta()
    await flush()
    r.olvidarLasRecetas()
    r.nuevaReceta()
    lectura.resolver([])
    await p
    expect(r.recetasEstado.vista).toBe('formulario')
  })
})

describe('ui/recetas guardar', () => {
  async function formularioDeNueva(nombre = 'Tarta') {
    r.nuevaReceta()
    r.escribirEnElCampo('nombre', nombre)
  }

  it('sin formulario o con errores de validación no guarda y muestra los errores', async () => {
    await conRecetas()
    await r.guardar()
    expect(m.guardarReceta).not.toHaveBeenCalled()
    r.nuevaReceta()
    r.recetasEstado.errorDeNombre = 'viejo'
    r.recetasEstado.aviso = 'viejo'
    await r.guardar()
    expect(m.guardarReceta).not.toHaveBeenCalled()
    expect(r.recetasEstado.errores?.campos.nombre).toBeTruthy()
    expect(r.recetasEstado.errorDeNombre).toBeNull()
    expect(r.recetasEstado.aviso).toBeNull()
    expect(r.recetasEstado.ocupado).toBe(false)
  })

  it('un nombre repetido en las recetas conocidas no llega a la base', async () => {
    await conRecetas(receta('a', 'Tarta'))
    await formularioDeNueva('tarta')
    r.recetasEstado.errores = { campos: {}, filas: {} }
    await r.guardar()
    expect(m.guardarReceta).not.toHaveBeenCalled()
    expect(r.recetasEstado.errorDeNombre).toBe('Ya hay una receta «Tarta».')
    expect(r.recetasEstado.errores).toBeNull()
    expect(r.recetasEstado.ocupado).toBe(false)
  })

  it('editar sin cambiar el nombre no choca consigo misma', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.editarReceta()
    m.guardarReceta.mockResolvedValue({ tipo: 'guardada', id: 'a' })
    await r.guardar()
    expect(m.guardarReceta).toHaveBeenCalledWith('a', expect.objectContaining({ nombre: 'Tarta' }))
  })

  it('guardar una nueva manda id null, relee y abre la receta guardada', async () => {
    await conRecetas()
    await formularioDeNueva()
    const guardado = diferida<{ tipo: 'guardada'; id: string }>()
    m.guardarReceta.mockReturnValue(guardado.promesa)
    m.leerRecetas.mockResolvedValue([receta('n', 'Tarta')])
    const p = r.guardar()
    expect(r.recetasEstado.ocupado).toBe(true)
    expect(m.guardarReceta).toHaveBeenCalledWith(null, expect.objectContaining({ nombre: 'Tarta' }))
    await r.guardar() // ocupado: ignora
    expect(m.guardarReceta).toHaveBeenCalledTimes(1)
    guardado.resolver({ tipo: 'guardada', id: 'n' })
    await p
    const e = r.recetasEstado
    expect(e.ocupado).toBe(false)
    expect(e.vista).toBe('receta')
    expect(e.abierta).toBe('n')
    expect(e.formulario).toBeNull()
  })

  it('si la receta guardada no aparece en la lectura, vuelve a la lista', async () => {
    await conRecetas()
    await formularioDeNueva()
    m.guardarReceta.mockResolvedValue({ tipo: 'guardada', id: 'n' })
    m.leerRecetas.mockResolvedValue([])
    await r.guardar()
    expect(r.recetasEstado.vista).toBe('lista')
    expect(r.recetasEstado.abierta).toBeNull()
  })

  it('si no se puede releer después de guardar, igual termina', async () => {
    await conRecetas()
    await formularioDeNueva()
    m.guardarReceta.mockResolvedValue({ tipo: 'guardada', id: 'n' })
    m.leerRecetas.mockRejectedValue(new Error('x'))
    await r.guardar()
    expect(r.recetasEstado.vista).toBe('lista')
    expect(r.recetasEstado.aviso).toBeNull()
    expect(r.recetasEstado.ocupado).toBe(false)
  })

  it('repetido: muestra el error con el nombre de la base, no relee y deja el formulario', async () => {
    await conRecetas()
    await formularioDeNueva()
    m.guardarReceta.mockResolvedValue({ tipo: 'repetido', nombre: 'TARTA' })
    m.leerRecetas.mockClear()
    await r.guardar()
    const e = r.recetasEstado
    expect(e.errorDeNombre).toBe('Ya hay una receta «TARTA».')
    expect(e.vista).toBe('formulario')
    expect(e.ocupado).toBe(false)
    expect(m.leerRecetas).not.toHaveBeenCalled()
  })

  it('borrada: vuelve a la lista con el aviso', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.editarReceta()
    m.guardarReceta.mockResolvedValue({ tipo: 'borrada' })
    m.leerRecetas.mockResolvedValue([])
    await r.guardar()
    expect(r.recetasEstado.vista).toBe('lista')
    expect(r.recetasEstado.abierta).toBeNull()
    expect(r.recetasEstado.avisoDeLista).toBe(RECETA_BORRADA)
    expect(r.recetasEstado.ocupado).toBe(false)
  })

  it('un error de la base avisa y deja el formulario como estaba', async () => {
    await conRecetas()
    await formularioDeNueva()
    m.guardarReceta.mockRejectedValue(new Error('x'))
    await r.guardar()
    const e = r.recetasEstado
    expect(e.aviso).toBe(ACCION_FALLIDA)
    expect(e.vista).toBe('formulario')
    expect(e.formulario?.campos.nombre).toBe('Tarta')
    expect(e.ocupado).toBe(false)
  })

  it('si se cambia de sesión mientras se guarda, la respuesta tardía no toca la pantalla', async () => {
    for (const resultado of ['guardada', 'repetido', 'error'] as const) {
      r.olvidarLasRecetas()
      await conRecetas(receta('a', 'Tarta'))
      await formularioDeNueva('Pan')
      const guardado = diferida<unknown>()
      m.guardarReceta.mockReturnValueOnce(guardado.promesa)
      const p = r.guardar()
      r.olvidarLasRecetas()
      await conRecetas(receta('x', 'Otra'))
      r.recetasEstado.ocupado = true
      r.recetasEstado.aviso = null
      if (resultado === 'guardada') guardado.resolver({ tipo: 'guardada', id: 'a' })
      else if (resultado === 'repetido') guardado.resolver({ tipo: 'repetido', nombre: 'Pan' })
      else guardado.rechazar(new Error('x'))
      await p
      expect(r.recetasEstado.errorDeNombre).toBeNull()
      expect(r.recetasEstado.aviso).toBeNull()
      expect(r.recetasEstado.vista).toBe('lista')
      expect(r.recetasEstado.ocupado).toBe(true)
    }
  })

  it('si se cambia de sesión mientras se relee tras guardar, no navega', async () => {
    await conRecetas()
    await formularioDeNueva()
    m.guardarReceta.mockResolvedValue({ tipo: 'guardada', id: 'n' })
    const lectura = diferida<Receta[]>()
    m.leerRecetas.mockReturnValue(lectura.promesa)
    const p = r.guardar()
    await flush()
    r.olvidarLasRecetas()
    r.nuevaReceta()
    lectura.resolver([receta('n', 'Tarta')])
    await p
    expect(r.recetasEstado.vista).toBe('formulario')
  })
})

describe('ui/recetas formulario abierto y lecturas', () => {
  it('una lectura con la receta cambiada actualiza el formulario abierto y avisa', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.editarReceta()
    m.leerRecetas.mockResolvedValue([receta('a', 'Tarta', { porciones: 6 })])
    await r.leerLasRecetas()
    const e = r.recetasEstado
    expect(e.formulario?.campos.porciones).toBe('6')
    expect(e.avisoDelFormulario).toBe(OTRO_MIEMBRO_CAMBIO)
    expect(e.recetas[0].porciones).toBe(6)
  })

  it('una lectura sin cambios visibles no pone aviso', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.editarReceta()
    await r.leerLasRecetas()
    expect(r.recetasEstado.avisoDelFormulario).toBeNull()
  })

  it('mientras esta persona guarda, el formulario no se actualiza', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.editarReceta()
    m.guardarReceta.mockReturnValue(new Promise(() => {}))
    void r.guardar()
    m.leerRecetas.mockResolvedValue([receta('a', 'Tarta', { porciones: 6 })])
    await r.leerLasRecetas()
    expect(r.recetasEstado.formulario?.campos.porciones).toBe('')
    expect(r.recetasEstado.avisoDelFormulario).toBeNull()
  })

  it('el formulario de una receta nueva no se actualiza con lecturas', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.nuevaReceta()
    r.escribirEnElCampo('nombre', 'Pan')
    m.leerRecetas.mockResolvedValue([receta('a', 'Tarta', { porciones: 6 })])
    await r.leerLasRecetas()
    expect(r.recetasEstado.formulario?.campos.nombre).toBe('Pan')
    expect(r.recetasEstado.avisoDelFormulario).toBeNull()
  })

  it('si la receta que se edita desaparece, se vuelve a la lista con aviso y sin formulario', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.editarReceta()
    r.escribirEnElCampo('nombre', 'Otro')
    m.leerRecetas.mockResolvedValue([])
    await r.leerLasRecetas()
    const e = r.recetasEstado
    expect(e.vista).toBe('lista')
    expect(e.formulario).toBeNull()
    expect(e.abierta).toBeNull()
    expect(e.avisoDeLista).toBe(RECETA_BORRADA)
  })

  it('una lectura con la receta abierta en la vista de receta solo actualiza la lista y limpia el aviso', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    r.recetasEstado.aviso = 'x'
    m.leerRecetas.mockResolvedValue([receta('a', 'Tarta nueva')])
    await r.leerLasRecetas()
    expect(r.recetaAbierta()?.nombre).toBe('Tarta nueva')
    expect(r.recetasEstado.aviso).toBeNull()
    expect(r.recetasEstado.vista).toBe('receta')
  })

  it('una lectura sin receta abierta no toca el formulario nuevo ni la pregunta', async () => {
    await conRecetas()
    r.nuevaReceta()
    r.recetasEstado.pregunta = { tipo: 'descartar', texto: 't' }
    m.leerRecetas.mockResolvedValue([receta('a', 'Tarta')])
    await r.leerLasRecetas()
    expect(r.recetasEstado.pregunta).not.toBeNull()
    expect(r.recetasEstado.vista).toBe('formulario')
  })
})

describe('ui/recetas: abierta desde el detalle de un día (S21, S29, S36)', () => {
  const fecha = { anio: 2026, mes: 12, dia: 17 }

  it('la receta abierta desde un día recuerda el día; volver, borrar y el borrado de otro miembro lo sueltan', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a', { fecha, crearEn: null })
    expect(r.recetasEstado.origen).toEqual({ fecha, crearEn: null })
    r.editarReceta()
    expect(r.recetasEstado.origen).not.toBeNull()
    r.pedirCancelar()
    expect(r.recetasEstado.vista).toBe('receta')
    expect(r.recetasEstado.origen).not.toBeNull()
    r.volverALaListaDeRecetas()
    expect(r.recetasEstado.origen).toBeNull()
    r.abrirReceta('a', { fecha, crearEn: null })
    m.leerRecetas.mockResolvedValue([])
    await r.leerLasRecetas()
    expect(r.recetasEstado.origen).toBeNull()
    expect(r.recetasEstado.avisoDeLista).toBe(RECETA_BORRADA)
  })

  it('abrir una receta desde la lista no tiene día de origen', async () => {
    await conRecetas(receta('a', 'Tarta'))
    r.abrirReceta('a')
    expect(r.recetasEstado.origen).toBeNull()
  })

  it('«Crear» abre el formulario con el nombre del buscador; guardar crea y agrega en una sola operación y vuelve al día', async () => {
    await conRecetas()
    const avisos = vi.fn()
    r.alAgregarDesdeElDia(avisos)
    r.nuevaRecetaDesdeElDia(fecha, 'cena', '  Milanesas ')
    expect(r.recetasEstado.vista).toBe('formulario')
    expect(r.recetasEstado.formulario?.campos.nombre).toBe('  Milanesas ')
    expect(r.recetasEstado.origen).toEqual({ fecha, crearEn: 'cena' })
    m.crearYAgregarALaComida.mockResolvedValue({ tipo: 'guardada', id: 'n' })
    m.leerRecetas.mockResolvedValue([receta('n', 'Milanesas')])
    await r.guardar()
    expect(m.crearYAgregarALaComida).toHaveBeenCalledWith(fecha, 'cena', expect.objectContaining({ nombre: 'Milanesas' }))
    expect(m.guardarReceta).not.toHaveBeenCalled()
    expect(r.recetasEstado.vista).toBe('lista')
    expect(r.recetasEstado.origen).toBeNull()
    expect(avisos).toHaveBeenCalledTimes(1)
  })

  it('si el nombre se repite o falla, no agrega nada y el formulario sigue', async () => {
    await conRecetas()
    const avisos = vi.fn()
    r.alAgregarDesdeElDia(avisos)
    r.nuevaRecetaDesdeElDia(fecha, 'almuerzo', 'Milanesas')
    m.crearYAgregarALaComida.mockResolvedValueOnce({ tipo: 'repetido', nombre: 'Milanesas' })
    await r.guardar()
    expect(r.recetasEstado.errorDeNombre).toContain('Milanesas')
    m.crearYAgregarALaComida.mockRejectedValueOnce(new Error('sin conexión'))
    await r.guardar()
    expect(r.recetasEstado.aviso).toBe(ACCION_FALLIDA)
    expect(r.recetasEstado.vista).toBe('formulario')
    expect(r.recetasEstado.origen).not.toBeNull()
    expect(avisos).not.toHaveBeenCalled()
  })

  it('«Cancelar» sin cambios vuelve al día sin crear nada', async () => {
    await conRecetas()
    r.nuevaRecetaDesdeElDia(fecha, 'almuerzo', 'Milanesas')
    r.pedirCancelar()
    expect(r.recetasEstado.pregunta).toBeNull()
    expect(r.recetasEstado.vista).toBe('lista')
    expect(r.recetasEstado.origen).toBeNull()
    expect(m.crearYAgregarALaComida).not.toHaveBeenCalled()
  })
})

describe('ui/recetas: hidratar con lo guardado (S6)', () => {
  it('las recetas guardadas se ven como leídas, sin esperar a la red', () => {
    const tarta = receta('r1', 'Tarta')
    expect(r.recetasEstado.leidas).toBe(false)
    r.hidratarLasRecetas([tarta])
    expect(r.recetasEstado.leidas).toBe(true)
    expect(r.recetasEstado.recetas).toEqual([tarta])
  })
})
