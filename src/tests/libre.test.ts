import { afterEach, describe, expect, it, vi } from 'vitest'
import { cartas, cartaPorId, tituloLectura, type Lectura, type PeticionIA } from '../data/types'
import {
  iniciarBarajaLibre,
  sacarCartaLibre,
  deshacerCartaLibre,
  posicionLibre,
  MAX_LIBRE,
} from '../lib/baraja'
import { conjunta } from '../lib/interpretacion'
import { guardarLectura, historial } from '../lib/storage'
import { validarPeticion } from '../../server/solicitud'

afterEach(() => vi.unstubAllGlobals())

describe('Mazo incremental de la tirada libre', () => {
  it('reparte una a una sin repeticiones, sin mutar el mazo y bloquea la undécima', () => {
    for (let intento = 0; intento < 100; intento++) {
      const inicial = iniciarBarajaLibre()
      let estado = inicial
      expect(inicial.restantes).toHaveLength(78)
      for (let i = 0; i < MAX_LIBRE; i++) {
        const previa = estado
        estado = sacarCartaLibre(estado, false)
        expect(estado.cartas).toHaveLength(i + 1)
        expect(estado.restantes).toHaveLength(77 - i)
        expect(estado.cartas.at(-1)).toMatchObject({
          posicion: posicionLibre(i),
          orientacion: 'derecho',
        })
        expect(previa.cartas).toHaveLength(i)
      }
      expect(
        new Set([...estado.cartas.map((c) => c.cartaId), ...estado.restantes.map((c) => c.id)])
          .size,
      ).toBe(78)
      expect(sacarCartaLibre(estado, true)).toBe(estado)
      expect(inicial.cartas).toEqual([])
      expect(inicial.restantes).toHaveLength(78)
    }
  })
  it('deshace únicamente la última y la devuelve al mazo sin duplicar las cartas activas', () => {
    let estado = iniciarBarajaLibre(() => 0.5)
    expect(deshacerCartaLibre(estado)).toBe(estado)
    for (let i = 0; i < 5; i++) estado = sacarCartaLibre(estado, false)
    const anterior = estado.cartas.slice(0, -1)
    const deshecha = deshacerCartaLibre(estado)
    expect(deshecha.cartas).toEqual(anterior)
    expect(deshecha.restantes[0].id).toBe(estado.cartas.at(-1)!.cartaId)
    const nueva = sacarCartaLibre(deshecha, true, () => 0.1)
    expect(nueva.cartas.slice(0, -1)).toEqual(anterior)
    expect(nueva.cartas.at(-1)).toMatchObject({ posicion: 'Carta 5', orientacion: 'invertida' })
    expect(new Set(nueva.cartas.map((c) => c.cartaId)).size).toBe(5)
    expect(estado.cartas).toHaveLength(5)
  })
  it('respeta el toggle y el umbral del 30 % al sacar cada carta', () => {
    const estado = iniciarBarajaLibre()
    expect(sacarCartaLibre(estado, false, () => 0).cartas[0].orientacion).toBe('derecho')
    expect(sacarCartaLibre(estado, true, () => 0.29).cartas[0].orientacion).toBe('invertida')
    expect(sacarCartaLibre(estado, true, () => 0.3).cartas[0].orientacion).toBe('derecho')
  })
})

function peticion(n: number): PeticionIA {
  return {
    tipoTirada: 'libre',
    modo: 'clasica',
    pregunta: '¿Qué necesito comprender?',
    cartas: cartas
      .slice(0, n)
      .map((c, i) => ({ nombre: c.nombre, orientacion: 'derecho', posicion: posicionLibre(i) })),
  }
}
describe('API e historial de la secuencia libre', () => {
  it('acepta de una a diez cartas ordenadas y rechaza vacías, once, duplicadas o posiciones fijas', () => {
    for (let n = 1; n <= MAX_LIBRE; n++) expect(validarPeticion(peticion(n))).toBe(true)
    expect(validarPeticion(peticion(0))).toBe(false)
    expect(validarPeticion(peticion(11))).toBe(false)
    const duplicada = peticion(3)
    duplicada.cartas[1].nombre = duplicada.cartas[0].nombre
    expect(validarPeticion(duplicada)).toBe(false)
    const posiciones = peticion(3)
    posiciones.cartas[0].posicion = '1. Pasado'
    expect(validarPeticion(posiciones)).toBe(false)
    const extras = { ...peticion(1), significado: 'Contenido externo' }
    expect(validarPeticion(extras)).toBe(false)
  })
  it('mantiene en orden las palabras literales, los elementos y el conteo de orientaciones', () => {
    const seleccion = [0, 22, 36].map((n, i) => ({
      cartaId: cartas[n].id,
      orientacion: i === 1 ? ('invertida' as const) : ('derecho' as const),
      posicion: posicionLibre(i),
    }))
    const lectura = conjunta(seleccion)
    expect(lectura.resumen).toBe('1 Arcanos Mayores y 2 Arcanos Menores. 1 cartas invertidas.')
    expect(lectura.elementos).toEqual({ 'Arcanos Mayores': 1, fuego: 1, agua: 1 })
    expect(lectura.recorrido).toEqual(
      seleccion.map((c) => ({
        posicion: c.posicion,
        palabras: cartaPorId(c.cartaId).palabras_clave.join(' · '),
      })),
    )
  })
  it.each(['digital', 'fisico'] as const)(
    'guarda y reabre %s sin duplicar entradas ni perder IA',
    (origen) => {
      const mapa = new Map<string, string>()
      vi.stubGlobal('localStorage', {
        getItem: (k: string) => mapa.get(k) || null,
        setItem: (k: string, v: string) => mapa.set(k, v),
      })
      vi.stubGlobal('window', new EventTarget())
      let estado = iniciarBarajaLibre()
      for (let i = 0; i < 3; i++) estado = sacarCartaLibre(estado, true, () => 0.1)
      const lectura: Lectura = {
        id: 'libre-prueba',
        fechaISO: new Date().toISOString(),
        tipo: 'libre',
        origen,
        pregunta: 'Mi pregunta',
        cartas: estado.cartas,
        ia: {},
      }
      guardarLectura(lectura)
      guardarLectura({
        ...lectura,
        ia: { clasica: { texto: 'Prueba simulada', modelo: 'simulado' } },
      })
      expect(historial()).toEqual([
        { ...lectura, ia: { clasica: { texto: 'Prueba simulada', modelo: 'simulado' } } },
      ])
      expect(tituloLectura(lectura)).toBe('Tirada libre (3 cartas)')
      expect(tituloLectura({ ...lectura, cartas: lectura.cartas.slice(0, 1) })).toBe(
        'Tirada libre (1 carta)',
      )
      mapa.set(
        'totu:v1:historial',
        JSON.stringify([
          { ...lectura, cartas: [] },
          { ...lectura, cartas: [...lectura.cartas, lectura.cartas[0]] },
        ]),
      )
      expect(historial()).toEqual([])
    },
  )
})
