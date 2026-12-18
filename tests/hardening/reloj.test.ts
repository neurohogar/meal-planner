import { afterEach, expect, it, vi } from 'vitest'
import { hoy } from '../../src/adapters/reloj'

afterEach(() => vi.useRealTimers())

it('hoy es la fecha del dispositivo, con el mes de 1 a 12', () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 0, 31, 12))
  expect(hoy()).toEqual({ anio: 2026, mes: 1, dia: 31 })
  vi.setSystemTime(new Date(2026, 11, 5, 12))
  expect(hoy()).toEqual({ anio: 2026, mes: 12, dia: 5 })
})
