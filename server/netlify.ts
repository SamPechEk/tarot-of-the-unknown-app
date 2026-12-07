import { crearGemini, diagnosticoIA } from './gemini.ts'
import { mazo, validarPeticion } from './solicitud.ts'
import { crearIdentificador, validarFoto, LIMITE_SOLICITUD_FOTO } from './identificar.ts'
import type { PeticionIdentificar, PeticionIA } from '../src/data/types.ts'

export function crearApiNetlify(
  opciones: {
    apiKey?: string
    modelos?: string[]
    corsOrigin?: string
    fetcher?: typeof fetch
  } = {},
) {
  const gemini = crearGemini({ ...opciones, mazo, timeoutMs: 15000, presupuestoMs: 50000 })
  const identificar = crearIdentificador({
    ...opciones,
    mazo,
    timeoutMs: 15000,
    presupuestoMs: 50000,
  })
  const permitidos = (opciones.corsOrigin || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  const limites = new Map<string, { inicio: number; n: number }>()
  return async (request: Request, ip: string): Promise<Response> => {
    const url = new URL(request.url)
    const origen = request.headers.get('Origin')
    const headers = new Headers({
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      Vary: 'Origin',
    })
    if (origen && (origen === url.origin || permitidos.includes(origen))) {
      headers.set('Access-Control-Allow-Origin', origen)
      headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
      headers.set('Access-Control-Allow-Headers', 'Content-Type')
    }
    const json = (body: unknown, status = 200) => Response.json(body, { status, headers })
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
    if (url.pathname === '/api/health') {
      if (request.method !== 'GET') return json({ error: 'Método no permitido.' }, 405)
      return json({ status: 'ok', aiConfigured: Boolean(opciones.apiKey) })
    }
    const esFoto = url.pathname === '/api/identificar'
    if (!esFoto && url.pathname !== '/api/interpretar')
      return json({ error: 'Esta ruta no existe.' }, 404)
    if (request.method !== 'POST')
      return json({ error: 'Usa POST para consultar una lectura.' }, 405)
    if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))
      return json({ error: 'Envía la solicitud como JSON.' }, 415)
    const maxBytes = esFoto ? LIMITE_SOLICITUD_FOTO : 16384
    const grande = {
      error: esFoto
        ? 'La foto comprimida supera el límite de 2 MB.'
        : 'La solicitud supera el límite de 16 KB.',
    }
    if (Number(request.headers.get('Content-Length')) > maxBytes) return json(grande, 413)
    let body: unknown
    try {
      const reader = request.body?.getReader()
      const trozos: Uint8Array[] = []
      let bytes = 0
      if (reader)
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          bytes += value.byteLength
          if (bytes > maxBytes) {
            await reader.cancel()
            return json(grande, 413)
          }
          trozos.push(value)
        }
      body = JSON.parse(Buffer.concat(trozos).toString('utf8'))
    } catch {
      return json({ error: 'No se pudo procesar la solicitud. Envía un JSON válido.' }, 400)
    }
    if (esFoto ? !validarFoto(body) : !validarPeticion(body))
      return json(
        {
          error: esFoto
            ? 'Envía una foto JPEG válida y comprimida.'
            : 'La solicitud no es válida. Revisa las cartas y sus posiciones.',
        },
        400,
      )
    const ahora = Date.now()
    for (const [k, v] of limites) if (ahora - v.inicio > 600000) limites.delete(k)
    const limite = limites.get(ip) || { inicio: ahora, n: 0 }
    if (limite.n >= 20 || (!limites.has(ip) && limites.size >= 1000))
      return json(
        {
          error:
            'Espera unos minutos antes de consultar otra lectura. La guía offline sigue disponible.',
        },
        429,
      )
    limite.n++
    limites.set(ip, limite)
    try {
      return json(
        esFoto
          ? await identificar(body as PeticionIdentificar)
          : await gemini.generar(body as PeticionIA),
      )
    } catch (error) {
      return json(
        {
          ...diagnosticoIA(error),
          error:
            'La lectura por IA no está disponible en este momento. Puedes seguir consultando la guía sin conexión.',
        },
        503,
      )
    }
  }
}
