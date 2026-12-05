export type Imagen = { datos: Uint8ClampedArray; ancho: number; alto: number }
export type Punto = { x: number; y: number }
export type Region = { x: number; y: number; ancho: number; alto: number }
export const PROPORCION_CARTA = 72 / 126

export function remuestrear(
  imagen: Imagen,
  ancho: number,
  alto: number,
  mapa: (u: number, v: number) => Punto,
): Imagen {
  const datos = new Uint8ClampedArray(ancho * alto * 4)
  for (let y = 0; y < alto; y++)
    for (let x = 0; x < ancho; x++) {
      const p = mapa((x + 0.5) / ancho, (y + 0.5) / alto)
      const sx = Math.max(0, Math.min(imagen.ancho - 1, p.x)),
        sy = Math.max(0, Math.min(imagen.alto - 1, p.y))
      const x0 = Math.floor(sx),
        y0 = Math.floor(sy),
        x1 = Math.min(x0 + 1, imagen.ancho - 1),
        y1 = Math.min(y0 + 1, imagen.alto - 1),
        dx = sx - x0,
        dy = sy - y0
      for (let c = 0; c < 3; c++)
        datos[(y * ancho + x) * 4 + c] =
          imagen.datos[(y0 * imagen.ancho + x0) * 4 + c] * (1 - dx) * (1 - dy) +
          imagen.datos[(y0 * imagen.ancho + x1) * 4 + c] * dx * (1 - dy) +
          imagen.datos[(y1 * imagen.ancho + x0) * 4 + c] * (1 - dx) * dy +
          imagen.datos[(y1 * imagen.ancho + x1) * 4 + c] * dx * dy
      datos[(y * ancho + x) * 4 + 3] = 255
    }
  return { datos, ancho, alto }
}
export function recortar(imagen: Imagen, region?: Region, ancho = 144, alto = 252): Imagen {
  let r = region
  if (!r) {
    let w = imagen.ancho,
      h = imagen.alto
    if (w / h > PROPORCION_CARTA) w = h * PROPORCION_CARTA
    else h = w / PROPORCION_CARTA
    r = { x: (imagen.ancho - w) / 2, y: (imagen.alto - h) / 2, ancho: w, alto: h }
  }
  const zona = r
  return remuestrear(imagen, ancho, alto, (u, v) => ({
    x: zona.x + u * zona.ancho - 0.5,
    y: zona.y + v * zona.alto - 0.5,
  }))
}
export function girar(imagen: Imagen, grados: number): Imagen {
  const a = (grados * Math.PI) / 180,
    co = Math.cos(a),
    si = Math.sin(a)
  return remuestrear(imagen, imagen.ancho, imagen.alto, (u, v) => {
    const x = (u - 0.5) * imagen.ancho,
      y = (v - 0.5) * imagen.alto
    return {
      x: x * co + y * si + imagen.ancho / 2 - 0.5,
      y: -x * si + y * co + imagen.alto / 2 - 0.5,
    }
  })
}
export function calidad(imagen: Imagen) {
  const gris = new Float32Array(imagen.ancho * imagen.alto)
  let suma = 0,
    cuadrados = 0,
    lap = 0
  for (let i = 0; i < gris.length; i++) {
    const g =
      0.299 * imagen.datos[i * 4] +
      0.587 * imagen.datos[i * 4 + 1] +
      0.114 * imagen.datos[i * 4 + 2]
    gris[i] = g
    suma += g
    cuadrados += g * g
  }
  for (let y = 1; y < imagen.alto - 1; y++)
    for (let x = 1; x < imagen.ancho - 1; x++) {
      const i = y * imagen.ancho + x
      const d =
        4 * gris[i] - gris[i - 1] - gris[i + 1] - gris[i - imagen.ancho] - gris[i + imagen.ancho]
      lap += d * d
    }
  const brillo = suma / gris.length,
    contraste = Math.sqrt(Math.max(0, cuadrados / gris.length - brillo * brillo)),
    nitidez = lap / gris.length
  return {
    gris,
    brillo,
    contraste,
    nitidez,
    adecuada: brillo >= 35 && brillo <= 245 && contraste >= 16 && nitidez >= 35,
  }
}
export function diferencia(a: ArrayLike<number>, b: ArrayLike<number>) {
  if (a.length !== b.length) return 255
  let total = 0
  for (let i = 0; i < a.length; i++) total += Math.abs(a[i] - b[i])
  return total / a.length
}
// Contorno de papel claro conectado. Si la mesa o los reflejos lo vuelven ambiguo,
// se devuelve null y se conserva siempre el recorte de encuadre como respaldo.
export function detectarContorno(imagen: Imagen): Punto[] | null {
  const mini = recortar(
    imagen,
    { x: 0, y: 0, ancho: imagen.ancho, alto: imagen.alto },
    180,
    Math.max(64, Math.min(360, Math.round((180 * imagen.alto) / imagen.ancho))),
  )
  const q = calidad(mini),
    umbral = Math.max(100, q.brillo + q.contraste * 0.25)
  const vistos = new Uint8Array(q.gris.length),
    cola = new Int32Array(q.gris.length)
  let mejor: number[] = []
  for (let i = 0; i < vistos.length; i++) {
    if (vistos[i] || q.gris[i] < umbral) continue
    let fin = 1
    cola[0] = i
    vistos[i] = 1
    for (let inicio = 0; inicio < fin; inicio++) {
      const p = cola[inicio],
        x = p % mini.ancho
      for (const n of [
        x > 0 ? p - 1 : -1,
        x + 1 < mini.ancho ? p + 1 : -1,
        p - mini.ancho,
        p + mini.ancho,
      ])
        if (n >= 0 && n < vistos.length && !vistos[n] && q.gris[n] >= umbral) {
          vistos[n] = 1
          cola[fin++] = n
        }
    }
    if (fin > mejor.length) mejor = Array.from(cola.subarray(0, fin))
  }
  if (mejor.length < q.gris.length * 0.07) return null
  const extremos = [Infinity, -Infinity, -Infinity, -Infinity],
    puntos: Punto[] = []
  for (const i of mejor) {
    const x = i % mini.ancho,
      y = Math.floor(i / mini.ancho),
      valores = [x + y, x - y, x + y, y - x]
    valores.forEach((v, j) => {
      if (j === 0 ? v < extremos[j] : v > extremos[j]) {
        extremos[j] = v
        puntos[j] = { x, y }
      }
    })
  }
  const distancia = (a: Punto, b: Punto) => Math.hypot(a.x - b.x, a.y - b.y)
  const w = (distancia(puntos[0], puntos[1]) + distancia(puntos[3], puntos[2])) / 2
  const h = (distancia(puntos[0], puntos[3]) + distancia(puntos[1], puntos[2])) / 2
  const area =
    Math.abs(
      puntos.reduce((s, p, i) => s + p.x * puntos[(i + 1) % 4].y - p.y * puntos[(i + 1) % 4].x, 0),
    ) / 2
  if (
    w / h < 0.3 ||
    w / h > 0.95 ||
    area < mini.ancho * mini.alto * 0.23 ||
    area > mini.ancho * mini.alto * 0.96
  )
    return null
  return puntos.map((p) => ({
    x: (p.x / mini.ancho) * imagen.ancho,
    y: (p.y / mini.alto) * imagen.alto,
  }))
}
export function enderezar(imagen: Imagen, p: Punto[], ancho = 144, alto = 252): Imagen {
  const [a, b, c, d] = p,
    dx1 = b.x - c.x,
    dx2 = d.x - c.x,
    dx3 = a.x - b.x + c.x - d.x,
    dy1 = b.y - c.y,
    dy2 = d.y - c.y,
    dy3 = a.y - b.y + c.y - d.y
  const den = dx1 * dy2 - dx2 * dy1
  if (Math.abs(den) < 0.001) return recortar(imagen)
  const g = (dx3 * dy2 - dx2 * dy3) / den,
    h = (dx1 * dy3 - dx3 * dy1) / den
  return remuestrear(imagen, ancho, alto, (u, v) => ({
    x: ((b.x - a.x + g * b.x) * u + (d.x - a.x + h * d.x) * v + a.x) / (g * u + h * v + 1),
    y: ((b.y - a.y + g * b.y) * u + (d.y - a.y + h * d.y) * v + a.y) / (g * u + h * v + 1),
  }))
}
export function variantesFoto(imagen: Imagen, region?: Region) {
  const base = recortar(imagen, region),
    contorno = detectarContorno(
      region ? recortar(imagen, region, imagen.ancho, imagen.alto) : imagen,
    )
  const rectificada = contorno
    ? enderezar(region ? recortar(imagen, region, imagen.ancho, imagen.alto) : imagen, contorno)
    : null
  const bases = rectificada ? [rectificada, base] : [base]
  return bases.flatMap((i) => [-15, 0, 15].map((g) => (g ? girar(i, g) : i)))
}
