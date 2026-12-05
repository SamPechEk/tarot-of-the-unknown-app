import { mkdir, writeFile } from 'node:fs/promises'
import referencias from '../src/data/firmas-cartas.json' with { type: 'json' }
import { extraerFirma, comparar } from '../src/lib/scannerAlgorithm.ts'
import { variantesFoto } from '../src/lib/scannerImagen.ts'
import { crearCaso, condiciones } from './scanner-casos.ts'
const muestra = process.argv.includes('--rapido')
  ? referencias.filter((_, i) => i % 7 === 0)
  : referencias
const resultados: {
  condicion: string
  total: number
  top1: number
  top3: number
  orientacion: number
  fallos: unknown[]
}[] = []
for (const condicion of condiciones) {
  const r = { condicion, total: 0, top1: 0, top3: 0, orientacion: 0, fallos: [] as unknown[] }
  for (const c of muestra)
    for (const invertida of [false, true]) {
      const imagen = await crearCaso(c.cartaId, condicion, invertida)
      const candidatas = comparar(
        variantesFoto(imagen).map((i) => extraerFirma(i.datos, i.ancho, i.alto)),
        referencias,
      )
      r.total++
      r.top1 += Number(candidatas[0].cartaId === c.cartaId)
      r.top3 += Number(candidatas.some((x) => x.cartaId === c.cartaId))
      r.orientacion += Number(
        candidatas.find((x) => x.cartaId === c.cartaId)?.orientacion ===
          (invertida ? 'invertida' : 'derecho'),
      )
      if (!candidatas.some((x) => x.cartaId === c.cartaId))
        r.fallos.push({ cartaId: c.cartaId, invertida, candidatas })
    }
  resultados.push(r)
  console.log(`${condicion}: top-1 ${r.top1}/${r.total}; top-3 ${r.top3}/${r.total}`)
}
const total = resultados.reduce(
  (s, r) => ({
    casos: s.casos + r.total,
    top1: s.top1 + r.top1,
    top3: s.top3 + r.top3,
    orientacion: s.orientacion + r.orientacion,
  }),
  { casos: 0, top1: 0, top3: 0, orientacion: 0 },
)
const reporte = {
  tipo: 'Variaciones sintéticas de las imágenes originales; no son fotos reales de una mesa',
  cartas: muestra.length,
  condiciones: resultados,
  total,
  top1Porcentaje: (100 * total.top1) / total.casos,
  top3Porcentaje: (100 * total.top3) / total.casos,
}
await mkdir('reports', { recursive: true })
await writeFile(
  `reports/scanner-${process.argv.includes('--rapido') ? 'rapido' : 'benchmark'}.json`,
  JSON.stringify(reporte, null, 2) + '\n',
)
console.log(
  JSON.stringify({
    ...total,
    top1Porcentaje: reporte.top1Porcentaje,
    top3Porcentaje: reporte.top3Porcentaje,
  }),
)
