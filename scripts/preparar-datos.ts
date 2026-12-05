import { readFile, readdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'
const datos = JSON.parse(await readFile('src/data/cartas.json', 'utf8'))
const cs = datos.cartas as { id: string; palo_id: string }[]
if (process.argv.includes('--descargar'))
  execFileSync(process.execPath, ['scripts/download-images.mjs'], { stdio: 'inherit' })
function asegurar(ok: boolean, texto: string) {
  if (!ok) throw new Error(texto)
}
asegurar(
  cs.length === 78 && new Set(cs.map((c) => c.id)).size === 78,
  'Deben existir 78 cartas únicas.',
)
for (const [palo, n] of [
  ['arcanos-mayores', 22],
  ['bastos', 14],
  ['copas', 14],
  ['hachas', 14],
  ['oros', 14],
] as const)
  asegurar(cs.filter((c) => c.palo_id === palo).length === n, `Conteo incorrecto: ${palo}`)
const archivos = await readdir('public/cartas')
asegurar(
  archivos.filter((a) => a.endsWith('.jpg')).length === 78,
  'Deben existir exactamente 78 JPG.',
)
for (const c of cs) {
  const m = await sharp(`public/cartas/${c.id}.jpg`).metadata()
  asegurar(Boolean(m.width && m.height), `Imagen inválida: ${c.id}`)
}
const sha = createHash('sha256')
  .update(await readFile('src/data/cartas.json'))
  .digest('hex')
asegurar(
  sha === '82615bd4d9abab2c9132d61245d3b5864e586a5b5a1da149bc6c64e98848beb8',
  'Los datos difieren del scaffold original.',
)
console.log(`Integridad: 78/78 cartas y 78/78 imágenes válidas. SHA-256 original: ${sha}`)
