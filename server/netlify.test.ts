import { expect, it, vi } from 'vitest'
import { crearApiNetlify } from './netlify.ts'
import { crearGemini } from './gemini.ts'
import { mazo } from './solicitud.ts'

const peticion = {
  tipoTirada: 'dia',
  modo: 'clasica',
  cartas: [{ nombre: 'El Loco', orientacion: 'derecho', posicion: 'Mensaje principal' }],
}
const request = (body: unknown = peticion) =>
  new Request('https://totuapp.netlify.app/api/interpretar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
const exito = () =>
  new Response(
    JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Respuesta simulada.' }] } }] }),
  )

it('health responde sin Express, sin puertos y sin exponer la clave', async () => {
  const api = crearApiNetlify({ apiKey: 'clave-artificial-para-pruebas' })
  const res = await api(new Request('https://totuapp.netlify.app/api/health'), 'ip-prueba')
  expect(res.status).toBe(200)
  expect(await res.json()).toEqual({ status: 'ok', aiConfigured: true })
  expect(res.headers.get('Cache-Control')).toBe('no-store')
})

it.each([
  [429, 'cuota'],
  [404, 'modelo_no_disponible'],
  [503, 'no_disponible'],
] as const)(
  'identifica el error %s de Gemini sin exponer el cuerpo del proveedor',
  async (status, codigo) => {
    const fetcher = vi.fn<typeof fetch>().mockImplementation(
      async () =>
        new Response(JSON.stringify({ error: { message: 'detalle-privado-del-proveedor' } }), {
          status,
        }),
    )
    const api = crearApiNetlify({ apiKey: 'clave-privada-de-prueba', fetcher })
    const res = await api(request(), 'ip-prueba')
    const texto = await res.text()
    expect(res.status).toBe(503)
    expect(JSON.parse(texto)).toMatchObject({ codigo, statusProveedor: status })
    expect(texto).not.toContain('detalle-privado-del-proveedor')
    expect(texto).not.toContain('clave-privada-de-prueba')
    expect(fetcher).toHaveBeenCalledTimes(3)
  },
)

it('identifica API_KEY_INVALID sin devolver la clave ni mensajes de Google', async () => {
  const fetcher = vi.fn<typeof fetch>().mockImplementation(
    async () =>
      new Response(
        JSON.stringify({
          error: { message: 'clave-privada-de-prueba', details: [{ reason: 'API_KEY_INVALID' }] },
        }),
        { status: 400 },
      ),
  )
  const api = crearApiNetlify({ apiKey: 'clave-privada-de-prueba', fetcher })
  const res = await api(request(), 'ip-prueba')
  const texto = await res.text()
  expect(JSON.parse(texto)).toMatchObject({
    codigo: 'credenciales',
    statusProveedor: 400,
    motivoProveedor: 'API_KEY_INVALID',
  })
  expect(texto).not.toContain('clave-privada-de-prueba')
  expect(fetcher).toHaveBeenCalledTimes(1)
})
it('el POST válido responde con fallback y la caché evita la siguiente llamada', async () => {
  const fetcher = vi
    .fn<typeof fetch>()
    .mockResolvedValueOnce(new Response('', { status: 429 }))
    .mockResolvedValueOnce(exito())
  const api = crearApiNetlify({ apiKey: 'prueba', fetcher })
  const uno = await api(request(), 'ip-prueba')
  expect(uno.status).toBe(200)
  expect(await uno.json()).toEqual({
    texto: 'Respuesta simulada.',
    modelo: 'gemini-3.1-flash-lite',
    cached: false,
  })
  const dos = await api(request(), 'ip-prueba')
  expect(((await dos.json()) as { cached: boolean }).cached).toBe(true)
  expect(fetcher).toHaveBeenCalledTimes(2)
})
it('sin clave devuelve 503 JSON controlado, conservando la guía offline', async () => {
  const api = crearApiNetlify()
  const res = await api(request(), 'ip-prueba')
  expect(res.status).toBe(503)
  expect(((await res.json()) as { error: string }).error).toContain('sin conexión')
})
it('acepta una tirada libre y envía la secuencia con sus textos originales a Gemini', async () => {
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => exito())
  const api = crearApiNetlify({ apiKey: 'prueba', fetcher })
  const res = await api(
    request({
      tipoTirada: 'libre',
      modo: 'clasica',
      pregunta: 'Mi pregunta abierta',
      cartas: [
        { nombre: mazo[0].nombre, orientacion: 'derecho', posicion: 'Carta 1' },
        { nombre: mazo[1].nombre, orientacion: 'invertida', posicion: 'Carta 2' },
      ],
    }),
    'ip-prueba',
  )
  expect(res.status).toBe(200)
  expect(fetcher).toHaveBeenCalledTimes(1)
  const enviada = JSON.parse(String(fetcher.mock.calls[0][1]?.body))
  expect(enviada.systemInstruction.parts[0].text).toContain('como una historia que se desarrolla')
  const contenido = enviada.contents[0].parts[0].text
  expect(contenido.indexOf('Carta 1')).toBeLessThan(contenido.indexOf('Carta 2'))
  expect(contenido).toContain(mazo[0].al_derecho)
  expect(contenido).toContain(mazo[1].invertida)
})
it('rechaza JSON corrupto, payload grande y cartas inventadas sin consultar al proveedor', async () => {
  const fetcher = vi.fn<typeof fetch>()
  const api = crearApiNetlify({ apiKey: 'prueba', fetcher })
  const malo = await api(
    new Request('https://totuapp.netlify.app/api/interpretar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{',
    }),
    'ip',
  )
  expect(malo.status).toBe(400)
  expect((await api(request({ ...peticion, pregunta: 'x'.repeat(17000) }), 'ip')).status).toBe(413)
  expect(
    (
      await api(
        request({ ...peticion, cartas: [{ ...peticion.cartas[0], nombre: 'Inventada' }] }),
        'ip',
      )
    ).status,
  ).toBe(400)
  expect(fetcher).not.toHaveBeenCalled()
})
it('reserva /api: rutas y métodos desconocidos nunca devuelven index.html', async () => {
  const api = crearApiNetlify()
  const res = await api(new Request('https://totuapp.netlify.app/api/desconocida'), 'ip')
  expect(res.status).toBe(404)
  expect(res.headers.get('Content-Type')).toContain('application/json')
  expect((await api(new Request('https://totuapp.netlify.app/api/interpretar'), 'ip')).status).toBe(
    405,
  )
})
it('preflight permite el origen HTTPS sin puerto cuando está configurado', async () => {
  const api = crearApiNetlify({ corsOrigin: 'https://otro-frontend.example.com' })
  const res = await api(
    new Request('https://totuapp.netlify.app/api/interpretar', {
      method: 'OPTIONS',
      headers: { Origin: 'https://otro-frontend.example.com' },
    }),
    'ip',
  )
  expect(res.status).toBe(204)
  expect(res.headers.get('Access-Control-Allow-Origin')).toBe('https://otro-frontend.example.com')
  expect(res.headers.get('Access-Control-Allow-Methods')).toContain('POST')
})
it('limita llamadas por IP y no comparte el contador entre visitantes', async () => {
  const api = crearApiNetlify({
    apiKey: 'prueba',
    fetcher: vi.fn<typeof fetch>().mockImplementation(async () => exito()),
  })
  for (let i = 0; i < 20; i++) expect((await api(request(), 'ip-uno')).status).toBe(200)
  expect((await api(request(), 'ip-uno')).status).toBe(429)
  expect((await api(request(), 'ip-dos')).status).toBe(200)
})
it('respeta el presupuesto total de tiempo del entorno serverless', async () => {
  let ahora = 0
  const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => {
    ahora += 16000
    throw new Error('tiempo agotado')
  })
  const g = crearGemini({
    apiKey: 'prueba',
    fetcher,
    mazo,
    ahora: () => ahora,
    modelos: ['uno', 'dos', 'tres', 'cuatro', 'cinco'],
    timeoutMs: 15000,
    presupuestoMs: 50000,
  })
  await expect(g.generar(peticion as Parameters<typeof g.generar>[0])).rejects.toThrow('offline')
  expect(fetcher).toHaveBeenCalledTimes(4)
})
