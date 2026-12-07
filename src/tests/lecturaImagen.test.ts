import { describe, expect, it } from 'vitest'
import { cartas, type Lectura, type TipoTirada } from '../data/types'
import { lecturaCompleta, mismaLectura, modosConRespuesta } from '../lib/lecturaImagen'
import { limitarTextoCompartir } from '../lib/textoCompartir'
import { posicionLibre, posiciones } from '../lib/baraja'

function ejemplo(
  tipo: TipoTirada = 'tres_cartas',
  n = tipo === 'libre' ? 5 : posiciones[tipo].length,
): Lectura {
  return {
    id: 'ejemplo',
    fechaISO: '2026-07-20T12:00:00.000Z',
    tipo,
    pregunta: '',
    ia: {},
    cartas: cartas.slice(0, n).map((c, i) => ({
      cartaId: c.id,
      orientacion: 'derecho',
      posicion: tipo === 'libre' ? posicionLibre(i) : posiciones[tipo][i],
    })),
  }
}
describe('lecturas que se pueden compartir', () => {
  it.each(['dia', 'tres_cartas', 'cruz_celta', 'libre', 'escaneo'] as TipoTirada[])(
    'acepta una lectura completa de tipo %s',
    (tipo) => expect(lecturaCompleta(ejemplo(tipo))).toBe(true),
  )
  it('acepta entre una y diez cartas libres y rechaza cero y once', () => {
    for (let n = 0; n <= 11; n++)
      expect(lecturaCompleta(ejemplo('libre', n))).toBe(n >= 1 && n <= 10)
  })
  it('rechaza una tirada fija incompleta, duplicados, carta inexistente y fecha inválida', () => {
    expect(lecturaCompleta(ejemplo('tres_cartas', 2))).toBe(false)
    const l = ejemplo()
    l.cartas[1].cartaId = l.cartas[0].cartaId
    expect(lecturaCompleta(l)).toBe(false)
    l.cartas[1].cartaId = 'no-existe'
    expect(lecturaCompleta(l)).toBe(false)
    expect(lecturaCompleta({ ...ejemplo(), fechaISO: 'sin fecha' })).toBe(false)
  })
  it('no considera guardados los cambios de pregunta, cartas u orientación', () => {
    const l = ejemplo()
    expect(mismaLectura(l, { ...l, origen: 'digital' })).toBe(true)
    expect(mismaLectura(l, { ...l, pregunta: 'Otra pregunta' })).toBe(false)
    expect(
      mismaLectura(l, { ...l, cartas: l.cartas.map((c) => ({ ...c, orientacion: 'invertida' })) }),
    ).toBe(false)
  })
})
describe('interpretación corta de IA para la imagen', () => {
  it('no inventa un cierre sin respuesta ni con una respuesta vacía', () => {
    const l = ejemplo()
    expect(limitarTextoCompartir('')).toBe('')
    l.ia.clasica = { texto: '  ', modelo: 'prueba' }
    expect(modosConRespuesta(l)).toEqual([])
  })
  it('enumera las interpretaciones que se pueden resumir y conserva un relato nuevo completo', () => {
    const l = ejemplo()
    l.ia.clasica = {
      texto: 'Esto no se comparte.\r\n\r\nEste es el cierre.\r\nUna segunda línea.',
      modelo: 'prueba',
    }
    l.ia.consejo = { texto: 'Otro inicio.\n\nOtro cierre.', modelo: 'prueba' }
    expect(limitarTextoCompartir('Primera frase.\n\nSegunda frase.')).toBe(
      'Primera frase. Segunda frase.',
    )
    expect(modosConRespuesta(l)).toEqual(['clasica', 'consejo'])
  })
  it('limita a 60 palabras y 300 caracteres sin partir un emoji', () => {
    const cierre = limitarTextoCompartir('🌿'.repeat(350))
    expect(Array.from(cierre)).toHaveLength(300)
    expect(cierre.endsWith('…')).toBe(true)
    expect(cierre).not.toContain('�')
    expect(limitarTextoCompartir('a '.repeat(100)).split(/\s+/u)).toHaveLength(60)
  })
})
