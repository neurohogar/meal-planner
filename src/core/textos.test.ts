import { expect, test } from 'vitest'
import {
  crearReceta,
  ERROR_PERSONAS,
  noHayRecetasCon,
  OTRO_MIEMBRO_CAMBIO,
  PREGUNTA_DESCARTAR,
  preguntaDeBorrarReceta,
  RECETA_BORRADA,
  TODAVIA_NO_HAY_RECETAS,
  yaHayUnaReceta,
  AVISO_SIN_CONEXION, MES_SIN_GUARDAR, RANGO_SIN_GUARDAR,
  AGREGAR_RECETA, BUSCADOR_SIN_RECETAS, BUSCAR_O_CREAR_RECETA, ELEGIR_LA_PRIMERA_COMIDA, ENTRADA_DESTACADO, ENTRADA_TEXTO,
  GRUPO_LISTO, GRUPO_LISTO_TEXTO, INVITACION_DESTACADO, INVITACION_TEXTO, PISTA_DEL_CALENDARIO, RECETAS_SIN_INGREDIENTES,
  RECETAS_SIN_NINGUNA, SIN_COMIDAS_EN_EL_RANGO,
  avisoDeSacado, LINK_NO_SIRVE, preguntaDeCambio, preguntaDeSacar, preguntaDeSalir, avisoDeBorradoAlCambiar, avisoDeBorradoAlSalir } from './textos'

test('los textos son los del spec, letra por letra', () => {
  expect(LINK_NO_SIRVE).toBe('Este link de invitación ya no sirve. Pedí uno nuevo.')
  expect(preguntaDeCambio('Casa', 'Oficina')).toBe('Vas a dejar «Casa» y pasar a «Oficina». ¿Seguro?')
  expect(avisoDeBorradoAlCambiar('Casa', 'Oficina')).toBe(
    'Sos la última persona de «Casa». Si pasás a «Oficina», «Casa» y todo lo cargado se borran y no se pueden recuperar.',
  )
  expect(preguntaDeSalir('Casa')).toBe(
    '¿Salir de «Casa»? Vas a quedar sin grupo y vas a poder volver solo con un link de invitación.',
  )
  expect(avisoDeBorradoAlSalir('Casa')).toBe(
    'Sos la última persona de «Casa». Si salís, «Casa» y todo lo cargado se borran y no se pueden recuperar.',
  )
  expect(preguntaDeSacar('Beto')).toBe(
    '¿Sacar a «Beto» del grupo? Se genera un link de invitación nuevo y el anterior deja de servir. «Beto» solo puede volver si alguien le pasa el link nuevo.',
  )
  expect(avisoDeSacado('Casa')).toBe('Ya no estás en el grupo «Casa».')
})

test('los textos de recetas son los del spec, letra por letra', () => {
  expect(TODAVIA_NO_HAY_RECETAS).toBe('Todavía no hay recetas.')
  expect(noHayRecetasCon('limon')).toBe('No hay recetas con «limon».')
  expect(yaHayUnaReceta('Tarta de zapallo')).toBe('Ya hay una receta «Tarta de zapallo».')
  expect(PREGUNTA_DESCARTAR).toBe('¿Descartar los cambios?')
  expect(preguntaDeBorrarReceta('Tarta')).toBe(
    '¿Borrar «Tarta»? También se quita de los días del calendario donde está. No se puede deshacer.',
  )
  expect(RECETA_BORRADA).toBe('Esta receta se borró.')
  expect(OTRO_MIEMBRO_CAMBIO).toBe('Otro miembro cambió esta receta.')
})

test('los textos del calendario son los del spec, letra por letra', () => {
  expect(crearReceta('pollo al HORNO')).toBe('Crear «pollo al HORNO»')
  expect(ERROR_PERSONAS).toBe('Las personas tienen que ser un número entero de 1 a 50.')
})

test('los textos de primeros pasos son los del spec, letra por letra', () => {
  expect(ENTRADA_DESTACADO).toBe('Elegí qué comen en el mes y sacá la lista de compras.')
  expect(ENTRADA_TEXTO).toBe('Compartilo con tu casa: todos ven y cambian el mismo menú.')
  expect(INVITACION_DESTACADO).toBe('Te invitaron a un grupo de Menú.')
  expect(INVITACION_TEXTO).toBe('Entrá con Google para sumarte y ver las recetas, el calendario y las compras del grupo.')
  expect(GRUPO_LISTO).toBe('El grupo ya está listo.')
  expect(GRUPO_LISTO_TEXTO).toBe('Empezá por elegir una comida, o pasale el link de invitación a quien quieras sumar.')
  expect(ELEGIR_LA_PRIMERA_COMIDA).toBe('Elegir la primera comida')
  expect(PISTA_DEL_CALENDARIO).toBe('Tocá un día para elegir el almuerzo y la cena.')
  expect(RECETAS_SIN_NINGUNA).toBe('Todavía no hay recetas. Tocá + para agregar la primera.')
  expect(BUSCADOR_SIN_RECETAS).toBe('Todavía no hay recetas. Escribí un nombre para crear la primera.')
  expect(BUSCAR_O_CREAR_RECETA).toBe('Buscar o crear receta')
  expect(AGREGAR_RECETA).toBe('Agregar receta')
  expect(SIN_COMIDAS_EN_EL_RANGO).toBe(
    'No hay comidas en estas fechas. Elegilas en el Calendario y acá aparece lo que hay que comprar.',
  )
  expect(RECETAS_SIN_INGREDIENTES).toBe(
    'Las recetas de estas fechas no tienen ingredientes. Agregalos en Recetas y aparecen acá.',
  )
})

test('los textos de sin conexión son los del spec, letra por letra', () => {
  expect(AVISO_SIN_CONEXION).toBe('Sin conexión. Se ve lo último que se cargó y solo se puede tildar en Compras.')
  expect(MES_SIN_GUARDAR).toBe('Sin conexión no se puede ver este mes.')
  expect(RANGO_SIN_GUARDAR).toBe('Sin conexión no se puede ver la lista de estas fechas.')
})
