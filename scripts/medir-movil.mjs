// Medidas reproducibles del build; no descarga ni modifica assets.
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import path from 'node:path'
const files = []
async function scan(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name)
    if (entry.isDirectory()) await scan(file)
    else if (/\.(js|css)$/.test(file)) {
      const data = await readFile(file)
      files.push({
        archivo: path.relative('dist', file),
        bytes: data.length,
        gzip: gzipSync(data, { level: 9 }).length,
      })
    }
  }
}
await scan('dist')
const before = JSON.parse(await readFile('docs/movil/bundle-antes.json', 'utf8'))
const total = (list) => ({
  bytes: list.reduce((s, f) => s + f.bytes, 0),
  gzip: list.reduce((s, f) => s + f.gzip, 0),
})
const worker = await readFile('dist/sw.js', 'utf8')
const manifest = JSON.parse(worker.match(/\[\{"revision"[^\]]+\]/)[0])
let precacheBytes = 0
for (const { url } of manifest) precacheBytes += (await readFile(path.join('dist', url))).length
const after = {
  referenciaAntes: 'adfa51689c532cb5131c59b70ca79e43b2b37c97',
  antes: total(before),
  despues: total(files),
  archivos: files,
  precache: {
    entradas: manifest.length,
    bytes: precacheBytes,
    cartas: manifest.filter((e) => e.url.startsWith('cartas/')).length,
    splash: manifest.filter((e) => e.url.startsWith('splash/')).length,
  },
}
await writeFile('docs/movil/bundle-despues.json', JSON.stringify(after, null, 2) + '\n')
console.log(JSON.stringify(after, null, 2))
