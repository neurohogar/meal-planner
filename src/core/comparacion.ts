const MARCAS = /\p{M}/gu

function sinAcentos(letra: string): string {
  return letra === 'ñ' ? letra : letra.normalize('NFD').replace(MARCAS, '')
}

/**
 * S8, S12, S13, S17: la única clave para comparar nombres, ordenar, buscar y sugerir:
 * sin espacios de los bordes, sin mayúsculas y sin acentos. La eñe es una letra y se conserva.
 */
export function claveDeComparacion(texto: string): string {
  return [...texto.trim().toLocaleLowerCase('es').normalize('NFC')].map(sinAcentos).join('')
}

/** S13, S17: el texto buscado aparece en cualquier parte, comparando con la clave. */
export function contiene(texto: string, buscado: string): boolean {
  return claveDeComparacion(texto).includes(claveDeComparacion(buscado))
}
