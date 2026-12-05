import { readFile, writeFile, mkdir } from 'node:fs/promises'
import sharp from 'sharp'
import { ALTO, ANCHO, extraerFirma } from '../src/lib/scannerAlgorithm.ts'
const datos = JSON.parse(await readFile('src/data/cartas.json', 'utf8'))
const firmas = []
for (const c of datos.cartas) {
  const imagen = sharp(`public/cartas/${c.id}.jpg`)
  const derecho = await imagen
    .clone()
    .resize(ANCHO, ALTO, { fit: 'cover' })
    .ensureAlpha()
    .raw()
    .toBuffer()
  const invertida = await imagen
    .clone()
    .rotate(180)
    .resize(ANCHO, ALTO, { fit: 'cover' })
    .ensureAlpha()
    .raw()
    .toBuffer()
  firmas.push({ cartaId: c.id, derecho: extraerFirma(derecho), invertida: extraerFirma(invertida) })
}
await writeFile('src/data/firmas-cartas.json', JSON.stringify(firmas))
await mkdir('public/icons', { recursive: true })
// Recorte del arte real de El Sol, con fondo bosque para los iconos instalables.
for (const size of [192, 512])
  await sharp('public/cartas/T19_TheSun.jpg')
    .resize(Math.round(size * 0.64), Math.round(size * 0.8), { fit: 'cover', position: 'centre' })
    .extend({
      top: Math.round(size * 0.1),
      bottom: size - Math.round(size * 0.8) - Math.round(size * 0.1),
      left: Math.round(size * 0.18),
      right: size - Math.round(size * 0.64) - Math.round(size * 0.18),
      background: '#1e3a2f',
    })
    .png()
    .toFile(`public/icons/icon-${size}.png`)
await sharp('public/icons/icon-192.png')
  .resize(180, 180)
  .toFile('public/icons/apple-touch-icon.png')
console.log('78 firmas (derecho + invertida) e iconos PWA generados.')
