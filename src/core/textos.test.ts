import { expect, test } from 'vitest'
import { avisoDeSacado, LINK_NO_SIRVE, preguntaDeCambio, preguntaDeSacar, preguntaDeSalir, avisoDeBorradoAlCambiar, avisoDeBorradoAlSalir } from './textos'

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
