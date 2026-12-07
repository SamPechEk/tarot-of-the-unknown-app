export const MODELOS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.6-flash']
type CodigoIA =
  | 'sin_configurar'
  | 'credenciales'
  | 'cuota'
  | 'modelo_no_disponible'
  | 'timeout'
  | 'red'
  | 'respuesta_vacia'
  | 'solicitud_rechazada'
  | 'no_disponible'
const motivosPublicos = [
  'API_KEY_INVALID',
  'API_KEY_SERVICE_BLOCKED',
  'API_KEY_HTTP_REFERRER_BLOCKED',
  'API_KEY_IP_ADDRESS_BLOCKED',
  'SERVICE_DISABLED',
  'BILLING_DISABLED',
]
export class GeminiNoDisponible extends Error {
  codigo: CodigoIA
  statusProveedor?: number
  motivoProveedor?: string
  constructor(
    codigo: CodigoIA = 'no_disponible',
    statusProveedor?: number,
    motivoProveedor?: string,
  ) {
    super(
      'La lectura por IA no está disponible en este momento. La interpretación offline sigue disponible.',
    )
    this.codigo = codigo
    this.statusProveedor = statusProveedor
    this.motivoProveedor =
      motivoProveedor && motivosPublicos.includes(motivoProveedor) ? motivoProveedor : undefined
  }
}
export function diagnosticoIA(error: unknown) {
  return error instanceof GeminiNoDisponible
    ? {
        codigo: error.codigo,
        statusProveedor: error.statusProveedor,
        motivoProveedor: error.motivoProveedor,
      }
    : { codigo: 'no_disponible' }
}

export type OpcionesGemini = {
  apiKey?: string
  modelos?: string[]
  fetcher?: typeof fetch
  ahora?: () => number
  timeoutMs?: number
  presupuestoMs?: number
}
export function textoGemini(datos: unknown): string {
  const d = datos as {
    candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[]
  } | null
  const partes = d?.candidates?.[0]?.content?.parts
  return Array.isArray(partes)
    ? partes
        .filter((p) => !p.thought && typeof p.text === 'string')
        .map((p) => p.text)
        .join('\n')
        .trim()
    : ''
}
export async function consultarGemini<T>(
  {
    apiKey,
    modelos = MODELOS,
    fetcher = fetch,
    ahora = Date.now,
    timeoutMs = 20000,
    presupuestoMs = Infinity,
  }: OpcionesGemini,
  cuerpo: Record<string, unknown>,
  procesar: (datos: unknown, modelo: string) => T | undefined,
  imagen = false,
): Promise<T> {
  if (!apiKey?.trim()) throw new GeminiNoDisponible('sin_configurar')
  const fallos: GeminiNoDisponible[] = []
  const limite = ahora() + presupuestoMs
  for (const modelo of modelos) {
    const restante = limite - ahora()
    if (restante <= 0) throw new GeminiNoDisponible('timeout')
    try {
      const respuesta = await fetcher(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey.trim() },
          signal: AbortSignal.timeout(Math.min(timeoutMs, restante)),
          body: JSON.stringify(cuerpo),
        },
      )
      if (!respuesta.ok) {
        if (
          [400, 401, 403].includes(respuesta.status) ||
          (imagen && [415, 422].includes(respuesta.status))
        ) {
          const body = (await respuesta.json().catch(() => null)) as {
            error?: { details?: { reason?: string }[] }
          } | null
          const motivo = Array.isArray(body?.error?.details)
            ? body.error.details.find(
                (d) => typeof d.reason === 'string' && motivosPublicos.includes(d.reason),
              )?.reason
            : undefined
          if ([401, 403].includes(respuesta.status) || motivo)
            throw new GeminiNoDisponible('credenciales', respuesta.status, motivo)
          // Un modelo sin visión no impide probar los demás; nunca se devuelve su mensaje.
          if (imagen && [400, 415, 422].includes(respuesta.status)) {
            fallos.push(new GeminiNoDisponible('modelo_no_disponible', respuesta.status))
            continue
          }
          throw new GeminiNoDisponible('solicitud_rechazada', respuesta.status)
        }
        fallos.push(
          new GeminiNoDisponible(
            respuesta.status === 429
              ? 'cuota'
              : respuesta.status === 404
                ? 'modelo_no_disponible'
                : 'no_disponible',
            respuesta.status,
          ),
        )
        continue
      }
      const datos: unknown = await respuesta.json().catch(() => null)
      const resultado = procesar(datos, modelo)
      if (resultado !== undefined) return resultado
      fallos.push(new GeminiNoDisponible('respuesta_vacia'))
    } catch (error) {
      if (error instanceof GeminiNoDisponible) throw error
      fallos.push(
        new GeminiNoDisponible(
          error instanceof Error && ['TimeoutError', 'AbortError'].includes(error.name)
            ? 'timeout'
            : 'red',
        ),
      )
    }
  }
  throw fallos.find((f) => f.codigo === 'cuota') || fallos.at(-1) || new GeminiNoDisponible()
}
