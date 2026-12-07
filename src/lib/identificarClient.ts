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
    const r = region || { x: 0, y: 0, ancho: imagen.width, alto: imagen.height }
    const escala = Math.min(1, 1024 / Math.max(r.ancho, r.alto))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(r.ancho * escala))
    canvas.height = Math.max(1, Math.round(r.alto * escala))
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
