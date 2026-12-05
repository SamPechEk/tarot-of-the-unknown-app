import 'dotenv/config'
import { crearApp } from './app.ts'
const port = Number(process.env.PORT || 3001)
const app = crearApp({
  apiKey: process.env.GEMINI_API_KEY,
  modelos: process.env.GEMINI_MODELS?.split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  corsOrigin: process.env.CORS_ORIGIN,
  servirFrontend: process.env.NODE_ENV === 'production',
})
app.listen(port, '0.0.0.0', () =>
  console.log(
    `Servidor listo en el puerto ${port}. IA ${process.env.GEMINI_API_KEY ? 'configurada' : 'sin configurar; guía offline disponible'}.`,
  ),
)
