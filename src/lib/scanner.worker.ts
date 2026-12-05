/// <reference lib="webworker" />
import firmas from '../data/firmas-cartas.json'
import { ALTO, ANCHO, comparar, extraerFirma } from './scannerAlgorithm'

self.onmessage = async (event: MessageEvent<Blob>) => {
  try {
    const bitmap = await createImageBitmap(event.data)
    const canvas = new OffscreenCanvas(ANCHO, ALTO)
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) throw new Error('No se pudo preparar la foto.')
    const ratio = ANCHO / ALTO
    let sw = bitmap.width,
      sh = bitmap.height
    if (sw / sh > ratio) sw = sh * ratio
    else sh = sw / ratio
    ctx.drawImage(
      bitmap,
      (bitmap.width - sw) / 2,
      (bitmap.height - sh) / 2,
      sw,
      sh,
      0,
      0,
      ANCHO,
      ALTO,
    )
    bitmap.close()
    const firma = extraerFirma(ctx.getImageData(0, 0, ANCHO, ALTO).data)
    self.postMessage({ candidatas: comparar(firma, firmas) })
  } catch {
    self.postMessage({
      error: 'No se pudo analizar esta imagen. Prueba con otra foto o elige la carta manualmente.',
    })
  }
}
