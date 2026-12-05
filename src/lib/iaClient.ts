import type { PeticionIA, RespuestaIA } from '../data/types'
import { claveIA } from './claveIA'
import { leer, guardar } from './storage'
export const avisoIA =
  'La lectura por IA no está disponible en este momento. Puedes seguir consultando la interpretación completa de la guía sin conexión.'
export async function interpretarIA(peticion: PeticionIA): Promise<RespuestaIA> {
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
      signal: AbortSignal.timeout(65000),
    })
    if (!res.ok) throw new Error(avisoIA)
    const respuesta: RespuestaIA = await res.json()
    if (!respuesta.texto || !respuesta.modelo) throw new Error(avisoIA)
    const vigentes = Object.entries(cache)
      .filter(([, v]) => v && typeof v.fecha === 'number' && Date.now() - v.fecha < 86400000)
      .slice(-199)
    guardar('ia', { ...Object.fromEntries(vigentes), [clave]: { fecha: Date.now(), respuesta } })
    return respuesta
  } catch {
    throw new Error(avisoIA)
  }
}
