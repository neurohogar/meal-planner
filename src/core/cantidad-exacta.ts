/**
 * Una cantidad exacta: la fracción `numerador / denominador`, con denominador positivo. Las cuentas de la lista de
 * compras se hacen así para que solo se redondee al mostrar (S22): con punto flotante, 2,01 ÷ 2 no da 1,005.
 */
export interface CantidadExacta {
  readonly numerador: bigint
  readonly denominador: bigint
}

export const CERO: CantidadExacta = { numerador: 0n, denominador: 1n }

const NUMERO_DECIMAL = /^(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/

function mcd(a: bigint, b: bigint): bigint {
  let [x, y] = [a < 0n ? -a : a, b]
  while (y !== 0n) [x, y] = [y, x % y]
  return x
}

function fraccion(numerador: bigint, denominador: bigint): CantidadExacta {
  const divisor = mcd(numerador, denominador) || 1n
  return { numerador: numerador / divisor, denominador: denominador / divisor }
}

/** La cantidad guardada (un número mayor que cero) como fracción exacta del decimal que se escribió: 2,01 es 201/100. */
export function cantidadExacta(cantidad: number): CantidadExacta {
  const partes = NUMERO_DECIMAL.exec(String(cantidad))
  if (!partes) throw new RangeError(`Cantidad inválida: ${cantidad}`)
  const [, entera, decimales = '', exponente = '0'] = partes
  const corrimiento = Number(exponente) - decimales.length
  const digitos = BigInt(entera + decimales)
  return corrimiento >= 0 ? fraccion(digitos * 10n ** BigInt(corrimiento), 1n) : fraccion(digitos, 10n ** BigInt(-corrimiento))
}

/** S17: la cantidad × personas ÷ porciones. */
export function ajustar(cantidad: CantidadExacta, personas: number, porciones: number): CantidadExacta {
  return fraccion(cantidad.numerador * BigInt(personas), cantidad.denominador * BigInt(porciones))
}

/** S15: la suma exacta de dos cantidades. */
export function sumar(a: CantidadExacta, b: CantidadExacta): CantidadExacta {
  return fraccion(a.numerador * b.denominador + b.numerador * a.denominador, a.denominador * b.denominador)
}

/**
 * S22: cómo se ve una cantidad: redondeada a 2 decimales como mucho, la mitad para arriba, con coma, sin separador de
 * miles y sin ceros de más («225», «0,75», «0,33»). Si es mayor que cero y redondeada da 0, «0,01».
 */
export function textoDeCantidadExacta({ numerador, denominador }: CantidadExacta): string {
  const redondeada = (numerador * 200n + denominador) / (denominador * 2n)
  const centesimos = redondeada === 0n && numerador > 0n ? 1n : redondeada
  const entera = centesimos / 100n
  const decimales = String(centesimos % 100n).padStart(2, '0').replace(/0+$/, '')
  return decimales === '' ? String(entera) : `${entera},${decimales}`
}
