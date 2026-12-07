import type { PeticionIA, RespuestaIA } from '../data/types'
import { claveIA } from './claveIA'
import { leer, guardar } from './storage'
export const avisoIA =
  'La lectura por IA no está disponible en este momento. Puedes seguir consultando la interpretación completa de la guía sin conexión.'
const detallesIA: Record<string, string> = {
  sin_configurar: 'Falta configurar Gemini en el servidor.',
  credenciales: 'Gemini rechazó la clave o sus permisos. Revisa su configuración.',
  cuota: 'Gemini no tiene cuota disponible en este momento.',
  modelo_no_disponible: 'Los modelos configurados no están disponibles.',
  timeout: 'Gemini no respondió dentro del tiempo disponible.',
  red: 'No se pudo conectar con Gemini.',
  respuesta_vacia: 'Gemini no devolvió una lectura.',
  solicitud_rechazada: 'Gemini rechazó la solicitud. Revisa los modelos configurados.',
}
export function mensajeErrorIA(codigo?: string) {
  const detalle =
    typeof codigo === 'string' && Object.hasOwn(detallesIA, codigo) ? detallesIA[codigo] : ''
  return `${avisoIA}${detalle ? ` ${detalle}` : ''}`
}
export async function interpretarIA(peticion: PeticionIA, timeoutMs = 65000): Promise<RespuestaIA> {
  const clave = claveIA(peticion)
  const raw = leer<Record<string, { fecha: number; respuesta: RespuestaIA }> | null>('ia', {})
  const cache = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const previa = cache[clave]
  if (
    previa?.respuesta?.texto &&
    previa.respuesta.modelo &&
    typeof previa.fecha === 'number' &&
    Date.now() - previa.fecha < 86400000
  )
    return { ...previa.respuesta, cached: true }
  if (!navigator.onLine) throw new Error(avisoIA)
  try {
    const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/interpretar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(peticion),
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (!res.ok) {
      const datos = (await res.json().catch(() => null)) as { codigo?: string } | null
      throw new Error(mensajeErrorIA(datos?.codigo))
    }
    const respuesta: RespuestaIA = await res.json()
    if (!respuesta.texto || !respuesta.modelo) throw new Error(avisoIA)
    const vigentes = Object.entries(cache)
      .filter(([, v]) => v && typeof v.fecha === 'number' && Date.now() - v.fecha < 86400000)
      .slice(-199)
    guardar('ia', { ...Object.fromEntries(vigentes), [clave]: { fecha: Date.now(), respuesta } })
    return respuesta
  } catch (error) {
    if (error instanceof Error && error.message.startsWith(avisoIA)) throw error
    throw new Error(avisoIA)
  }
}
