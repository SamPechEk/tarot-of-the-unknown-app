/// <reference lib="webworker" />
import referencias from '../data/firmas-cartas.json'
import { comparar, confianza, extraerFirma, type Referencia } from './scannerAlgorithm'
import { variantesFoto, girar, recortar, type Region } from './scannerImagen'
export type SolicitudScanner = { foto: Blob; encuadre?: Region; personales?: Referencia[] }

self.onmessage = async (event: MessageEvent<Blob | SolicitudScanner>) => {
  try {
    const datos = event.data instanceof Blob ? { foto: event.data } : event.data
    const bitmap = await createImageBitmap(datos.foto)
    const escala = Math.min(1, 480 / bitmap.width, 840 / bitmap.height)
    const ancho = Math.max(1, Math.round(bitmap.width * escala)),
      alto = Math.max(1, Math.round(bitmap.height * escala))
    const canvas = new OffscreenCanvas(ancho, alto)
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) throw new Error('No se pudo preparar la foto.')
    ctx.drawImage(bitmap, 0, 0, ancho, alto)
    bitmap.close()
    const imagen = { datos: ctx.getImageData(0, 0, ancho, alto).data, ancho, alto }
    const encuadre = datos.encuadre
      ? {
          x: datos.encuadre.x * ancho,
          y: datos.encuadre.y * alto,
          ancho: datos.encuadre.ancho * ancho,
          alto: datos.encuadre.alto * alto,
        }
      : undefined
    const variantes = variantesFoto(imagen, encuadre),
      firmas = variantes.map((i) => extraerFirma(i.datos, i.ancho, i.alto))
    const base = recortar(imagen, encuadre),
      opuesta = girar(base, 180)
    const candidatas = comparar(firmas, [...referencias, ...(datos.personales || [])])
    self.postMessage({
      candidatas,
      ...confianza(candidatas),
      firma: extraerFirma(base.datos, base.ancho, base.alto),
      opuesta: extraerFirma(opuesta.datos, opuesta.ancho, opuesta.alto),
    })
  } catch {
    self.postMessage({
      error: 'No se pudo analizar esta imagen. Prueba con otra foto o elige la carta manualmente.',
    })
  }
}
