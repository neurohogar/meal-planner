import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { descartarInvitacion, guardarInvitacionDeLaUrl, invitacionPendiente, linkDeInvitacion } from '../../src/adapters/invitacion'

let almacen: Map<string, string>
let replaceState: ReturnType<typeof vi.fn>

function entorno(href: string) {
  const url = new URL(href)
  vi.stubGlobal('location', { href, origin: url.origin })
  replaceState = vi.fn()
  vi.stubGlobal('history', { replaceState })
}

beforeEach(() => {
  almacen = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => almacen.get(k) ?? null,
    setItem: (k: string, v: string) => void almacen.set(k, v),
    removeItem: (k: string) => void almacen.delete(k),
  })
})
afterEach(() => vi.unstubAllGlobals())

describe('adapters/invitacion', () => {
  it('arma el link con el origen, la base y el código codificado', () => {
    entorno('https://app.test/x')
    expect(linkDeInvitacion('a b&c')).toBe(`https://app.test${import.meta.env.BASE_URL}?unirse=a%20b%26c`)
  })

  it('guarda el código de la URL y lo saca de la barra', () => {
    entorno('https://app.test/?unirse=abc&otro=1')
    guardarInvitacionDeLaUrl()
    expect(invitacionPendiente()).toBe('abc')
    expect(replaceState).toHaveBeenCalledTimes(1)
    expect(String(replaceState.mock.calls[0][2])).toBe('https://app.test/?otro=1')
  })

  it('con unirse vacío no guarda nada pero igual lo saca de la barra', () => {
    entorno('https://app.test/?unirse=')
    guardarInvitacionDeLaUrl()
    expect(invitacionPendiente()).toBeNull()
    expect(replaceState).toHaveBeenCalledTimes(1)
  })

  it('sin unirse no toca la barra ni lo guardado', () => {
    almacen.set('menu.invitacion', 'vieja')
    entorno('https://app.test/?otro=1')
    guardarInvitacionDeLaUrl()
    expect(replaceState).not.toHaveBeenCalled()
    expect(invitacionPendiente()).toBe('vieja')
  })

  it('sin invitación guardada devuelve null y descartar la borra', () => {
    expect(invitacionPendiente()).toBeNull()
    almacen.set('menu.invitacion', 'abc')
    expect(invitacionPendiente()).toBe('abc')
    descartarInvitacion()
    expect(invitacionPendiente()).toBeNull()
  })
})
