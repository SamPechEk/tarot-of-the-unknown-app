import { readFile, writeFile, mkdir } from 'node:fs/promises'
import sharp from 'sharp'
import { extraerFirma } from '../src/lib/scannerAlgorithm.ts'
const datos = JSON.parse(await readFile('src/data/cartas.json', 'utf8'))
const firmas = []
for (const c of datos.cartas) {
  const imagen = sharp(`public/cartas/${c.id}.jpg`)
  const firma = async (grados: number, variante = 0) => {
    let img = imagen.clone().rotate(grados).resize(144, 252, { fit: 'cover' })
    if (variante === 1) img = img.modulate({ brightness: 0.72 }).blur(0.4)
    if (variante === 2) img = img.linear(1.12, -10).modulate({ brightness: 1.12 }).blur(0.6)
    return extraerFirma(await img.ensureAlpha().raw().toBuffer(), 144, 252)
  }
  firmas.push({
    cartaId: c.id,
    derecho: await firma(0),
    invertida: await firma(180),
    variantes: {
      derecho: [await firma(0, 1), await firma(0, 2)],
      invertida: [await firma(180, 1), await firma(180, 2)],
    },
  })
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
console.log('78 referencias a 144×252, orientación doble, tres variantes e iconos PWA generados.')
