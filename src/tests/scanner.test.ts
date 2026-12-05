import { it, expect } from 'vitest'
import sharp from 'sharp'
import firmas from '../data/firmas-cartas.json'
import { ALTO, ANCHO, comparar, extraerFirma } from '../lib/scannerAlgorithm'
it('genera 78 firmas dobles normalizadas y devuelve tres candidatas acotadas', () => {
  expect(firmas).toHaveLength(78)
  for (const r of firmas)
    for (const f of [r.derecho, r.invertida]) {
      expect(f.hash).toHaveLength(64)
      expect(f.histograma).toHaveLength(64)
      expect(f.histograma.reduce((a, b) => a + b, 0)).toBeCloseTo(1)
    }
  const candidatas = comparar(firmas[0].derecho, firmas)
  expect(candidatas).toHaveLength(3)
  expect(candidatas[0].cartaId).toBe('T00_TheFool')
  expect(candidatas.every((c) => c.parecido >= 0 && c.parecido <= 100)).toBe(true)
})
it('reconoce las 78 imágenes tanto al derecho como rotadas', async () => {
  for (const ref of firmas)
    for (const grados of [0, 180]) {
      const raw = await sharp(`public/cartas/${ref.cartaId}.jpg`)
        .rotate(grados)
        .resize(ANCHO, ALTO, { fit: 'cover' })
        .ensureAlpha()
        .raw()
        .toBuffer()
      const candidatas = comparar(extraerFirma(raw), firmas)
      expect(candidatas[0].cartaId).toBe(ref.cartaId)
      expect(candidatas[0].orientacion).toBe(grados ? 'invertida' : 'derecho')
    }
})
