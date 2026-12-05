import type { Config, Context } from '@netlify/functions'
import { crearApiNetlify } from '../../server/netlify.ts'

const api = crearApiNetlify({
  apiKey: process.env.GEMINI_API_KEY,
  modelos: process.env.GEMINI_MODELS?.split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  corsOrigin: process.env.CORS_ORIGIN,
})

export default async (request: Request, context: Context) => api(request, context.ip)
export const config: Config = { path: '/api/*', preferStatic: false }
