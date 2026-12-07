import 'dotenv/config'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import sharp from 'sharp'
import type { RespuestaIdentificar } from '../src/data/types.ts'

// Los archivos de prueba y las respuestas detalladas se mantienen fuera del repo.
// Cada muestra: { archivo, mazo, esperada: id|null, orientacion?, condicion, origen }.
type Muestra = {
  archivo: string
  mazo: string
  esperada: string | null
  orientacion?: string
  condicion: string
  origen: string
}
const [manifest, salida] = process.argv.slice(2)
if (!manifest || !salida)
  throw new Error('Uso: npm run benchmark:otro-mazo -- /ruta/muestras.json /ruta/resultados.json')
const muestras = JSON.parse(await readFile(manifest, 'utf8')) as Muestra[]
const resultados: unknown[] = []
for (const m of muestras) {
  const original = await readFile(resolve(dirname(manifest), m.archivo))
  if (original.length > 20 * 1024 * 1024) throw new Error('Una muestra supera 20 MB.')
  const jpeg = await sharp(original)
    .rotate()
    .resize({ width: 1024, height: 1024, fit: 'inside', withoutEnlargement: true })
    .flatten({ background: '#ffffff' })
    .jpeg({ quality: 80 })
    .toBuffer()
  const response = await fetch(
    `${process.env.BENCHMARK_API_URL || 'http://localhost:3000'}/api/identificar`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mimeType: 'image/jpeg', imagen: jpeg.toString('base64') }),
      signal: AbortSignal.timeout(65000),
    },
  )
  const datos = (await response.json()) as RespuestaIdentificar & { codigo?: string }
  const acierto =
    response.ok &&
    (m.esperada === null
      ? datos.identificada === false
      : datos.identificada === true && datos.cartaId === m.esperada)
  resultados.push({
    ...m,
    http: response.status,
    bytesEnviados: jpeg.length,
    resultado: datos,
    acierto,
    orientacionCorrecta:
      datos.identificada && m.orientacion ? datos.orientacion === m.orientacion : null,
  })
  await writeFile(
    salida,
    JSON.stringify(
      { fuente: 'Solicitudes reales al endpoint; no simuladas', resultados },
      null,
      2,
    ) + '\n',
  )
  console.log(
    JSON.stringify({
      mazo: m.mazo,
      condicion: m.condicion,
      http: response.status,
      acierto,
      modelo: datos.modelo,
      codigo: datos.codigo,
    }),
  )
  if (response.status === 429) {
    console.log('Límite de consultas alcanzado; se detiene sin eludirlo.')
    break
  }
}
