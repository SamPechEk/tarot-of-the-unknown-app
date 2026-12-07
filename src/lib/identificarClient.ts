import { cartaPorId, type PeticionIdentificar, type RespuestaIdentificar } from '../data/types'
import type { Region } from './scannerImagen'
import { avisoIA, mensajeErrorIA } from './iaClient'

class FotoNoPreparada extends Error {}

export async function prepararFotoIA(blob: Blob, region?: Region): Promise<PeticionIdentificar> {
  if (blob.size > 20 * 1024 * 1024)
    throw new FotoNoPreparada('La foto es muy grande. Elige una imagen de hasta 20 MB.')
  let imagen: ImageBitmap
  try {
    imagen = await createImageBitmap(blob, { imageOrientation: 'from-image' })
  } catch {
    throw new FotoNoPreparada(
      'No pudimos abrir la foto. Prueba un JPG, PNG o WebP o elige tu carta manualmente.',
    )
  }
  try {
    const completa = { x: 0, y: 0, ancho: imagen.width, alto: imagen.height }
    // Como en el worker, el encuadre es normalizado. La cámara ya recortada usa 0,0,1,1.
    let r = region
      ? {
          x: region.x * imagen.width,
          y: region.y * imagen.height,
          ancho: region.ancho * imagen.width,
          alto: region.alto * imagen.height,
        }
      : completa
    const escalaRecorte = Math.min(1, 1024 / Math.max(r.ancho, r.alto))
    if (
      !Object.values(r).every(Number.isFinite) ||
      r.x < 0 ||
      r.y < 0 ||
      r.x + r.ancho > imagen.width ||
      r.y + r.alto > imagen.height ||
      r.ancho < Math.max(50, imagen.width * 0.1) ||
      r.alto < Math.max(50, imagen.height * 0.1) ||
      Math.round(r.ancho * escalaRecorte) < 50 ||
      Math.round(r.alto * escalaRecorte) < 50
    )
      r = completa
    const escala = Math.min(1, 1024 / Math.max(r.ancho, r.alto))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(r.ancho * escala))
    canvas.height = Math.max(1, Math.round(r.alto * escala))
    if (canvas.width < 50 || canvas.height < 50)
      throw new FotoNoPreparada(
        'La foto es demasiado pequeña. Usa una imagen de al menos 50 × 50 px o elige tu carta manualmente.',
      )
    const ctx = canvas.getContext('2d')
    if (!ctx)
      throw new FotoNoPreparada('No se pudo preparar la foto. Puedes elegir la carta manualmente.')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(imagen, r.x, r.y, r.ancho, r.alto, 0, 0, canvas.width, canvas.height)
    const jpeg = canvas.toDataURL('image/jpeg', 0.8)
    if (!jpeg.startsWith('data:image/jpeg;base64,') || jpeg.length > 1900000)
      throw new FotoNoPreparada(
        'No pudimos reducir la foto. Prueba otra imagen o elige tu carta manualmente.',
      )
    return { mimeType: 'image/jpeg', imagen: jpeg.split(',')[1] }
  } finally {
    imagen.close()
  }
}
export async function identificarFotoIA(
  blob: Blob,
  signal: AbortSignal,
  region?: Region,
): Promise<RespuestaIdentificar> {
  if (!navigator.onLine) throw new Error(avisoIA)
  const limite = AbortSignal.any([signal, AbortSignal.timeout(60000)])
  // La cancelación también deja salir durante la decodificación, antes de la petición.
  let abortar: () => void = () => {}
  const cancelada = new Promise<never>((_, reject) => {
    abortar = () => reject(new DOMException('Cancelado', 'AbortError'))
    if (limite.aborted) abortar()
    else limite.addEventListener('abort', abortar, { once: true })
  })
  try {
    const foto = await Promise.race([prepararFotoIA(blob, region), cancelada])
    limite.throwIfAborted()
    const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/identificar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(foto),
      signal: limite,
      cache: 'no-store',
    })
    if (!response.ok) {
      const d = (await response.json().catch(() => null)) as { codigo?: string } | null
      throw new Error(mensajeErrorIA(d?.codigo))
    }
    const d = (await response.json()) as RespuestaIdentificar
    if (d.identificada === false && typeof d.modelo === 'string') return d
    if (
      d.identificada !== true ||
      !cartaPorId(d.cartaId) ||
      !['derecho', 'invertida'].includes(d.orientacion) ||
      !Number.isFinite(d.confianza) ||
      d.confianza < 75 ||
      d.confianza > 100 ||
      typeof d.modelo !== 'string'
    )
      throw new Error(avisoIA)
    return d
  } catch (e) {
    if (signal.aborted) throw new DOMException('Cancelado', 'AbortError')
    if (e instanceof FotoNoPreparada || (e instanceof Error && e.message.startsWith(avisoIA)))
      throw e
    throw new Error(avisoIA)
  } finally {
    limite.removeEventListener('abort', abortar)
  }
}
