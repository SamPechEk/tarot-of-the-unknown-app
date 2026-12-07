import { readFile, writeFile } from 'node:fs/promises'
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
console.log('78 referencias a 144×252, orientación doble y tres variantes generadas.')
