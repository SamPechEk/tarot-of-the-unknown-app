import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Server } from 'node:http'
import { cartas, type PeticionIA } from '../src/data/types.ts'
import { crearGemini, MODELOS } from './gemini.ts'
import { crearApp, validarPeticion } from './app.ts'
const p: PeticionIA = {
  tipoTirada: 'dia',
  modo: 'clasica',
  pregunta: 'Mi pregunta',
  cartas: [{ nombre: 'El Loco', orientacion: 'derecho', posicion: 'Mensaje principal' }],
}
const exito = () =>
  new Response(
    JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Lectura de prueba.' }] } }] }),
    { status: 200 },
  )
const servidores: Server[] = []
afterEach(async () => {
  await Promise.all(servidores.splice(0).map((s) => new Promise<void>((r) => s.close(() => r()))))
})
describe('Gemini: respaldo y caché', () => {
  it('pasa por los tres modelos ante 429 y 503 y reutiliza caché', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response('', { status: 429 }))
      .mockResolvedValueOnce(new Response('', { status: 503 }))
      .mockResolvedValueOnce(exito())
    const g = crearGemini({ apiKey: 'clave-de-prueba', fetcher, mazo: cartas })
    expect((await g.generar(p)).modelo).toBe(MODELOS[2])
    expect(
      fetcher.mock.calls.map(([url]) => String(url).split('/models/')[1].split(':')[0]),
    ).toEqual(MODELOS)
    expect((await g.generar({ ...p, pregunta: ' MI   PREGUNTA ' })).cached).toBe(true)
    expect(fetcher).toHaveBeenCalledTimes(3)
    const enviada = JSON.parse(String(fetcher.mock.calls[0][1]?.body))
    expect(enviada.contents[0].parts[0].text).toContain(cartas[0].al_derecho)
  })
  it('degrada de forma controlada cuando todos fallan, no hay red o falta clave', async () => {
    for (const fetcher of [
      vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 500 })),
      vi.fn<typeof fetch>().mockRejectedValue(new TypeError('sin red')),
    ]) {
      await expect(
        crearGemini({ apiKey: 'prueba', fetcher, mazo: cartas }).generar(p),
      ).rejects.toThrow('offline')
      expect(fetcher).toHaveBeenCalledTimes(3)
    }
    const sinClave = vi.fn<typeof fetch>()
    await expect(crearGemini({ fetcher: sinClave, mazo: cartas }).generar(p)).rejects.toThrow(
      'offline',
    )
    expect(sinClave).not.toHaveBeenCalled()
  })
  it('respalda tras timeout y respuesta vacía, pero no insiste con credenciales inválidas', async () => {
    const fetcher = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new DOMException('tiempo', 'TimeoutError'))
      .mockResolvedValueOnce(new Response('{}'))
      .mockResolvedValueOnce(exito())
    expect((await crearGemini({ apiKey: 'prueba', fetcher, mazo: cartas }).generar(p)).modelo).toBe(
      MODELOS[2],
    )
    const invalida = vi.fn<typeof fetch>().mockResolvedValue(new Response('', { status: 403 }))
    await expect(
      crearGemini({ apiKey: 'prueba', fetcher: invalida, mazo: cartas }).generar(p),
    ).rejects.toThrow('offline')
    expect(invalida).toHaveBeenCalledTimes(1)
  })
  it('vence a las 24 horas, agrupa llamadas simultáneas y expulsa la entrada menos reciente al superar 200', async () => {
    let ahora = 0
    const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => exito())
    const g = crearGemini({ apiKey: 'prueba', fetcher, ahora: () => ahora, mazo: cartas })
    await Promise.all([g.generar(p), g.generar(p)])
    expect(fetcher).toHaveBeenCalledTimes(1)
    ahora = 86400001
    await g.generar(p)
    expect(fetcher).toHaveBeenCalledTimes(2)
    for (let i = 0; i < 200; i++) await g.generar({ ...p, pregunta: `Otra ${i}` })
    await g.generar(p)
    expect(fetcher).toHaveBeenCalledTimes(203)
  })
})
describe('HTTP y validación', () => {
  it('rechaza cartas inventadas, posiciones arbitrarias, secretos y preguntas largas', () => {
    expect(validarPeticion(p)).toBe(true)
    for (const raw of [
      null,
      [],
      { ...p, pregunta: 'x'.repeat(301) },
      { ...p, apiKey: 'secreto' },
      { ...p, cartas: [{ ...p.cartas[0], significado: 'inventado' }] },
      { ...p, cartas: [{ ...p.cartas[0], nombre: 'Inventada' }] },
      { ...p, cartas: [{ ...p.cartas[0], posicion: 'Otra' }] },
      { ...p, tipoTirada: '__proto__' },
    ])
      expect(validarPeticion(raw)).toBe(false)
  })
  it('health nunca expone la clave; los errores HTTP son JSON en español', async () => {
    const app = crearApp()
    const server = app.listen(0, '127.0.0.1')
    servidores.push(server)
    await new Promise<void>((r) => server.once('listening', r))
    const port = (server.address() as { port: number }).port,
      base = `http://127.0.0.1:${port}`
    expect(await (await fetch(`${base}/api/health`)).json()).toEqual({
      status: 'ok',
      aiConfigured: false,
    })
    const noIA = await fetch(`${base}/api/interpretar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(p),
    })
    expect(noIA.status).toBe(503)
    expect(((await noIA.json()) as { error: string }).error).toContain('sin conexión')
    const mal = await fetch(`${base}/api/interpretar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{',
    })
    expect(mal.status).toBe(400)
    expect(((await mal.json()) as { error: string }).error).toContain('JSON')
  })
})
