import { describe, it, expect, vi, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { cartas } from '../data/types'
import { cartaDelDia, fechaLocal } from '../lib/cartaDelDia'
import { barajar } from '../lib/baraja'
import { buscarCartas, categorias } from '../lib/busqueda'
import { significado, conjunta } from '../lib/interpretacion'
import { guardarLectura, historial, leer } from '../lib/storage'
import { claveIA } from '../lib/claveIA'
import type { Lectura } from '../data/types'

afterEach(() => vi.unstubAllGlobals())
describe('Fuente de verdad y carta diaria', () => {
  it('conserva byte a byte los datos originales y sus 78 cartas', () => {
    expect(cartas).toHaveLength(78)
    expect(createHash('sha256').update(readFileSync('src/data/cartas.json')).digest('hex')).toBe(
      '82615bd4d9abab2c9132d61245d3b5864e586a5b5a1da149bc6c64e98848beb8',
    )
  })
  it('permanece estable dentro de cada día y cambia en 400 medianoches consecutivas', () => {
    for (let i = 0; i < 400; i++) {
      const dia = new Date(2026, 0, i + 1, 0, 0, 0),
        noche = new Date(2026, 0, i + 1, 23, 59, 59),
        siguiente = new Date(2026, 0, i + 2)
      expect(cartaDelDia(dia).id).toBe(cartaDelDia(noche).id)
      expect(cartaDelDia(dia).id).not.toBe(cartaDelDia(siguiente).id)
      expect(fechaLocal(dia)).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })
  it('los textos de cada orientación son literales', () => {
    for (const c of cartas) {
      expect(significado({ cartaId: c.id, orientacion: 'derecho', posicion: '' })).toBe(
        c.al_derecho,
      )
      expect(significado({ cartaId: c.id, orientacion: 'invertida', posicion: '' })).toBe(
        c.invertida,
      )
    }
  })
})
describe('Búsqueda y barajado', () => {
  it('encuentra las 78 cartas por nombre y respeta los cinco conteos', () => {
    for (const c of cartas) expect(buscarCartas(c.nombre)).toContain(c)
    for (const [id, , n] of categorias) expect(buscarCartas('', id)).toHaveLength(n)
    expect(buscarCartas('SACERDOTISA')).toEqual(buscarCartas('sacerdótisa'))
    expect(buscarCartas('sin-coincidencia-imposible')).toHaveLength(0)
    expect(buscarCartas('beatrice')[0].nombre).toBe('La Sacerdotisa')
  })
  it.each([
    ['dia', 1],
    ['tres_cartas', 3],
    ['cruz_celta', 10],
  ] as const)('%s no repite carta en 500 tiradas y respeta el toggle', (tipo, n) => {
    for (let i = 0; i < 500; i++) {
      const tirada = barajar(tipo, false)
      expect(tirada).toHaveLength(n)
      expect(new Set(tirada.map((c) => c.cartaId)).size).toBe(n)
      expect(tirada.every((c) => c.orientacion === 'derecho')).toBe(true)
    }
    expect(barajar(tipo, true, () => 0.29).every((c) => c.orientacion === 'invertida')).toBe(true)
    expect(barajar(tipo, true, () => 0.3).every((c) => c.orientacion === 'derecho')).toBe(true)
  })
  it('la lectura conjunta cuenta elementos, mayores e invertidas sin añadir significados', () => {
    const cs = [
      { cartaId: cartas[0].id, orientacion: 'derecho' as const, posicion: 'Inicio' },
      { cartaId: cartas[22].id, orientacion: 'invertida' as const, posicion: 'Final' },
    ]
    expect(conjunta(cs).elementos).toEqual({ 'Arcanos Mayores': 1, fuego: 1 })
    expect(conjunta(cs).recorrido[0].palabras).toBe(cartas[0].palabras_clave.join(' · '))
  })
})
describe('Persistencia', () => {
  it('guarda una sola entrada, actualiza IA, reabre y tolera datos corruptos', () => {
    const map = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => map.get(k) || null,
      setItem: (k: string, v: string) => map.set(k, v),
    })
    vi.stubGlobal('window', new EventTarget())
    const l: Lectura = {
      id: 'prueba',
      fechaISO: new Date().toISOString(),
      tipo: 'dia',
      pregunta: '',
      cartas: barajar('dia', false),
      ia: {},
    }
    guardarLectura(l)
    guardarLectura({ ...l, ia: { clasica: { texto: 'Prueba', modelo: 'modelo' } } })
    expect(historial()).toHaveLength(1)
    expect(historial()[0].ia.clasica?.texto).toBe('Prueba')
    expect(historial()[0].origen).toBe('digital')
    guardarLectura({ ...l, origen: 'fisico' })
    expect(historial()).toHaveLength(1)
    expect(historial()[0].origen).toBe('fisico')
    expect(historial()[0].ia.clasica?.texto).toBe('Prueba')
    map.set('totu:v1:historial', '{invalido')
    expect(historial()).toEqual([])
    map.set('totu:v1:historial', '[{"id":"rota"}]')
    expect(historial()).toEqual([])
    expect(leer('no-existe', false)).toBe(false)
  })
  it('normaliza la caché IA y preserva orden, orientación y posición', () => {
    const p = {
      tipoTirada: 'dia' as const,
      modo: 'clasica' as const,
      pregunta: '  MI   pregunta ',
      cartas: [
        { nombre: 'El Loco', orientacion: 'derecho' as const, posicion: 'Mensaje principal' },
      ],
    }
    expect(claveIA(p)).toBe(claveIA({ ...p, pregunta: 'mi pregunta' }))
    expect(claveIA(p)).not.toBe(
      claveIA({ ...p, cartas: [{ ...p.cartas[0], orientacion: 'invertida' }] }),
    )
  })
})
