import sharp from 'sharp'
import type { Imagen } from '../src/lib/scannerImagen.ts'
export const condiciones = [
  'frente',
  'angulo',
  'poca-luz',
  'luz-calida',
  'giro-12',
  'giro-menos-12',
  'reflejo',
  'desenfoque',
] as const
export type Condicion = (typeof condiciones)[number]
export async function crearCaso(
  cartaId: string,
  condicion: Condicion,
  invertida = false,
): Promise<Imagen> {
  let img = sharp(`public/cartas/${cartaId}.jpg`)
    .rotate(invertida ? 180 : 0)
    .resize(216, 378)
  if (condicion === 'poca-luz') img = img.modulate({ brightness: 0.38 })
  if (condicion === 'luz-calida')
    img = img.recomb([
      [1.12, 0, 0],
      [0, 0.96, 0],
      [0, 0, 0.7],
    ])
  if (condicion === 'desenfoque') img = img.blur(1.2)
  const original = await img.ensureAlpha().raw().toBuffer()
  if (
    condicion === 'frente' ||
    condicion === 'poca-luz' ||
    condicion === 'luz-calida' ||
    condicion === 'desenfoque'
  )
    return { datos: new Uint8ClampedArray(original), ancho: 216, alto: 378 }
  const ancho = 360,
    alto = 520,
    datos = new Uint8ClampedArray(ancho * alto * 4)
  let puntos =
    condicion === 'angulo'
      ? [
          [85, 42],
          [285, 80],
          [307, 456],
          [53, 475],
        ]
      : [
          [72, 60],
          [288, 60],
          [288, 438],
          [72, 438],
        ]
  if (condicion === 'giro-12' || condicion === 'giro-menos-12') {
    const a = ((condicion === 'giro-12' ? 12 : -12) * Math.PI) / 180
    puntos = puntos.map(([x, y]) => [
      (x - 180) * Math.cos(a) - (y - 249) * Math.sin(a) + 180,
      (x - 180) * Math.sin(a) + (y - 249) * Math.cos(a) + 249,
    ])
  }
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = puntos
  const dx1 = x1 - x2,
    dx2 = x3 - x2,
    dx3 = x0 - x1 + x2 - x3,
    dy1 = y1 - y2,
    dy2 = y3 - y2,
    dy3 = y0 - y1 + y2 - y3,
    den = dx1 * dy2 - dx2 * dy1
  const g = (dx3 * dy2 - dx2 * dy3) / den,
    h = (dx1 * dy3 - dx3 * dy1) / den
  const a = x1 - x0 + g * x1,
    b = x3 - x0 + h * x3,
    c = x0,
    d = y1 - y0 + g * y1,
    e = y3 - y0 + h * y3,
    f = y0
  const inv = [
    e - f * h,
    c * h - b,
    b * f - c * e,
    f * g - d,
    a - c * g,
    c * d - a * f,
    d * h - e * g,
    b * g - a * h,
    a * e - b * d,
  ]
  for (let y = 0; y < alto; y++)
    for (let x = 0; x < ancho; x++) {
      const i = (y * ancho + x) * 4,
        z = inv[6] * x + inv[7] * y + inv[8],
        u = (inv[0] * x + inv[1] * y + inv[2]) / z,
        v = (inv[3] * x + inv[4] * y + inv[5]) / z
      for (let ch = 0; ch < 3; ch++) {
        let color = [40, 53, 36][ch] + 6 * Math.sin(x * 0.1) * Math.cos(y * 0.13)
        if (u >= 0 && u <= 1 && v >= 0 && v <= 1) {
          color =
            original[
              (Math.min(377, Math.floor(v * 378)) * 216 + Math.min(215, Math.floor(u * 216))) * 4 +
                ch
            ]
          if (condicion === 'reflejo') {
            const reflejo = 0.5 * Math.exp(-((u - 0.67) ** 2 / 0.015 + (v - 0.38) ** 2 / 0.07))
            color = color * (1 - reflejo) + 255 * reflejo
          }
        }
        datos[i + ch] = color
      }
      datos[i + 3] = 255
    }
  return { datos, ancho, alto }
}
export async function archivoCaso(cartaId: string, condicion: Condicion, invertida = false) {
  const i = await crearCaso(cartaId, condicion, invertida)
  return sharp(i.datos, { raw: { width: i.ancho, height: i.alto, channels: 4 } })
    .jpeg({ quality: 92 })
    .toBuffer()
}
