import type { PeticionIA, RespuestaIA, Carta } from '../src/data/types.ts'
import { claveIA } from '../src/lib/claveIA.ts'
import { instruccionesLectura } from './instruccionesLectura.ts'
import { instruccionesCompartir } from './instruccionesCompartir.ts'
import { limitarTextoCompartir } from '../src/lib/textoCompartir.ts'

import { MODELOS, GeminiNoDisponible, consultarGemini, textoGemini } from './geminiTransporte.ts'
export { MODELOS, GeminiNoDisponible, diagnosticoIA } from './geminiTransporte.ts'
type EntradaCache = { fecha: number; respuesta: RespuestaIA }
export function crearGemini({
  apiKey,
  modelos = MODELOS,
  fetcher = fetch,
  ahora = Date.now,
  mazo,
  timeoutMs = 20000,
  presupuestoMs = Infinity,
}: {
  apiKey?: string
  modelos?: string[]
  fetcher?: typeof fetch
  ahora?: () => number
  mazo: Carta[]
  timeoutMs?: number
  presupuestoMs?: number
}) {
  const cache = new Map<string, EntradaCache>()
  const pendientes = new Map<string, Promise<RespuestaIA>>()
  async function generar(p: PeticionIA): Promise<RespuestaIA> {
    if (!apiKey?.trim()) throw new GeminiNoDisponible('sin_configurar')
    const clave = claveIA(p)
    const previa = cache.get(clave)
    if (previa && ahora() - previa.fecha < 86400000) {
      cache.delete(clave)
      cache.set(clave, previa)
      return { ...previa.respuesta, cached: true }
    }
    cache.delete(clave)
    if (pendientes.has(clave)) return pendientes.get(clave)!
    const tarea = consultar(p, clave)
    pendientes.set(clave, tarea)
    try {
      return await tarea
    } finally {
      pendientes.delete(clave)
    }
  }
  async function consultar(p: PeticionIA, clave: string): Promise<RespuestaIA> {
    const contexto = p.cartas.map((c) => {
      const ref = mazo.find((m) => m.nombre === c.nombre)!
      return {
        ...c,
        personaje: ref.personaje,
        elemento: ref.elemento,
        palabras_clave: ref.palabras_clave,
        significado: c.orientacion === 'invertida' ? ref.invertida : ref.al_derecho,
      }
    })
    const resultado = await consultarGemini(
      { apiKey, modelos, fetcher, ahora, timeoutMs, presupuestoMs },
      {
        systemInstruction: {
          parts: [
            {
              text:
                p.formato === 'compartir'
                  ? instruccionesCompartir(p)
                  : instruccionesLectura(p, contexto),
            },
          ],
        },
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: JSON.stringify({
                  tipo: p.tipoTirada,
                  enfoque: p.modo,
                  pregunta: p.pregunta || '',
                  cartas: contexto,
                  ...(p.formato === 'compartir' ? { textoOrigen: p.textoOrigen || '' } : {}),
                }),
              },
            ],
          },
        ],
        generationConfig: {
          maxOutputTokens: p.formato === 'compartir' ? 600 : 1800,
          temperature: 0.3,
        },
      },
      (datos, modelo) => {
        const original = textoGemini(datos)
        const texto = p.formato === 'compartir' ? limitarTextoCompartir(original) : original
        return texto ? { texto, modelo, cached: false } : undefined
      },
    )
    for (const [k, v] of cache) if (ahora() - v.fecha >= 86400000) cache.delete(k)
    cache.set(clave, { fecha: ahora(), respuesta: resultado })
    if (cache.size > 200) cache.delete(cache.keys().next().value!)
    return resultado
  }
  return { generar }
}
