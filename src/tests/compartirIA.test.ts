import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cartas, type Lectura } from '../data/types'
import { interpretarParaCompartir } from '../lib/compartirIA'

const lectura: Lectura = {
  id: 'corta',
  fechaISO: '2026-07-20T12:00:00Z',
  tipo: 'dia',
  pregunta: 'Mi pregunta',
  cartas: [{ cartaId: cartas[0].id, orientacion: 'derecho', posicion: 'Mensaje principal' }],
  ia: {},
}
const respuesta = () =>
  new Response(
    JSON.stringify({ texto: 'Puedes acercarte a esta pregunta con curiosidad.', modelo: 'prueba' }),
  )
beforeEach(() => {
  const datos = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => datos.get(k) || null,
    setItem: (k: string, v: string) => datos.set(k, v),
  })
  vi.stubGlobal('window', new EventTarget())
  vi.stubGlobal('navigator', { onLine: true })
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})
describe('corta en el dispositivo', () => {
  it('cachea 24 horas, agrupa aperturas simultáneas y solicita de nuevo al cambiar la lectura', async () => {
    const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => respuesta())
    vi.stubGlobal('fetch', fetcher)
    const reloj = vi.spyOn(Date, 'now').mockReturnValue(1000)
    await Promise.all([interpretarParaCompartir(lectura), interpretarParaCompartir(lectura)])
    expect(fetcher).toHaveBeenCalledTimes(1)
    expect((await interpretarParaCompartir(lectura)).cached).toBe(true)
    reloj.mockReturnValue(86401001)
    await interpretarParaCompartir(lectura)
    expect(fetcher).toHaveBeenCalledTimes(2)
    await interpretarParaCompartir({ ...lectura, pregunta: 'Otra pregunta' })
    expect(fetcher).toHaveBeenCalledTimes(3)
    const conIA = {
      ...lectura,
      ia: { clasica: { texto: 'Interpretación completa anterior.', modelo: 'prueba' } },
    }
    await interpretarParaCompartir(conIA, 'clasica')
    expect(JSON.parse(String(fetcher.mock.calls[3][1]!.body))).toMatchObject({
      formato: 'compartir',
      textoOrigen: 'Interpretación completa anterior.',
    })
    const almacenado = JSON.stringify(localStorage.getItem('totu:v1:ia'))
    expect(almacenado).toContain('Puedes acercarte')
    expect(localStorage.getItem('totu:v1:historial')).toBeNull()
  })
  it('sin conexión no usa la corta cacheada ni intenta enviar datos', async () => {
    const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => respuesta())
    vi.stubGlobal('fetch', fetcher)
    await interpretarParaCompartir(lectura)
    vi.stubGlobal('navigator', { onLine: false })
    await expect(interpretarParaCompartir(lectura)).rejects.toThrow('no está disponible')
    expect(fetcher).toHaveBeenCalledTimes(1)
  })
  it('el timeout y la cuota se propagan para que la vista previa omita el texto, sin cachear errores', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout')
    const fetcher = vi
      .fn<typeof fetch>()
      .mockRejectedValueOnce(new DOMException('tiempo', 'TimeoutError'))
      .mockResolvedValueOnce(new Response(JSON.stringify({ codigo: 'cuota' }), { status: 503 }))
    vi.stubGlobal('fetch', fetcher)
    await expect(interpretarParaCompartir(lectura)).rejects.toThrow('no está disponible')
    await expect(interpretarParaCompartir(lectura)).rejects.toThrow('cuota')
    expect(timeout).toHaveBeenCalledWith(20000)
    expect(localStorage.getItem('totu:v1:ia')).toBeNull()
  })
})
