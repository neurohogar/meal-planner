import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { confirmarCambio, confirmarSalida } from '../../src/core/decisiones'
import {
  aQuienesPuedeSacar,
  esLaUltimaPersona,
  quienPuedeSacar,
  quitarMiembro,
  sacarMiembro,
  sumarMiembro,
  type Grupo,
  type Persona,
} from '../../src/core/grupo'
import { validarNombreDeGrupo } from '../../src/core/nombre-grupo'

const personas = fc
  .uniqueArray(fc.integer({ min: 0, max: 50 }), { maxLength: 8 })
  .map((ids): Persona[] => ids.map((n) => ({ id: `p${n}`, nombre: `Persona ${n}`, foto: null })))
const grupos = fc
  .record({ nombre: fc.string({ minLength: 1 }), codigo: fc.string({ minLength: 1 }), miembros: personas })
  .map((g): Grupo => ({ id: 'g1', ...g }))
const grupoNoVacio = grupos.filter((g) => g.miembros.length > 0)
const idsDe = (g: Grupo) => g.miembros.map((m) => m.id)

describe('orden de llegada', () => {
  it('sumar deja a quien llega al final y no toca el orden anterior', async () => {
    await fc.assert(
      fc.property(grupos, fc.constant({ id: 'nueva', nombre: 'Nueva', foto: null }), (g, p) => {
        expect(idsDe(sumarMiembro(g, p))).toEqual([...idsDe(g), 'nueva'])
      }),
    )
  })

  it('sumar a quien ya es miembro no cambia nada (idempotente)', async () => {
    await fc.assert(
      fc.property(grupoNoVacio, fc.nat(), (g, i) => {
        const p = g.miembros[i % g.miembros.length]!
        expect(sumarMiembro(g, p)).toEqual(g)
        expect(sumarMiembro(sumarMiembro(g, p), p)).toEqual(g)
      }),
    )
  })

  it('quitar no reordena a los demás y conserva el link', async () => {
    await fc.assert(
      fc.property(grupos, fc.nat(100), (g, n) => {
        const quitado = quitarMiembro(g, `p${n}`)
        expect(idsDe(quitado)).toEqual(idsDe(g).filter((id) => id !== `p${n}`))
        expect(quitado.codigo).toBe(g.codigo)
        expect(quitarMiembro(quitado, `p${n}`)).toEqual(quitado)
      }),
    )
  })

  it('sacar quita a la persona y reemplaza el link', async () => {
    await fc.assert(
      fc.property(grupos, fc.nat(100), fc.string(), (g, n, codigo) => {
        const sacado = sacarMiembro(g, `p${n}`, codigo)
        expect(sacado.codigo).toBe(codigo)
        expect(idsDe(sacado)).toEqual(idsDe(quitarMiembro(g, `p${n}`)))
      }),
    )
  })
})

describe('permiso de sacar', () => {
  it('lo tiene siempre la primera persona', async () => {
    await fc.assert(
      fc.property(grupos, (g) => {
        expect(quienPuedeSacar(g)).toBe(g.miembros[0])
      }),
    )
  })

  it('solo la primera puede sacar, y a todos los demás', async () => {
    await fc.assert(
      fc.property(grupoNoVacio, (g) => {
        for (const m of g.miembros) {
          const sacables = aQuienesPuedeSacar(g, m.id).map((p) => p.id)
          expect(sacables).toEqual(m === g.miembros[0] ? idsDe(g).slice(1) : [])
        }
      }),
    )
  })

  it('al sumar a alguien quien lo tenía lo conserva; al irse la primera pasa al que sigue', async () => {
    await fc.assert(
      fc.property(grupoNoVacio, (g) => {
        const primera = g.miembros[0]!
        expect(quienPuedeSacar(sumarMiembro(g, { id: 'nueva', nombre: 'N', foto: null }))).toBe(primera)
        expect(quienPuedeSacar(quitarMiembro(g, primera.id))).toBe(g.miembros[1])
      }),
    )
  })
})

describe('nombre del grupo', () => {
  it('acepta solo recortado y de 1 a 40 puntos de código', async () => {
    await fc.assert(
      fc.property(fc.string({ unit: 'binary', maxLength: 90 }), (escrito) => {
        const r = validarNombreDeGrupo(escrito)
        const recortado = escrito.trim()
        const largo = [...recortado].length
        expect(r.ok).toBe(largo >= 1 && largo <= 40)
        if (r.ok) expect(r.nombre).toBe(recortado)
      }),
    )
  })

  it('es idempotente: validar un nombre aceptado lo devuelve igual', async () => {
    await fc.assert(
      fc.property(fc.string({ maxLength: 60 }), (escrito) => {
        const r = validarNombreDeGrupo(escrito)
        if (r.ok) expect(validarNombreDeGrupo(r.nombre)).toEqual(r)
      }),
    )
  })

  it('los espacios en las puntas no cambian el resultado', async () => {
    await fc.assert(
      fc.property(fc.string({ maxLength: 60 }), fc.constantFrom('', ' ', '  ', '\t', '\n '), (escrito, espacio) => {
        expect(validarNombreDeGrupo(espacio + escrito + espacio)).toEqual(validarNombreDeGrupo(escrito))
      }),
    )
  })
})

describe('nunca se borra sin aviso visto', () => {
  it('salir borra el grupo solo si era la última persona y vio el aviso', async () => {
    await fc.assert(
      fc.property(grupoNoVacio, fc.nat(), fc.boolean(), (g, i, vio) => {
        const yo = g.miembros[i % g.miembros.length]!.id
        const r = confirmarSalida(g, yo, vio)
        const ultima = esLaUltimaPersona(g, yo)
        if (r.tipo === 'salir') {
          expect(r.borraElGrupo).toBe(ultima)
          if (r.borraElGrupo) expect(vio).toBe(true)
        } else {
          expect(ultima && !vio).toBe(true)
          expect(r.confirmacion.avisoDeBorrado).not.toBeNull()
        }
      }),
    )
  })

  it('cambiar de grupo borra el anterior solo si era la última persona y vio el aviso', async () => {
    await fc.assert(
      fc.property(grupoNoVacio, fc.nat(), fc.boolean(), fc.boolean(), (g, i, vio, existe) => {
        const yo = g.miembros[i % g.miembros.length]!.id
        const destino = existe ? { id: 'otro', nombre: 'Otro' } : null
        const r = confirmarCambio({ personaId: yo, grupoActual: g, grupoDelLink: destino, vioAvisoDeBorrado: vio })
        if (r.tipo === 'cambiar') {
          expect(r.borraElAnterior).toBe(esLaUltimaPersona(g, yo))
          if (r.borraElAnterior) expect(vio).toBe(true)
        }
        if (r.tipo === 'preguntar') expect(esLaUltimaPersona(g, yo) && !vio).toBe(true)
      }),
    )
  })
})
