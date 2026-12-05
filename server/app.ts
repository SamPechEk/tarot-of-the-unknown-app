import express from 'express'
import cors from 'cors'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { crearGemini, MODELOS, diagnosticoIA } from './gemini.ts'
import { mazo, validarPeticion } from './solicitud.ts'
export { validarPeticion } from './solicitud.ts'
export const root = resolve(fileURLToPath(new URL('..', import.meta.url)))
export function crearApp(
  opciones: {
    apiKey?: string
    modelos?: string[]
    fetcher?: typeof fetch
    corsOrigin?: string
    servirFrontend?: boolean
  } = {},
) {
  const app = express()
  app.disable('x-powered-by')
  const permitidos = (opciones.corsOrigin || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  app.use(cors({ origin: permitidos.length ? permitidos : false }))
  app.use(express.json({ limit: '16kb' }))
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    next()
  })
  const gemini = crearGemini({
    apiKey: opciones.apiKey,
    modelos: opciones.modelos || MODELOS,
    fetcher: opciones.fetcher,
    mazo,
  })
  const limites = new Map<string, { inicio: number; n: number }>()
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', aiConfigured: Boolean(opciones.apiKey) })
  })
  app.post('/api/interpretar', async (req, res) => {
    if (!validarPeticion(req.body)) {
      res.status(400).json({
        error: 'La solicitud no es válida. Revisa el tipo de tirada, las cartas y sus posiciones.',
      })
      return
    }
    const ip = req.ip || 'local'
    const ahora = Date.now()
    for (const [k, v] of limites) if (ahora - v.inicio > 600000) limites.delete(k)
    const limite = limites.get(ip) || { inicio: ahora, n: 0 }
    if (limite.n >= 20 || (!limites.has(ip) && limites.size >= 1000)) {
      res.status(429).json({
        error:
          'Has consultado varias lecturas. Espera unos minutos; la guía offline sigue disponible.',
      })
      return
    }
    limite.n++
    limites.set(ip, limite)
    try {
      res.json(await gemini.generar(req.body))
    } catch (error) {
      res.status(503).json({
        ...diagnosticoIA(error),
        error:
          'La lectura por IA no está disponible en este momento. Puedes seguir consultando la guía sin conexión.',
      })
    }
  })
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Esta ruta no existe.' })
  })
  if (opciones.servirFrontend && existsSync(resolve(root, 'dist/index.html'))) {
    app.use(
      express.static(resolve(root, 'dist'), {
        setHeaders: (res, path) => {
          if (path.endsWith('sw.js') || path.endsWith('.webmanifest'))
            res.setHeader('Cache-Control', 'no-cache')
        },
      }),
    )
    app.get(/.*/, (_req, res) => {
      res.sendFile(resolve(root, 'dist/index.html'))
    })
  }
  app.use(
    (
      error: { status?: number },
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      res
        .status(error.status === 413 ? 413 : 400)
        .json({ error: 'No se pudo procesar la solicitud. Envía un JSON válido de hasta 16 KB.' })
    },
  )
  return app
}
