import { it, expect, vi, afterEach } from 'vitest'
import sharp from 'sharp'
import referencias from '../data/firmas-cartas.json'
import { comparar, extraerFirma, confianza } from '../lib/scannerAlgorithm'
import { calidad, diferencia, detectarContorno, variantesFoto } from '../lib/scannerImagen'
import { recordarCorreccion, referenciasPersonales } from '../lib/scannerPersonal'
import { reanudarBarajaLibre, sacarCartaLibre } from '../lib/baraja'
import { guardarLectura, historial } from '../lib/storage'
import { crearCaso } from '../../scripts/scanner-casos'
import type { Lectura } from '../data/types'
afterEach(() => vi.unstubAllGlobals())
function memoria() {
  const mapa = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => mapa.get(k) || null,
    setItem: (k: string, v: string) => mapa.set(k, v),
  })
  vi.stubGlobal('window', new EventTarget())
  return mapa
}
it('mide la luz, la nitidez y el movimiento sin confundir una superficie lisa con una carta', async () => {
  const oscuro = { datos: new Uint8ClampedArray(48 * 84 * 4).fill(8), ancho: 48, alto: 84 }
  expect(calidad(oscuro).adecuada).toBe(false)
  const datos = await sharp('public/cartas/T00_TheFool.jpg')
    .resize(48, 84)
    .ensureAlpha()
    .raw()
    .toBuffer()
  const buena = calidad({ datos: new Uint8ClampedArray(datos), ancho: 48, alto: 84 })
  expect(buena.adecuada).toBe(true)
  expect(diferencia(buena.gris, buena.gris)).toBe(0)
  expect(diferencia(buena.gris, calidad(oscuro).gris)).toBeGreaterThan(30)
})
it('rectifica una carta en ángulo, conserva ambas orientaciones y respalda el contorno ausente', async () => {
  for (const invertida of [false, true]) {
    const imagen = await crearCaso('T00_TheFool', 'angulo', invertida)
    expect(detectarContorno(imagen)).not.toBeNull()
    const candidatas = comparar(
      variantesFoto(imagen).map((i) => extraerFirma(i.datos, i.ancho, i.alto)),
      referencias,
    )
    expect(candidatas[0]).toMatchObject({
      cartaId: 'T00_TheFool',
      orientacion: invertida ? 'invertida' : 'derecho',
    })
  }
  const vacia = { datos: new Uint8ClampedArray(144 * 252 * 4), ancho: 144, alto: 252 }
  expect(detectarContorno(vacia)).toBeNull()
  expect(variantesFoto(vacia)).toHaveLength(3)
  expect(confianza([]).baja).toBe(true)
  expect(
    confianza([
      { cartaId: 'a', parecido: 90, orientacion: 'derecho' },
      { cartaId: 'b', parecido: 89, orientacion: 'derecho' },
    ]).ambigua,
  ).toBe(true)
})
it('recuerda como máximo tres firmas por carta, sin fotos, y prioriza una corrección confirmada', () => {
  const mapa = memoria(),
    foto = referencias[0]
  expect(comparar(foto.derecho, referencias)[0].cartaId).toBe(foto.cartaId)
  for (let i = 0; i < 5; i++)
    expect(
      recordarCorreccion(referencias[1].cartaId, 'derecho', foto.derecho, foto.invertida),
    ).toBe(true)
  expect(referenciasPersonales()).toHaveLength(3)
  expect(comparar(foto.derecho, [...referencias, ...referenciasPersonales()])[0].cartaId).toBe(
    referencias[1].cartaId,
  )
  expect(
    comparar(foto.invertida, [...referencias, ...referenciasPersonales()])[0].orientacion,
  ).toBe('invertida')
  expect([...mapa.values()].join('')).not.toContain('data:')
  mapa.set('totu:v1:scanner-personales', '{corrupto')
  expect(referenciasPersonales()).toEqual([])
})
it('ampliar consume solo el mazo restante y actualiza la entrada conservando fecha y retirando IA anterior', () => {
  memoria()
  const carta = { cartaId: 'T00_TheFool', orientacion: 'derecho' as const, posicion: 'Carta 1' }
  const original: Lectura = {
    id: 'continuacion',
    fechaISO: '2026-12-01T10:00:00.000Z',
    tipo: 'libre',
    origen: 'digital',
    pregunta: 'Mi pregunta',
    cartas: [carta],
    ia: { clasica: { texto: 'Una carta', modelo: 'simulado' } },
  }
  guardarLectura(original)
  const nueva = sacarCartaLibre(reanudarBarajaLibre(original.cartas), false)
  expect(nueva.cartas[0]).toEqual(carta)
  expect(new Set(nueva.cartas.map((c) => c.cartaId)).size).toBe(2)
  guardarLectura({ ...original, cartas: nueva.cartas, ia: {} })
  expect(historial()).toHaveLength(1)
  expect(historial()[0]).toMatchObject({ id: original.id, fechaISO: original.fechaISO, ia: {} })
  expect(historial()[0].cartas).toHaveLength(2)
})
