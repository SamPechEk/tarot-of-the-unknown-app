import { test, expect } from '@playwright/test'
import { readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { cartaPorId } from '../../data/types'

const foto = process.env.PRUEBA_CAMARA_REAL_FOTO
const esperada = process.env.PRUEBA_CAMARA_REAL_CARTA
test.use({ serviceWorkers: 'block' })
test('cámara → JPEG completo → endpoint con Gemini real', async ({ page }, info) => {
  test.skip(
    !foto || !esperada,
    'Requiere una fotografía externa al repo y su ID esperado; consume el proveedor real.',
  )
  test.setTimeout(90000)
  expect(cartaPorId(esperada!)).toBeTruthy()
  const imagen = await sharp(await readFile(foto!))
    .rotate()
    .jpeg({ quality: 95 })
    .toBuffer()
  await page.addInitScript(
    ({ imagen }) => {
      localStorage.setItem('totu:v1:captura-automatica', 'false')
      const canvas = document.createElement('canvas')
      canvas.width = 1280
      canvas.height = 720
      const ctx = canvas.getContext('2d')!
      ctx.fillStyle = '#ddd8c9'
      ctx.fillRect(0, 0, 1280, 720)
      const estado = { permisos: 0, pintar: async () => {} }
      Object.assign(window, { camaraRealControlada: estado })
      estado.pintar = async () => {
        const img = new Image()
        img.src = `data:image/jpeg;base64,${imagen}`
        await img.decode()
        const v = document.querySelector('video')!,
          f = document.querySelector('.camera-frame')!
        const vb = v.getBoundingClientRect(),
          fb = f.getBoundingClientRect()
        const escala = Math.max(vb.width / 1280, vb.height / 720)
        const x = (fb.x - vb.x + (1280 * escala - vb.width) / 2) / escala
        const y = (fb.y - vb.y + (720 * escala - vb.height) / 2) / escala
        ctx.drawImage(img, x, y, fb.width / escala, fb.height / escala)
        await new Promise<void>((resolve) => v.requestVideoFrameCallback(() => resolve()))
      }
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: async () => {
            estado.permisos++
            const stream = canvas.captureStream(30)
            // Una cámara sigue entregando frames aunque el motivo esté quieto.
            const reloj = setInterval(() => ctx.fillRect(0, 0, 1, 1), 33)
            for (const track of stream.getTracks()) {
              const stop = track.stop.bind(track)
              track.stop = () => {
                clearInterval(reloj)
                stop()
              }
            }
            return stream
          },
        },
      })
    },
    { imagen: imagen.toString('base64') },
  )
  await page.setViewportSize({ width: 360, height: 900 })
  await page.goto('/escanear')
  await page.getByRole('button', { name: 'Otro mazo (IA)', exact: true }).click()
  await page.getByRole('button', { name: 'Activar cámara', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Capturar foto', exact: true })).toBeEnabled()
  await page.evaluate(() =>
    (
      window as unknown as { camaraRealControlada: { pintar: () => Promise<void> } }
    ).camaraRealControlada.pintar(),
  )
  await page.getByRole('button', { name: 'Capturar foto', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Volver a tomar', exact: true })).toBeVisible()
  // No se intercepta /api/identificar: petición y respuesta reales del despliegue.
  const pendiente = page.waitForResponse(
    (r) => new URL(r.url()).pathname === '/api/identificar' && r.request().method() === 'POST',
  )
  await page.getByRole('button', { name: /Usar esta foto|Analizarla de todos modos/ }).click()
  const response = await pendiente
  const cuerpo = response.request().postDataJSON()
  const jpeg = Buffer.from(cuerpo.imagen, 'base64'),
    meta = await sharp(jpeg).metadata()
  expect([meta.width, meta.height]).toEqual([585, 1024])
  expect(response.status()).toBe(200)
  const resultado = await response.json()
  expect(resultado).toMatchObject({ identificada: true, cartaId: esperada })
  await expect(page.locator('.scanner-ai-results')).toContainText(cartaPorId(esperada!).nombre)
  const evidencia = {
    fuente: 'Fotografía real en stream de cámara controlado; proveedor sin simular',
    url: response.url(),
    anchoJPEG: meta.width,
    altoJPEG: meta.height,
    bytesJPEG: jpeg.length,
    http: response.status(),
    esperado: esperada,
    resultado,
  }
  await info.attach('Cámara con proveedor real', {
    body: Buffer.from(JSON.stringify(evidencia, null, 2)),
    contentType: 'application/json',
  })
  if (process.env.PRUEBA_CAMARA_REAL_EVIDENCIA)
    await writeFile(
      process.env.PRUEBA_CAMARA_REAL_EVIDENCIA,
      JSON.stringify(evidencia, null, 2) + '\n',
    )
})
