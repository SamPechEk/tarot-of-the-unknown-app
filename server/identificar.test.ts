import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import type { Server } from 'node:http'
import { cartas } from '../src/data/types'
import { crearIdentificador, mapearCarta, validarFoto, CONFIANZA_MINIMA } from './identificar'
import { MODELOS } from './gemini'
import { crearApiNetlify } from './netlify'
import { crearApp } from './app'
const foto = {
  mimeType: 'image/jpeg' as const,
  imagen: readFileSync('public/cartas/T00_TheFool.jpg').toString('base64'),
}
const dato = {
  carta: 'The Fool',
  arcano: 'mayor',
  palo: null,
  numero: null,
  orientacion: 'invertida',
  confianza: 95,
}
const respuesta = (d: unknown = dato) =>
  new Response(
    JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(d) }] } }] }),
  )
const servidores: Server[] = []
afterEach(async () => {
  await Promise.all(servidores.splice(0).map((s) => new Promise<void>((r) => s.close(() => r()))))
})
describe('Mapeo estricto de las 78 equivalencias', () => {
  it('acepta las 78 por nombre español e inglés, sin alterar el dataset', () => {
    for (const c of cartas)
      for (const nombre of [c.nombre, c.id.split('_')[1].replace(/([a-z])([A-Z])/g, '$1 $2')]) {
        const mayor = c.palo_id === 'arcanos-mayores'
        expect(
          mapearCarta(
            {
              carta: nombre.toUpperCase(),
              arcano: mayor ? 'mayor' : 'menor',
              palo: mayor ? null : c.palo,
              numero: mayor ? null : c.numero,
            },
            cartas,
          )?.id,
        ).toBe(c.id)
      }
    expect(
      mapearCarta(
        { carta: '  sota de PENTÁCULOS ', arcano: 'menor', palo: 'coins', numero: 'page' },
        cartas,
      )?.id,
    ).toBe('T74_PageOfPentacles')
    expect(
      mapearCarta({ carta: 'VIII of cups', arcano: 'menor', palo: 'copas', numero: 8 }, cartas)?.id,
    ).toBe('T43_EightOfCups')
    expect(mapearCarta({ ...dato, carta: 'La Papisa' }, cartas)?.id).toBe('T02_TheHighPriestess')
  })
  it('rechaza nombres parciales, cartas ajenas y contradicciones de palo, rango y arcano', () => {
    for (const d of [
      null,
      [],
      {},
      { ...dato, carta: 'Fool Cat New Card' },
      { ...dato, carta: 'Queen' },
      { ...dato, arcano: 'menor' },
      { carta: 'Queen of Cups', arcano: 'menor', palo: 'swords', numero: 'queen' },
      { carta: 'Queen of Cups', arcano: 'menor', palo: 'cups', numero: 'king' },
    ])
      expect(mapearCarta(d, cartas)).toBeUndefined()
  })
})
describe('Imagen, JSON y respaldo del proveedor', () => {
  it.each(MODELOS)(
    'envía inlineData JPEG al modelo %s y no guarda ni cachea la foto',
    async (modelo) => {
      const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => respuesta())
      const identificar = crearIdentificador({
        apiKey: 'secreto-de-prueba',
        modelos: [modelo],
        fetcher,
        mazo: cartas,
      })
      const resultado = await identificar(foto)
      expect(resultado).toEqual({
        identificada: true,
        cartaId: cartas[0].id,
        orientacion: 'invertida',
        confianza: 95,
        modelo,
      })
      await identificar(foto)
      expect(fetcher).toHaveBeenCalledTimes(2)
      const enviado = JSON.parse(String(fetcher.mock.calls[0][1]?.body))
      expect(enviado.contents[0].parts[1].inlineData).toEqual({
        mimeType: 'image/jpeg',
        data: foto.imagen,
      })
      expect(enviado.generationConfig.responseMimeType).toBe('application/json')
      expect(JSON.stringify(resultado)).not.toContain(foto.imagen)
      expect(JSON.stringify(resultado)).not.toContain('secreto-de-prueba')
    },
  )
  it.each(['Image input not supported by model', 'Only text input is supported'])(
    'salta un rechazo de imagen (%s) y después la cuota, respetando el orden',
    async (message) => {
      const fetcher = vi
        .fn<typeof fetch>()
        .mockResolvedValueOnce(
          new Response(JSON.stringify({ error: { message } }), {
            status: 400,
          }),
        )
        .mockResolvedValueOnce(new Response('', { status: 429 }))
        .mockResolvedValueOnce(respuesta())
      expect(
        (await crearIdentificador({ apiKey: 'prueba', fetcher, mazo: cartas })(foto)).modelo,
      ).toBe(MODELOS[2])
      expect(fetcher.mock.calls.map(([u]) => String(u).split('/models/')[1].split(':')[0])).toEqual(
        MODELOS,
      )
    },
  )
  it.each([0, CONFIANZA_MINIMA - 1, 101, null])(
    'devuelve no identificada con confianza %s, sin adivinar',
    async (confianza) => {
      const fetcher = vi.fn<typeof fetch>().mockResolvedValue(respuesta({ ...dato, confianza }))
      expect(await crearIdentificador({ apiKey: 'prueba', fetcher, mazo: cartas })(foto)).toEqual({
        identificada: false,
        modelo: MODELOS[0],
      })
      expect(fetcher).toHaveBeenCalledTimes(1)
    },
  )
  it('conserva la salida honesta si no hay carta, la carta no existe o no hay orientación', async () => {
    for (const d of [
      { ...dato, carta: null, confianza: 0 },
      { ...dato, carta: 'The Kitten Queen of Stars' },
      { ...dato, orientacion: null },
    ])
      expect(
        (
          await crearIdentificador({
            apiKey: 'prueba',
            mazo: cartas,
            fetcher: vi.fn<typeof fetch>().mockResolvedValue(respuesta(d)),
          })(foto)
        ).identificada,
      ).toBe(false)
  })
  it('respalda ante timeout, JSON inválido y errores de red', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new DOMException('tiempo', 'TimeoutError'))
      .mockResolvedValueOnce(new Response('{}'))
      .mockResolvedValueOnce(respuesta())
    expect(
      (await crearIdentificador({ apiKey: 'prueba', fetcher, mazo: cartas })(foto)).modelo,
    ).toBe(MODELOS[2])
    await expect(
      crearIdentificador({
        apiKey: 'prueba',
        fetcher: vi.fn<typeof fetch>().mockRejectedValue(new TypeError('red')),
        mazo: cartas,
      })(foto),
    ).rejects.toMatchObject({ codigo: 'red' })
  })
  it('no insiste sin configuración o con credenciales inválidas', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 403 }))
    await expect(crearIdentificador({ fetcher, mazo: cartas })(foto)).rejects.toMatchObject({
      codigo: 'sin_configurar',
    })
    expect(fetcher).not.toHaveBeenCalled()
    await expect(
      crearIdentificador({ apiKey: 'prueba', fetcher, mazo: cartas })(foto),
    ).rejects.toMatchObject({ codigo: 'credenciales' })
    expect(fetcher).toHaveBeenCalledTimes(1)
  })
  it('rechaza payloads que no sean JPEG base64 limitado, campos extra y URLs', () => {
    expect(validarFoto(foto)).toBe(true)
    for (const d of [
      null,
      [],
      { ...foto, mimeType: 'image/png' },
      { ...foto, imagen: 'https://ejemplo.invalid/a.jpg' },
      { ...foto, imagen: 'abcd' },
      { ...foto, imagen: foto.imagen + ' ' },
      { ...foto, imagen: 'a'.repeat(2100000) },
      { ...foto, secreto: 'x' },
    ])
      expect(validarFoto(d)).toBe(false)
  })
})
for (const entorno of ['express', 'netlify'] as const)
  describe(`Endpoint ${entorno}`, () => {
    async function preparar(fetcher: typeof fetch, apiKey?: string) {
      if (entorno === 'netlify') {
        const api = crearApiNetlify({ apiKey, fetcher })
        return (body: unknown, path = '/api/identificar') =>
          api(
            new Request(`https://totuapp.netlify.app${path}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(body),
            }),
            'ip',
          )
      }
      const server = crearApp({ apiKey, fetcher }).listen(0, '127.0.0.1')
      servidores.push(server)
      await new Promise<void>((r) => server.once('listening', r))
      const port = (server.address() as { port: number }).port
      return (body: unknown, path = '/api/identificar') =>
        fetch(`http://127.0.0.1:${port}${path}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })
    }
    it('responde con la equivalencia, limita tamaños y no expone datos del proveedor', async () => {
      const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => respuesta())
      const post = await preparar(fetcher, 'secreto-de-prueba')
      const ok = await post(foto)
      expect(ok.status).toBe(200)
      expect(ok.headers.get('Cache-Control')).toBe('no-store')
      expect(await ok.json()).toMatchObject({ identificada: true, cartaId: cartas[0].id })
      expect((await post({ ...foto, imagen: 'x'.repeat(2100000) })).status).toBe(413)
      expect((await post({ ...foto, mimeType: 'text/plain' })).status).toBe(400)
      expect(fetcher).toHaveBeenCalledTimes(1)
    })
    it('cuota agotada ofrece degradación controlada sin filtrar la foto ni errores privados', async () => {
      const post = await preparar(
        vi.fn<typeof fetch>().mockImplementation(
          async () =>
            new Response(JSON.stringify({ error: { message: 'privado-foto-clave' } }), {
              status: 429,
            }),
        ),
        'secreto-de-prueba',
      )
      const r = await post(foto)
      const texto = await r.text()
      expect(r.status).toBe(503)
      expect(JSON.parse(texto).codigo).toBe('cuota')
      expect(texto).not.toContain('privado-foto-clave')
      expect(texto).not.toContain(foto.imagen)
    })
    it('aplica el límite de consultas y funciona sin clave como error recuperable', async () => {
      const post = await preparar(vi.fn<typeof fetch>())
      expect(await (await post(foto)).json()).toMatchObject({ codigo: 'sin_configurar' })
      for (let i = 1; i < 20; i++) await post(foto)
      expect((await post(foto)).status).toBe(429)
    })
  })
