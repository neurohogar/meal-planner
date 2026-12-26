import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  alDesplazarse,
  alTocarAlgoQueSeRecuerda,
  alturaActual,
  elFocoSePerdio,
  enfocar,
  irALaAltura,
  llevarALaVistaYEnfocar,
  marcado,
  marcadoQueEmpieza,
  soltarElFoco,
} from '../../src/adapters/pantalla'

class ElementoFalso {
  dataset: Record<string, string> = {}
  enfoques: unknown[] = []
  centrado: unknown[] = []
  soltado = 0
  constructor(public vuelve?: ElementoFalso) {}
  closest(selector: string) {
    return selector === '[data-vuelve]' ? this.vuelve ?? null : null
  }
  focus(opciones: unknown) {
    this.enfoques.push(opciones)
    documento.activeElement = this.enfocable ? this : documento.activeElement
  }
  enfocable = true
  scrollIntoView(opciones: unknown) {
    this.centrado.push(opciones)
  }
  blur() {
    this.soltado++
    documento.activeElement = null
  }
}

const documento: {
  activeElement: unknown
  body: unknown
  buscado: string[]
  elemento: ElementoFalso | null
  oyentes: { tipo: string; f: (e: unknown) => void; opciones: unknown }[]
  quitados: { tipo: string; opciones: unknown }[]
} = { activeElement: null, body: { cuerpo: true }, buscado: [], elemento: null, oyentes: [], quitados: [] }

function preparar() {
  documento.activeElement = null
  documento.buscado = []
  documento.elemento = null
  documento.oyentes = []
  documento.quitados = []
  const ventana = { scrollY: 123, scrollTo: vi.fn(), oyentes: [] as unknown[][], quitados: [] as unknown[][] }
  vi.stubGlobal('window', ventana)
  vi.stubGlobal('Element', ElementoFalso)
  vi.stubGlobal('HTMLElement', ElementoFalso)
  vi.stubGlobal('document', {
    get activeElement() {
      return documento.activeElement
    },
    body: documento.body,
    querySelector(selector: string) {
      documento.buscado.push(selector)
      return documento.elemento
    },
    addEventListener(tipo: string, f: (e: unknown) => void, opciones: unknown) {
      documento.oyentes.push({ tipo, f, opciones })
    },
    removeEventListener(tipo: string, f: unknown, opciones: unknown) {
      documento.quitados.push({ tipo, opciones })
      documento.oyentes = documento.oyentes.filter((o) => o.f !== f)
    },
  })
  vi.stubGlobal('addEventListener', (...args: unknown[]) => ventana.oyentes.push(args))
  vi.stubGlobal('removeEventListener', (...args: unknown[]) => ventana.quitados.push(args))
  return ventana
}

afterEach(() => vi.unstubAllGlobals())

describe('adapters/pantalla', () => {
  it('lee y fija la altura de la ventana', () => {
    const v = preparar()
    expect(alturaActual()).toBe(123)
    irALaAltura(40)
    expect(v.scrollTo).toHaveBeenCalledWith(0, 40)
  })

  it('arma selectores con las comillas y barras del valor escapadas', () => {
    expect(marcado('dia', '2026-12-10')).toBe('[data-dia="2026-12-10"]')
    expect(marcado('x', 'a"b\\c')).toBe('[data-x="a\\"b\\\\c"]')
    expect(marcadoQueEmpieza('receta', 'ab"c')).toBe('[data-receta^="ab\\"c"]')
  })

  it('enfocar: false si no hay elemento; si lo hay lo enfoca sin desplazar y dice si quedó con el foco', () => {
    preparar()
    expect(enfocar('#a')).toBe(false)
    expect(documento.buscado).toEqual(['#a'])
    const e = new ElementoFalso()
    documento.elemento = e
    expect(enfocar('#b')).toBe(true)
    expect(e.enfoques).toEqual([{ preventScroll: true }])
    const sinFoco = new ElementoFalso()
    sinFoco.enfocable = false
    documento.elemento = sinFoco
    expect(enfocar('#c')).toBe(false)
    expect(sinFoco.enfoques).toHaveLength(1)
  })

  it('llevarALaVistaYEnfocar: false si no hay elemento; si lo hay lo centra, lo enfoca sin desplazar y da true', () => {
    preparar()
    expect(llevarALaVistaYEnfocar('#a')).toBe(false)
    const e = new ElementoFalso()
    documento.elemento = e
    expect(llevarALaVistaYEnfocar('#b')).toBe(true)
    expect(e.centrado).toEqual([{ block: 'center' }])
    expect(e.enfoques).toEqual([{ preventScroll: true }])
    const sinFoco = new ElementoFalso()
    sinFoco.enfocable = false
    documento.elemento = sinFoco
    expect(llevarALaVistaYEnfocar('#c')).toBe(true)
  })

  it('alTocarAlgoQueSeRecuerda escucha en captura, avisa el valor y se puede dejar de escuchar', () => {
    preparar()
    const alTocar = vi.fn()
    const dejar = alTocarAlgoQueSeRecuerda(alTocar)
    expect(documento.oyentes).toHaveLength(1)
    expect(documento.oyentes[0].tipo).toBe('click')
    expect(documento.oyentes[0].opciones).toBe(true)
    const escuchar = documento.oyentes[0].f
    const marcadoElemento = new ElementoFalso()
    marcadoElemento.dataset.vuelve = 'dia:1'
    escuchar({ target: new ElementoFalso(marcadoElemento) })
    expect(alTocar).toHaveBeenCalledExactlyOnceWith('dia:1')
    // Sin data-vuelve, con valor vacío, o un blanco que no es un elemento: no avisa.
    escuchar({ target: new ElementoFalso() })
    const vacio = new ElementoFalso()
    vacio.dataset.vuelve = ''
    escuchar({ target: new ElementoFalso(vacio) })
    escuchar({ target: { nodo: 'texto' } })
    expect(alTocar).toHaveBeenCalledTimes(1)
    expect(typeof dejar).toBe('function')
    dejar()
    expect(documento.quitados).toEqual([{ tipo: 'click', opciones: true }])
    expect(documento.oyentes).toHaveLength(0)
  })

  it('elFocoSePerdio: sin foco o en el body, sí; en un elemento, no', () => {
    preparar()
    documento.activeElement = null
    expect(elFocoSePerdio()).toBe(true)
    documento.activeElement = documento.body
    expect(elFocoSePerdio()).toBe(true)
    documento.activeElement = new ElementoFalso()
    expect(elFocoSePerdio()).toBe(false)
  })

  it('soltarElFoco suelta el foco del campo y no hace nada si no hay un elemento enfocado', () => {
    preparar()
    const e = new ElementoFalso()
    documento.activeElement = e
    soltarElFoco()
    expect(e.soltado).toBe(1)
    documento.activeElement = documento.body
    expect(() => soltarElFoco()).not.toThrow()
  })

  it('alDesplazarse escucha el scroll pasivo y devuelve cómo dejar de escuchar', () => {
    const v = preparar()
    const f = () => {}
    const dejar = alDesplazarse(f)
    expect(v.oyentes).toEqual([['scroll', f, { passive: true }]])
    expect(typeof dejar).toBe('function')
    dejar()
    expect(v.quitados).toEqual([['scroll', f]])
  })
})
