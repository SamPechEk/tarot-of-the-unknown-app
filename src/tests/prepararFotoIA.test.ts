import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { chromium, type Browser, type Page } from '@playwright/test'
import { createServer, type ViteDevServer } from 'vite'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Region } from '../lib/scannerImagen'

// Canvas e ImageBitmap nativos: se comprueba el JPEG codificado, sin simular su tamaño.
let server: ViteDevServer, browser: Browser, page: Page, temporal: string
const proyecto = fileURLToPath(new URL('../../', import.meta.url))
const modulo = `/@fs/${join(proyecto, 'src/lib/identificarClient.ts')}`
beforeAll(async () => {
  temporal = await mkdtemp(join(tmpdir(), 'totu-foto-unit-'))
  await writeFile(
    join(temporal, 'index.html'),
    '<!doctype html><html lang="es"><title>Prueba de prepararFotoIA</title></html>',
  )
  server = await createServer({
    configFile: false,
    root: temporal,
    logLevel: 'silent',
    server: { host: '127.0.0.1', port: 0, fs: { allow: [proyecto] } },
    optimizeDeps: { noDiscovery: true },
  })
  await server.listen()
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox'],
  })
  page = await browser.newPage()
  await page.goto(server.resolvedUrls!.local[0])
  await page.addScriptTag({
    type: 'module',
    content: `import { prepararFotoIA } from ${JSON.stringify(modulo)}; window.prepararFotoUnidad = prepararFotoIA;`,
  })
  await page.waitForFunction(
    () =>
      typeof (window as unknown as { prepararFotoUnidad?: unknown }).prepararFotoUnidad ===
      'function',
  )
}, 20000)
afterAll(async () => {
  await browser?.close()
  await server?.close()
  if (temporal) await rm(temporal, { recursive: true, force: true })
})

async function preparar(region?: Region, ancho = 720, alto = 1260) {
  return page.evaluate(
    async ({ region, ancho, alto }) => {
      const prepararFotoIA = (
        window as unknown as {
          prepararFotoUnidad: (b: Blob, r?: Region) => Promise<{ mimeType: string; imagen: string }>
        }
      ).prepararFotoUnidad
      const c = document.createElement('canvas')
      c.width = ancho
      c.height = alto
      const ctx = c.getContext('2d')!
      ctx.fillStyle = '#ff0000'
      ctx.fillRect(0, 0, ancho / 2, alto)
      ctx.fillStyle = '#0000ff'
      ctx.fillRect(ancho / 2, 0, ancho / 2, alto)
      const foto = await new Promise<Blob>((resolve) =>
        c.toBlob((b) => resolve(b!), 'image/jpeg', 0.92),
      )
      try {
        const resultado = await prepararFotoIA(foto, region)
        const sinRegion = await prepararFotoIA(foto)
        const jpeg = await (
          await fetch(`data:${resultado.mimeType};base64,${resultado.imagen}`)
        ).blob()
        const imagen = await createImageBitmap(jpeg)
        const salida = document.createElement('canvas')
        salida.width = imagen.width
        salida.height = imagen.height
        const s = salida.getContext('2d')!
        s.drawImage(imagen, 0, 0)
        const pixel = [
          ...s.getImageData(Math.floor(imagen.width / 2), Math.floor(imagen.height / 2), 1, 1).data,
        ]
        const medidas = {
          ancho: imagen.width,
          alto: imagen.height,
          mismoJPEG: resultado.imagen === sinRegion.imagen,
          pixel,
          error: '',
        }
        imagen.close()
        return medidas
      } catch (e) {
        return {
          ancho: 0,
          alto: 0,
          mismoJPEG: false,
          pixel: [] as number[],
          error: (e as Error).message,
        }
      }
    },
    { region, ancho, alto },
  )
}
describe('prepararFotoIA: región normalizada de cámara', () => {
  it('0,0,1,1 conserva la foto 720×1260 completa en un JPEG 585×1024, idéntico a galería', async () => {
    const r = await preparar({ x: 0, y: 0, ancho: 1, alto: 1 })
    expect(r).toMatchObject({ ancho: 585, alto: 1024, mismoJPEG: true, error: '' })
  })
  it('convierte un recorte normalizado parcial a píxeles y conserva la zona elegida', async () => {
    const r = await preparar({ x: 0.5, y: 0, ancho: 0.5, alto: 1 })
    expect(r).toMatchObject({ ancho: 293, alto: 1024, mismoJPEG: false, error: '' })
    expect(r.pixel[2]).toBeGreaterThan(220)
    expect(r.pixel[0]).toBeLessThan(30)
  })
  it.each([
    { x: 0, y: 0, ancho: 1 / 720, alto: 1 / 1260 },
    { x: 0, y: 0, ancho: 0.09, alto: 1 },
    { x: -0.1, y: 0, ancho: 1, alto: 1 },
    { x: 1, y: 0, ancho: 1, alto: 1 },
    { x: 0, y: 0, ancho: Number.NaN, alto: 1 },
  ])('usa la foto completa ante un recorte absurdo o inválido: %j', async (region) => {
    expect(await preparar(region)).toMatchObject({
      ancho: 585,
      alto: 1024,
      mismoJPEG: true,
      error: '',
    })
  })
  it('descarta un recorte de 44 px aunque supere el 10 % del original', async () => {
    expect(await preparar({ x: 0, y: 0, ancho: 0.11, alto: 1 }, 400, 400)).toMatchObject({
      ancho: 400,
      alto: 400,
      mismoJPEG: true,
      error: '',
    })
  })
  it.each([
    [32, 32],
    [4000, 50],
  ])('rechaza un original %i×%i si su JPEG final no puede alcanzar 50×50', async (ancho, alto) => {
    expect((await preparar(undefined, ancho, alto)).error).toContain('al menos 50 × 50 px')
  })
})
