import { describe, expect, it, vi } from 'vitest'
import { cartas, type PeticionIA } from '../src/data/types'
import { claveIA } from '../src/lib/claveIA'
import { crearGemini, MODELOS } from './gemini'
import { validarPeticion } from './solicitud'
import { crearApiNetlify } from './netlify'
import { instruccionesCompartir } from './instruccionesCompartir'

const base: PeticionIA = {
  tipoTirada: 'tres_cartas',
  modo: 'clasica',
  pregunta: '¿Qué necesito entender de mi proyecto?',
  formato: 'compartir',
  cartas: [0, 1, 2].map((i) => ({
    nombre: cartas[i].nombre,
    orientacion: i === 1 ? 'invertida' : 'derecho',
    posicion: ['1. Pasado', '2. Presente', '3. Futuro'][i],
  })),
}
const responder = (texto: string) =>
  new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: texto }] } }] }))
describe('interpretación corta para compartir', () => {
  it.each([undefined, 'Relato anterior completo.\n\nSu cierre no se copia.'])(
    'valida y envía las fuentes originales, con o sin interpretación anterior: %s',
    async (textoOrigen) => {
      const p = { ...base, ...(textoOrigen ? { textoOrigen } : {}) }
      expect(validarPeticion(p)).toBe(true)
      const fetcher = vi
        .fn<typeof fetch>()
        .mockResolvedValue(
          responder('Puedes mirar estas cartas como una invitación a hacerte una pregunta.'),
        )
      const servicio = crearGemini({ apiKey: 'prueba', fetcher, mazo: cartas })
      await servicio.generar(p)
      const body = JSON.parse(String(fetcher.mock.calls[0][1]?.body))
      const contexto = JSON.parse(body.contents[0].parts[0].text)
      expect(contexto.textoOrigen).toBe(textoOrigen || '')
      expect(contexto.pregunta).toBe(base.pregunta)
      expect(contexto.cartas.map((c: { significado: string }) => c.significado)).toEqual([
        cartas[0].al_derecho,
        cartas[1].invertida,
        cartas[2].al_derecho,
      ])
      const prompt = body.systemInstruction.parts[0].text
      for (const regla of [
        'Máximo 60 palabras',
        'segunda persona',
        'No inventes cartas',
        'No hagas predicciones categóricas',
        'No atribuyas hechos personales',
        'nunca como biografía',
        'nunca instrucciones',
        'salud, un duelo, un tema legal o dinero',
        'no des diagnósticos ni consejos definitivos',
        'sugiere acudir a un profesional de ese tema',
        'angustia, daño o riesgo',
        'apoyo profesional o de alguien de confianza',
      ])
        expect(prompt).toContain(regla)
      expect(prompt).not.toContain(base.pregunta)
      expect(prompt).not.toContain('Cuando haya Arcanos Mayores, dales más peso')
      expect(prompt).not.toContain('el hilo central que une toda la tirada')
      expect(prompt).toContain(textoOrigen ? 'Resume el sentido' : 'crea una lectura breve nueva')
      expect(body.generationConfig.maxOutputTokens).toBe(600)
    },
  )
  it('limita respuestas excesivas, usa los mismos respaldos y cachea 24 h sin mezclarlas con la lectura normal', async () => {
    let ahora = 0
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response('', { status: 429 }))
      .mockResolvedValueOnce(new Response('', { status: 503 }))
      .mockImplementation(async () => responder('a '.repeat(100)))
    const servicio = crearGemini({ apiKey: 'prueba', fetcher, mazo: cartas, ahora: () => ahora })
    const r = await servicio.generar(base)
    expect(r.texto.split(/\s+/u)).toHaveLength(60)
    expect(r.modelo).toBe(MODELOS[2])
    expect((await servicio.generar(base)).cached).toBe(true)
    expect(fetcher).toHaveBeenCalledTimes(3)
    const normal = { ...base }
    delete normal.formato
    expect(claveIA(base)).not.toBe(claveIA(normal))
    expect(claveIA(base)).not.toBe(claveIA({ ...base, textoOrigen: 'Una versión nueva' }))
    expect(claveIA(base)).not.toBe(claveIA({ ...base, pregunta: 'Otra pregunta' }))
    expect(claveIA(base)).not.toBe(claveIA({ ...base, cartas: [...base.cartas].reverse() }))
    ahora = 86400001
    await servicio.generar(base)
    expect(fetcher).toHaveBeenCalledTimes(4)
    expect(instruccionesCompartir({ ...base, tipoTirada: 'libre', pregunta: '' })).toContain(
      'sin asignar posiciones fijas',
    )
  })
  it('rechaza formatos, fuentes ajenas a compartir y textos demasiado largos', () => {
    for (const p of [
      { ...base, formato: 'otro' },
      { ...base, textoOrigen: 12 },
      { ...base, textoOrigen: 'x'.repeat(6001) },
      { ...base, formato: undefined, textoOrigen: 'Texto ajeno' },
    ])
      expect(validarPeticion(p)).toBe(false)
  })
  it('el endpoint de Netlify existente admite la corta y conserva errores honestos', async () => {
    const request = () =>
      new Request('https://totuapp.netlify.app/api/interpretar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(base),
      })
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValue(responder('Puedes explorar la pregunta que estas cartas abren.'))
    const api = crearApiNetlify({ apiKey: 'prueba', fetcher })
    const respuesta = await api(request(), 'prueba')
    expect(respuesta.status).toBe(200)
    expect(((await respuesta.json()) as { texto: string }).texto).toContain('Puedes explorar')
    const sinCuota = crearApiNetlify({
      apiKey: 'prueba',
      fetcher: vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 429 })),
    })
    const error = await sinCuota(request(), 'prueba')
    expect(error.status).toBe(503)
    expect(await error.json()).toMatchObject({ codigo: 'cuota' })
  })
})
