export const ANCHO = 72
export const ALTO = 126
export type Firma = {
  hash: number[]
  histograma: number[]
  detalle?: number[]
  bandas?: number[][]
}
export type Referencia = {
  cartaId: string
  derecho: Firma
  invertida: Firma
  variantes?: { derecho: Firma[]; invertida: Firma[] }
  personal?: boolean
}
export type Candidata = { cartaId: string; parecido: number; orientacion: 'derecho' | 'invertida' }

export function extraerFirma(rgba: ArrayLike<number>, ancho = ANCHO, alto = ALTO): Firma {
  const canales = [0, 0, 0]
  let muestras = 0
  for (let y = 0; y < alto; y++)
    for (let x = 0; x < ancho; x++) {
      if (x > ancho * 0.12 && x < ancho * 0.88 && y > alto * 0.08 && y < alto * 0.92) continue
      const i = (y * ancho + x) * 4
      if (
        Math.max(rgba[i], rgba[i + 1], rgba[i + 2]) - Math.min(rgba[i], rgba[i + 1], rgba[i + 2]) >
        90
      )
        continue
      for (let c = 0; c < 3; c++) canales[c] += rgba[i + c]
      muestras++
    }
  const media = canales.reduce((a, b) => a + b, 0) / 3
  const balance = canales.map((v) => (muestras && v ? Math.max(0.7, Math.min(1.4, media / v)) : 1))
  const gris: number[] = [],
    histograma = Array<number>(64).fill(0)
  let min = 255,
    max = 0
  for (let i = 0; i < ancho * alto; i++) {
    const r = Math.min(255, Math.round(rgba[i * 4] * balance[0])),
      g = Math.min(255, Math.round(rgba[i * 4 + 1] * balance[1])),
      b = Math.min(255, Math.round(rgba[i * 4 + 2] * balance[2]))
    const luz = 0.299 * r + 0.587 * g + 0.114 * b
    gris.push(luz)
    min = Math.min(min, luz)
    max = Math.max(max, luz)
    histograma[Math.min(3, r >> 6) * 16 + Math.min(3, g >> 6) * 4 + Math.min(3, b >> 6)]++
  }
  // Contraste normalizado y promedios de bloques para dHash 9×8 (64 diferencias).
  const celdas: number[] = []
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 9; x++) {
      let suma = 0,
        n = 0
      for (let py = Math.floor((y * alto) / 8); py < Math.floor(((y + 1) * alto) / 8); py++)
        for (let px = Math.floor((x * ancho) / 9); px < Math.floor(((x + 1) * ancho) / 9); px++) {
          suma += (gris[py * ancho + px] - min) / Math.max(1, max - min)
          n++
        }
      celdas.push(suma / n)
    }
  const hash: number[] = []
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) hash.push(celdas[y * 9 + x] > celdas[y * 9 + x + 1] ? 1 : 0)
  function rejilla(cols: number, rows: number, desde = 0, hasta = alto) {
    const valores: number[] = []
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        let suma = 0,
          n = 0
        for (
          let py = Math.floor(desde + (y * (hasta - desde)) / rows);
          py < Math.floor(desde + ((y + 1) * (hasta - desde)) / rows);
          py++
        )
          for (
            let px = Math.floor((x * ancho) / cols);
            px < Math.floor(((x + 1) * ancho) / cols);
            px++
          ) {
            suma += gris[py * ancho + px]
            n++
          }
        valores.push(Math.round((31 * (suma / Math.max(1, n) - min)) / Math.max(1, max - min)))
      }
    return valores
  }
  const finas = rejilla(17, 16),
    detalle: number[] = []
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) detalle.push(finas[y * 17 + x] > finas[y * 17 + x + 1] ? 1 : 0)
  return {
    hash,
    histograma: histograma.map((n) => Math.round((n / (ancho * alto)) * 1e6) / 1e6),
    detalle,
    bandas: [
      rejilla(16, 8, 0, Math.floor(alto * 0.22)),
      rejilla(16, 16, Math.floor(alto * 0.22), Math.floor(alto * 0.78)),
      rejilla(16, 8, Math.floor(alto * 0.78), alto),
    ],
  }
}
export function similitud(a: Firma, b: Firma) {
  const hash = 1 - a.hash.reduce((acc, bit, i) => acc + (bit === b.hash[i] ? 0 : 1), 0) / 64
  const color = a.histograma.reduce((acc, v, i) => acc + Math.min(v, b.histograma[i]), 0)
  return 0.7 * hash + 0.3 * color
}
function refinar(a: Firma, b: Firma) {
  if (!a.detalle || !b.detalle || !a.bandas || !b.bandas) return similitud(a, b)
  const fino =
    1 - a.detalle.reduce((s, v, i) => s + (v === b.detalle![i] ? 0 : 1), 0) / a.detalle.length
  const bandas = a.bandas.reduce(
    (s, banda, j) =>
      s +
      (j === 1 ? 0.46 : 0.27) *
        Math.max(
          0,
          1 -
            (1.8 * banda.reduce((d, v, i) => d + Math.abs(v - b.bandas![j][i]), 0)) /
              (banda.length * 31),
        ),
    0,
  )
  return 0.32 * similitud(a, b) + 0.25 * fino + 0.43 * bandas
}
export function comparar(firma: Firma | Firma[], referencias: Referencia[]): Candidata[] {
  const consultas = Array.isArray(firma) ? firma : [firma]
  const mejores = new Map<string, number>()
  for (const r of referencias)
    for (const f of consultas)
      mejores.set(
        r.cartaId,
        Math.max(mejores.get(r.cartaId) || 0, similitud(f, r.derecho), similitud(f, r.invertida)),
      )
  const lista = [...mejores]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([id]) => {
      let score = -1,
        orientacion: 'derecho' | 'invertida' = 'derecho'
      for (const r of referencias.filter((r) => r.cartaId === id))
        for (const o of ['derecho', 'invertida'] as const)
          for (const f of consultas)
            for (const referencia of [r[o], ...(r.variantes?.[o] || [])]) {
              const s = refinar(f, referencia),
                ajustado = s + (r.personal && s > 0.92 ? 0.04 : 0)
              if (ajustado > score) {
                score = ajustado
                orientacion = o
              }
            }
      return {
        cartaId: id,
        parecido: Math.round(Math.max(0, Math.min(1, score)) * 100),
        orientacion,
        valor: score,
      }
    })
  return lista
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 3)
    .map((c) => ({ cartaId: c.cartaId, parecido: c.parecido, orientacion: c.orientacion }))
}
export function confianza(candidatas: Candidata[]) {
  return {
    baja: !candidatas.length || candidatas[0].parecido < 68,
    ambigua: candidatas.length > 1 && candidatas[0].parecido - candidatas[1].parecido < 3,
  }
}
