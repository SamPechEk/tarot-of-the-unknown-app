// Descarga las 78 imágenes de las cartas desde el CDN público de Elvi Tarot
// a public/cartas/. Utilidad opcional para recuperar archivos faltantes;
// las 78 imágenes aportadas por el usuario ya se incluyen en el repositorio.
import { readFileSync, mkdirSync, existsSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const datos = JSON.parse(readFileSync(join(root, 'src/data/cartas.json'), 'utf-8'))
const outDir = join(root, 'public/cartas')
mkdirSync(outDir, { recursive: true })

const BASE =
  'https://elvitarot.com/_content/TarotCompanionBot.DeckAssets/images/tarot/19.TarotOfTheUnknown'

let ok = 0
let skip = 0
let fail = 0
for (const carta of datos.cartas) {
  const file = `${carta.id}.jpg`
  const dest = join(outDir, file)
  if (existsSync(dest)) {
    skip++
    continue
  }
  const url = `${BASE}/${file}?v=202607301656`
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    writeFileSync(dest, Buffer.from(await res.arrayBuffer()))
    ok++
    console.log(`ok ${file}`)
  } catch (err) {
    fail++
    console.error(`falló ${file}: ${err.message}`)
  }
}
console.log(`\nListo: ${ok} descargadas, ${skip} ya existían, ${fail} fallaron.`)
if (fail > 0) process.exitCode = 1
