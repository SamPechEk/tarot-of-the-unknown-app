import {
  cartaPorId,
  enfoquesInterpretacion,
  imagenCarta,
  tituloLectura,
  type Lectura,
  type Modo,
} from '../data/types'

export const TAMANO_LECTURA = { ancho: 1080, alto: 1350 } as const
export function lecturaCompleta(lectura: Lectura): boolean {
  const n = lectura.cartas.length
  const cantidad = { dia: 1, escaneo: 1, tres_cartas: 3, cruz_celta: 10, libre: n }[lectura.tipo]
  return (
    n >= 1 &&
    n <= 10 &&
    n === cantidad &&
    Number.isFinite(Date.parse(lectura.fechaISO)) &&
    new Set(lectura.cartas.map((c) => c.cartaId)).size === n &&
    lectura.cartas.every(
      (c) =>
        cartaPorId(c.cartaId) &&
        ['derecho', 'invertida'].includes(c.orientacion) &&
        typeof c.posicion === 'string',
    )
  )
}
export function mismaLectura(a: Lectura, b: Lectura): boolean {
  return (
    a.id === b.id &&
    a.fechaISO === b.fechaISO &&
    a.tipo === b.tipo &&
    a.pregunta === b.pregunta &&
    (a.origen || 'digital') === (b.origen || 'digital') &&
    JSON.stringify(a.cartas) === JSON.stringify(b.cartas)
  )
}
export function modosConRespuesta(lectura: Lectura): Modo[] {
  return enfoquesInterpretacion
    .filter(
      ({ value }) =>
        typeof lectura.ia?.[value]?.texto === 'string' && lectura.ia[value]!.texto.trim(),
    )
    .map((e) => e.value)
}
export function cierreLectura(lectura: Lectura, modo?: Modo): string {
  const elegido =
    modo && modosConRespuesta(lectura).includes(modo) ? modo : modosConRespuesta(lectura)[0]
  const texto = elegido ? lectura.ia[elegido]!.texto : ''
  const parrafo =
    texto
      .trim()
      .split(/\r?\n\s*\r?\n/)
      .at(-1)
      ?.replace(/\s+/gu, ' ')
      .trim() || ''
  const letras = Array.from(parrafo)
  if (letras.length <= 200) return parrafo
  const inicio = letras.slice(0, 199).join('')
  const corte = inicio.lastIndexOf(' ')
  return (corte > 160 ? inicio.slice(0, corte) : inicio).trimEnd() + '…'
}

type Contexto = CanvasRenderingContext2D
const margen = 64,
  ancho = 1080,
  alto = 1350,
  proporcion = 400 / 698
const fuente = (tamano: number, serif = false, peso = 400) =>
  `${peso} ${tamano}px ${serif ? '"Cormorant Garamond"' : 'Inter'}, ${serif ? 'serif' : 'sans-serif'}`
// Divide también una palabra muy larga; nunca reduce el ancho del texto al dibujar.
function lineas(ctx: Contexto, texto: string, limite: number): string[] {
  const resultado: string[] = []
  let actual = ''
  for (const palabra of texto.trim().split(/\s+/u).filter(Boolean)) {
    const prueba = actual ? `${actual} ${palabra}` : palabra
    if (ctx.measureText(prueba).width <= limite) {
      actual = prueba
      continue
    }
    if (actual) {
      resultado.push(actual)
      actual = ''
    }
    for (const letra of Array.from(palabra)) {
      if (actual && ctx.measureText(actual + letra).width > limite) {
        resultado.push(actual)
        actual = ''
      }
      actual += letra
    }
  }
  if (actual) resultado.push(actual)
  return resultado
}
function texto(ctx: Contexto, renglones: string[], x: number, y: number, paso: number) {
  renglones.forEach((l, i) => ctx.fillText(l, x, y + i * paso))
}
function borde(ctx: Contexto, x: number, y: number, w: number, h: number) {
  ctx.beginPath()
  ctx.moveTo(x + 5, y)
  ctx.bezierCurveTo(x + w * 0.35, y - 2, x + w * 0.7, y + 2, x + w - 3, y)
  ctx.quadraticCurveTo(x + w + 2, y + h * 0.45, x + w, y + h - 2)
  ctx.quadraticCurveTo(x + w * 0.45, y + h + 3, x + 2, y + h)
  ctx.quadraticCurveTo(x - 2, y + h * 0.5, x + 5, y)
  ctx.stroke()
}
function rama(ctx: Contexto, x: number, y: number, giro: number, color: string) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(giro)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.globalAlpha = 0.14
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.quadraticCurveTo(30, -90, 2, -200)
  ctx.stroke()
  for (let i = 1; i < 7; i++) {
    ctx.beginPath()
    ctx.ellipse(i % 2 ? 15 : -1, -i * 27, 5, 16, i % 2 ? 0.65 : -0.7, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}
async function cargarImagen(url: string): Promise<HTMLImageElement> {
  const imagen = new Image()
  imagen.src = url
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    await Promise.race([
      imagen.decode(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('imagen')), 12000)
      }),
    ])
    return imagen
  } finally {
    clearTimeout(timer)
  }
}

export async function generarImagenLectura(
  lectura: Lectura,
  modo?: Modo,
): Promise<{ blob: Blob; descripcion: string }> {
  if (!lecturaCompleta(lectura))
    throw new Error('Completa y guarda tu lectura antes de compartirla.')
  await Promise.all([
    document.fonts.load(fuente(60, true, 500)),
    document.fonts.load(fuente(24)),
    document.fonts.load(fuente(24, false, 500)),
    document.fonts.load(fuente(24, false, 600)),
  ])
  const imagenes = await Promise.all(
    lectura.cartas.map((c) => cargarImagen(imagenCarta(cartaPorId(c.cartaId)))),
  )
  const canvas = document.createElement('canvas')
  canvas.width = ancho
  canvas.height = alto
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('No pudimos preparar la imagen. Inténtalo otra vez.')
  const tokens = getComputedStyle(document.documentElement)
  const colores = {
    bosque: tokens.getPropertyValue('--color-bosque').trim() || '#1e3a2f',
    ambar: tokens.getPropertyValue('--color-ambar').trim() || '#d99a3d',
    crema: tokens.getPropertyValue('--color-crema').trim() || '#f7f1e3',
  }
  ctx.imageSmoothingQuality = 'high'
  ctx.fillStyle = colores.bosque
  ctx.fillRect(0, 0, ancho, alto)
  const luz = ctx.createRadialGradient(540, 550, 50, 540, 550, 900)
  luz.addColorStop(0, '#d99a3d0d')
  luz.addColorStop(1, '#071c145c')
  ctx.fillStyle = luz
  ctx.fillRect(0, 0, ancho, alto)
  // Textura y ramas discretas: no se dibujan sobre las imágenes de las cartas.
  ctx.fillStyle = '#f7f1e307'
  for (let i = 0; i < 2500; i++) ctx.fillRect((i * 179) % ancho, (i * 337) % alto, 1, 1)
  rama(ctx, 36, 550, -0.2, colores.ambar)
  rama(ctx, ancho - 36, 1170, Math.PI + 0.2, colores.ambar)
  ctx.strokeStyle = '#d99a3d70'
  ctx.lineWidth = 1.5
  borde(ctx, 25, 26, 1030, 1297)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = colores.crema
  ctx.font = fuente(62, true, 500)
  ctx.fillText('Tarot of the Unknown', 540, 100)
  const fecha = new Date(lectura.fechaISO).toLocaleDateString('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  ctx.font = fuente(21)
  ctx.fillStyle = '#f7f1e3cc'
  ctx.fillText(fecha, 540, 142)
  ctx.font = fuente(34, true, 500)
  ctx.fillStyle = colores.ambar
  ctx.fillText(tituloLectura(lectura), 540, 192)
  let inicioCartas = 236
  if (lectura.pregunta.trim()) {
    ctx.font = fuente(23)
    ctx.fillStyle = colores.crema
    const pregunta = lineas(ctx, `Tu pregunta: ${lectura.pregunta.trim()}`, ancho - margen * 2)
    texto(ctx, pregunta, 540, 238, 29)
    inicioCartas = 238 + pregunta.length * 29 + 20
  }
  const cierre = cierreLectura(lectura, modo)
  let finCartas = 1244
  if (cierre) {
    ctx.font = fuente(24)
    const renglones = lineas(ctx, cierre, ancho - margen * 2 - 24)
    const inicio = 1244 - (renglones.length * 30 + 58)
    finCartas = inicio - 24
    ctx.strokeStyle = '#d99a3d80'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(margen + 80, inicio)
    ctx.lineTo(ancho - margen - 80, inicio)
    ctx.stroke()
    ctx.fillStyle = colores.ambar
    ctx.font = fuente(18, false, 500)
    ctx.fillText('Generada por IA', 540, inicio + 30)
    ctx.fillStyle = colores.crema
    ctx.font = fuente(24)
    texto(ctx, renglones, 540, inicio + 66, 30)
  }
  const n = lectura.cartas.length
  const columnas =
    lectura.tipo === 'cruz_celta' ? 5 : n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : 5
  const filas = Math.ceil(n / columnas),
    separacion = n > 6 ? 18 : 28,
    saltoFila = 30
  const celda = (ancho - margen * 2 - separacion * (columnas - 1)) / columnas
  const nombreTamano = n === 1 ? 38 : n <= 3 ? 28 : n <= 6 ? 24 : 22
  const posicionTamano = n > 6 ? 18 : 22
  const rotuloNumero = lectura.tipo === 'cruz_celta' ? 32 : 0
  const tarjetas = lectura.cartas.map((c) => {
    ctx.font = fuente(nombreTamano, false, 500)
    const nombre = lineas(ctx, cartaPorId(c.cartaId).nombre, celda - 6)
    ctx.font = fuente(posicionTamano)
    const posicion = lineas(ctx, c.posicion, celda - 6)
    return { nombre, posicion, invertida: c.orientacion === 'invertida' }
  })
  const etiquetas = Math.max(
    ...tarjetas.map(
      (c) =>
        15 +
        c.nombre.length * (nombreTamano + 5) +
        8 +
        c.posicion.length * (posicionTamano + 5) +
        (c.invertida ? 31 : 0),
    ),
  )
  const disponible = finCartas - inicioCartas
  const altoFoto = Math.min(
    n === 1 ? 790 : Infinity,
    (celda - 16) / proporcion,
    (disponible - saltoFila * (filas - 1)) / filas - etiquetas - rotuloNumero,
  )
  if (altoFoto < 80)
    throw new Error(
      'No pudimos acomodar esta lectura en la imagen. Revisa sus textos e inténtalo otra vez.',
    )
  const anchoFoto = altoFoto * proporcion,
    altoTarjeta = altoFoto + etiquetas + rotuloNumero
  const inicio = inicioCartas + (disponible - (altoTarjeta * filas + saltoFila * (filas - 1))) / 2
  lectura.cartas.forEach((c, i) => {
    const fila = Math.floor(i / columnas),
      columna = i % columnas
    const enFila = Math.min(columnas, n - fila * columnas)
    const izquierda = (ancho - (enFila * celda + (enFila - 1) * separacion)) / 2
    const centro = izquierda + columna * (celda + separacion) + celda / 2
    const y = inicio + fila * (altoTarjeta + saltoFila),
      fotoY = y + rotuloNumero,
      x = centro - anchoFoto / 2
    if (rotuloNumero) {
      ctx.fillStyle = colores.ambar
      ctx.beginPath()
      ctx.arc(centro, y + 9, 12, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = colores.bosque
      ctx.font = fuente(17, false, 600)
      ctx.fillText(String(i + 1), centro, y + 15)
    }
    ctx.strokeStyle = '#d99a3d9c'
    ctx.lineWidth = 1.5
    borde(ctx, x - 5, fotoY - 5, anchoFoto + 10, altoFoto + 10)
    ctx.save()
    ctx.translate(centro, fotoY + altoFoto / 2)
    if (c.orientacion === 'invertida') ctx.rotate(Math.PI)
    ctx.drawImage(imagenes[i], -anchoFoto / 2, -altoFoto / 2, anchoFoto, altoFoto)
    ctx.restore()
    const rotulos = tarjetas[i]
    let siguienteY = fotoY + altoFoto + 15 + nombreTamano
    ctx.fillStyle = colores.crema
    ctx.font = fuente(nombreTamano, false, 500)
    texto(ctx, rotulos.nombre, centro, siguienteY, nombreTamano + 5)
    siguienteY += (rotulos.nombre.length - 1) * (nombreTamano + 5) + 8 + posicionTamano
    ctx.fillStyle = '#f7f1e3d9'
    ctx.font = fuente(posicionTamano)
    texto(ctx, rotulos.posicion, centro, siguienteY, posicionTamano + 5)
    siguienteY += (rotulos.posicion.length - 1) * (posicionTamano + 5)
    if (rotulos.invertida) {
      ctx.font = fuente(17, false, 500)
      const w = ctx.measureText('Invertida').width + 20
      ctx.strokeStyle = colores.ambar
      ctx.strokeRect(centro - w / 2, siguienteY + 10, w, 26)
      ctx.fillStyle = colores.ambar
      ctx.fillText('Invertida', centro, siguienteY + 29)
    }
  })
  ctx.fillStyle = colores.crema
  ctx.font = fuente(21)
  ctx.fillText('totuapp.netlify.app', 540, 1300)
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('No pudimos guardar la imagen.'))),
      'image/png',
    ),
  )
  const descripcion = [
    tituloLectura(lectura),
    fecha,
    lectura.pregunta.trim() ? `Tu pregunta: ${lectura.pregunta.trim()}` : '',
    ...lectura.cartas.map(
      (c) =>
        `${c.posicion}: ${cartaPorId(c.cartaId).nombre}${c.orientacion === 'invertida' ? ', invertida' : ''}`,
    ),
    cierre ? `Generada por IA: ${cierre}` : '',
  ]
    .filter(Boolean)
    .join('. ')
  return { blob, descripcion }
}
