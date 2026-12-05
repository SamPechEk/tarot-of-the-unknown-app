export const ANCHO = 72
export const ALTO = 126
export type Firma = { hash: number[]; histograma: number[] }
export type Referencia = { cartaId: string; derecho: Firma; invertida: Firma }
export type Candidata = { cartaId: string; parecido: number; orientacion: 'derecho' | 'invertida' }

export function extraerFirma(rgba: ArrayLike<number>, ancho = ANCHO, alto = ALTO): Firma {
  const gris: number[] = [],
    histograma = Array<number>(64).fill(0)
  let min = 255,
    max = 0
  for (let i = 0; i < ancho * alto; i++) {
    const r = rgba[i * 4],
      g = rgba[i * 4 + 1],
      b = rgba[i * 4 + 2]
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
  return { hash, histograma: histograma.map((n) => n / (ancho * alto)) }
}
export function similitud(a: Firma, b: Firma) {
  const hash = 1 - a.hash.reduce((acc, bit, i) => acc + (bit === b.hash[i] ? 0 : 1), 0) / 64
  const color = a.histograma.reduce((acc, v, i) => acc + Math.min(v, b.histograma[i]), 0)
  return 0.7 * hash + 0.3 * color
}
export function comparar(firma: Firma, referencias: Referencia[]): Candidata[] {
  return referencias
    .map((r) => {
      const d = similitud(firma, r.derecho),
        i = similitud(firma, r.invertida)
      return {
        cartaId: r.cartaId,
        parecido: Math.round(Math.max(0, Math.min(1, Math.max(d, i))) * 100),
        orientacion: i > d ? ('invertida' as const) : ('derecho' as const),
      }
    })
    .sort((a, b) => b.parecido - a.parecido)
    .slice(0, 3)
}
