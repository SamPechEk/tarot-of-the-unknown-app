import { test, expect, type Page, type Locator } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import sharp from 'sharp'
import { readFileSync } from 'node:fs'
const cartas = JSON.parse(readFileSync('src/data/cartas.json', 'utf8')).cartas as {
  id: string
  nombre: string
}[]
const fichero = 'public/cartas/T00_TheFool.jpg'
const privacidad = 'La foto se envía a Gemini solo para identificar la carta y no se guarda.'
const resultado = (id = cartas[0].id) => ({
  identificada: true,
  cartaId: id,
  orientacion: 'invertida',
  confianza: 94,
  modelo: 'simulado-vision',
})
async function subir(scope: Page | Locator) {
  await scope.getByLabel('Subir foto de una carta').setInputFiles(fichero)
}
async function elegir(scope: Page | Locator) {
  await scope.locator('.scanner-ai-results .candidates-grid button').click()
}
async function elegirIA(scope: Page | Locator) {
  await scope.getByRole('button', { name: 'Otro mazo (IA)', exact: true }).click()
  await expect(scope.getByText(privacidad, { exact: true })).toBeVisible()
}
async function sinDesbordar(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  expect(
    await page.evaluate(() =>
      JSON.stringify(localStorage).includes(['GEMINI', 'API', 'KEY'].join('_')),
    ),
  ).toBe(false)
}
for (const width of [360, 430]) {
  test(`otro mazo individual: JPEG ligero, equivalente, orientación e Historial en ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 900 })
    if (width === 430)
      await page.addInitScript(() => localStorage.setItem('totu:v1:tema', '"light"'))
    let solicitudes = 0,
      bytes = 0
    await page.route('**/api/identificar', async (route) => {
      solicitudes++
      const body = route.request().postDataJSON()
      expect(Object.keys(body).sort()).toEqual(['imagen', 'mimeType'])
      expect(body.mimeType).toBe('image/jpeg')
      const b = Buffer.from(body.imagen, 'base64'),
        meta = await sharp(b).metadata()
      bytes = b.byteLength
      expect(Math.max(meta.width!, meta.height!)).toBeLessThanOrEqual(1024)
      expect(meta.format).toBe('jpeg')
      expect(bytes).toBeLessThan(500000)
      await route.fulfill({ json: resultado() })
    })
    await page.goto('/escanear')
    await elegirIA(page)
    expect(solicitudes).toBe(0)
    const original = await sharp(fichero).resize({ width: 2600 }).png().toBuffer()
    await page
      .getByLabel('Subir foto de una carta')
      .setInputFiles({ name: 'grande.png', mimeType: 'image/png', buffer: original })
    await expect(page.locator('.scanner-ai-results')).toBeFocused()
    await expect(page.locator('.scanner-ai-results')).toContainText('Tu carta equivalente')
    await expect(page.locator('.scanner-ai-results img')).toHaveAttribute(
      'src',
      `/cartas/${cartas[0].id}.jpg`,
    )
    await elegir(page)
    await expect(page.locator('.scanner-confirm')).toBeFocused()
    await expect(page.locator('.scanner-equivalent')).toContainText(
      'Equivalente en Tarot of the Unknown',
    )
    await expect(page.getByRole('button', { name: 'Invertida', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await page.getByRole('button', { name: 'Al derecho', exact: true }).click()
    await page.getByRole('button', { name: 'Confirmar e interpretar', exact: true }).click()
    await expect(page.locator('.interpretation')).toBeVisible()
    const guardadas = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('totu:v1:historial') || '[]'),
    )
    expect(guardadas).toHaveLength(1)
    expect(guardadas[0]).toMatchObject({
      tipo: 'escaneo',
      cartas: [{ cartaId: cartas[0].id, orientacion: 'derecho', procedencia: 'otro_mazo_ia' }],
    })
    expect(JSON.stringify(guardadas)).not.toContain('imagen')
    expect(solicitudes).toBe(1)
    expect(bytes).toBeGreaterThan(100)
    await page.locator('.bottom-nav').getByRole('link', { name: 'Historial' }).click()
    await page.reload()
    await expect(page.locator('.history-copy')).toContainText('Otro mazo · IA')
    await page.locator('.history-open').click()
    await expect(
      page.getByRole('dialog').getByText('Otro mazo · IA', { exact: true }),
    ).toBeVisible()
    await sinDesbordar(page)
    expect(
      (
        await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      ).violations.map((v) => v.id),
    ).toEqual([])
    await page.screenshot({
      path: `test-results/otro-mazo-historial-${width}.png`,
      fullPage: true,
      animations: 'disabled',
    })
    await info.attach('Otro mazo en Historial', {
      path: `test-results/otro-mazo-historial-${width}.png`,
      contentType: 'image/png',
    })
  })
  test(`otro mazo físico: usados, reasignación, mezcla manual e invertidas en ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    let id = cartas[0].id
    await page.route('**/api/identificar', (r) => r.fulfill({ json: resultado(id) }))
    await page.goto('/tiradas')
    await page.getByRole('button', { name: 'Usar mi mazo físico', exact: true }).click()
    await page.getByRole('switch', { name: /Incluir cartas invertidas/ }).setChecked(width === 430)
    await page.getByRole('button', { name: 'Preparar mi tirada', exact: true }).click()
    await page.getByRole('button', { name: /Identificar carta en posición 1:/ }).click()
    let dialog = page.getByRole('dialog')
    await elegirIA(dialog)
    await subir(dialog)
    await elegir(dialog)
    if (width === 360)
      await expect(dialog.locator('.orientation-fixed')).toContainText('Al derecho')
    else
      await expect(dialog.getByRole('button', { name: 'Invertida', exact: true })).toHaveAttribute(
        'aria-pressed',
        'true',
      )
    await dialog.getByRole('button', { name: 'Asignar a esta posición', exact: true }).click()
    await page.getByRole('button', { name: /Identificar carta en posición 2:/ }).click()
    dialog = page.getByRole('dialog')
    await elegirIA(dialog)
    await subir(dialog)
    const usada = dialog.locator('.scanner-ai-results .candidates-grid button')
    await expect(usada).toBeDisabled()
    await expect(usada).toContainText('Ya en la tirada')
    await usada.scrollIntoViewIfNeeded()
    const caja = (await usada.boundingBox())!
    await page.mouse.click(caja.x + caja.width / 2, caja.y + caja.height / 2)
    await expect(page.locator('.toast')).toHaveCount(1)
    await expect(page.locator('.toast')).toContainText('Esa carta ya está en la posición 1')
    await expect(dialog.locator('.scanner-confirm')).toHaveCount(0)
    await dialog.getByRole('button', { name: 'Prefiero elegir mi carta', exact: true }).click()
    await dialog.getByRole('searchbox').fill(cartas[1].nombre)
    await dialog.getByRole('button', { name: new RegExp(`${cartas[1].nombre}`) }).click()
    await dialog.getByRole('button', { name: 'Asignar a esta posición', exact: true }).click()
    await page.getByRole('button', { name: 'Volver a escanear posición 1', exact: true }).click()
    dialog = page.getByRole('dialog')
    await elegirIA(dialog)
    await subir(dialog)
    await expect(dialog.locator('.scanner-ai-results .candidates-grid button')).toBeEnabled()
    await elegir(dialog)
    await dialog.getByRole('button', { name: 'Asignar a esta posición', exact: true }).click()
    id = cartas[17].id
    await page.getByRole('button', { name: /Identificar carta en posición 3:/ }).click()
    dialog = page.getByRole('dialog')
    await elegirIA(dialog)
    await subir(dialog)
    await elegir(dialog)
    await dialog.getByRole('button', { name: 'Asignar a esta posición', exact: true }).click()
    await page.getByRole('button', { name: 'Ver interpretación', exact: true }).click()
    const guardada = await page.evaluate(
      () => JSON.parse(localStorage.getItem('totu:v1:historial') || '[]')[0],
    )
    expect(guardada.origen).toBe('fisico')
    expect(guardada.cartas.map((c: { procedencia?: string }) => c.procedencia)).toEqual([
      'otro_mazo_ia',
      undefined,
      'otro_mazo_ia',
    ])
    expect(guardada.cartas[0].orientacion).toBe(width === 430 ? 'invertida' : 'derecho')
    await page.locator('.bottom-nav').getByRole('link', { name: 'Historial' }).click()
    await page.reload()
    await expect(page.locator('.history-copy')).toContainText('Mazo físico')
    await expect(page.locator('.history-copy')).toContainText('Otro mazo · IA')
    await page.locator('.history-open').click()
    await expect(page.getByRole('dialog').locator('.spread-card')).toHaveCount(3)
    await sinDesbordar(page)
  })
}
test('otro mazo: sin carta, borrosa, cuota, red y offline siempre ofrecen salida', async ({
  page,
  context,
}) => {
  let caso = 'sin-carta',
    llamadas = 0
  await page.route('**/api/identificar', async (route) => {
    llamadas++
    if (caso === 'red') {
      await route.abort('failed')
      return
    }
    if (caso === 'cuota') {
      await route.fulfill({ status: 503, json: { codigo: 'cuota' } })
      return
    }
    if (caso === 'respuesta-invalida') {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: 'foto detalle-privado-que-no-debe-mostrarse',
      })
      return
    }
    await route.fulfill({ json: { identificada: false, modelo: 'simulado' } })
  })
  await page.goto('/escanear')
  await elegirIA(page)
  for (const c of ['sin-carta', 'borrosa', 'cuota', 'red', 'respuesta-invalida', 'offline']) {
    caso = c
    if (c === 'offline') await context.setOffline(true)
    await subir(page)
    if (c === 'sin-carta' || c === 'borrosa') {
      await expect(page.locator('.scanner-ai-results')).toContainText(
        'No logré identificarla con seguridad, prueba con más luz o elige la carta manualmente',
      )
      await page.getByRole('button', { name: 'Volver a escanear', exact: true }).click()
    } else {
      await expect(page.locator('.inline-error')).toContainText(
        'La lectura por IA no está disponible en este momento',
      )
      await expect(page.locator('.inline-error')).not.toContainText('detalle-privado')
      await expect(page.getByRole('button', { name: 'Usar foto local', exact: true })).toBeVisible()
      await expect(
        page.getByRole('button', { name: 'Elegir manualmente', exact: true }),
      ).toBeVisible()
    }
    await expect(page.locator('.analysis-status')).toHaveCount(0)
  }
  expect(llamadas).toBe(5)
  await page.getByRole('button', { name: 'Elegir manualmente', exact: true }).click()
  await expect(page.getByRole('searchbox')).toBeVisible()
  await sinDesbordar(page)
})
test('otro mazo: cancelar y cambiar de modo descartan respuestas tardías; máximo 20 MB', async ({
  page,
}) => {
  let liberar: undefined | (() => Promise<void>)
  await page.route('**/api/identificar', async (r) => {
    await new Promise<void>((resolve) => {
      liberar = async () => {
        await r.fulfill({ json: resultado() }).catch(() => {})
        resolve()
      }
    })
  })
  await page.goto('/escanear')
  await elegirIA(page)
  await subir(page)
  await expect(page.getByRole('button', { name: 'Cancelar análisis', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Cancelar análisis', exact: true }).click()
  await page.getByRole('button', { name: 'Selección manual', exact: true }).click()
  await liberar?.()
  await expect(page.getByRole('searchbox')).toBeVisible()
  await expect(page.locator('.scanner-ai-results')).toHaveCount(0)
  await elegirIA(page)
  await page.getByLabel('Subir foto de una carta').setInputFiles({
    name: 'demasiado-grande.jpg',
    mimeType: 'image/jpeg',
    buffer: Buffer.alloc(20 * 1024 * 1024 + 1),
  })
  await expect(page.locator('.inline-error')).toContainText('hasta 20 MB')
  await expect(page.locator('.analysis-status')).toHaveCount(0)
})

test('otro mazo con cámara: permiso explícito, vista previa y envío solo al usar la foto', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('totu:v1:captura-automatica', 'false')
    const estado = { permisos: 0, paradas: 0 }
    Object.assign(window, { otraCamara: estado })
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: async () => {
          estado.permisos++
          const canvas = document.createElement('canvas')
          canvas.width = 720
          canvas.height = 1260
          const img = new Image()
          img.src = '/cartas/T00_TheFool.jpg'
          await img.decode()
          canvas.getContext('2d')!.drawImage(img, 0, 0, 720, 1260)
          const stream = canvas.captureStream(20)
          for (const t of stream.getTracks()) {
            const stop = t.stop.bind(t)
            t.stop = () => {
              estado.paradas++
              stop()
            }
          }
          return stream
        },
      },
    })
  })
  let peticiones = 0
  await page.route('**/api/identificar', async (r) => {
    peticiones++
    const jpeg = Buffer.from(r.request().postDataJSON().imagen, 'base64')
    const meta = await sharp(jpeg).metadata()
    expect([meta.width, meta.height]).toEqual([585, 1024])
    expect(jpeg.length).toBeGreaterThan(5000)
    await r.fulfill({ json: resultado() })
  })
  await page.setViewportSize({ width: 360, height: 900 })
  await page.goto('/escanear')
  await elegirIA(page)
  expect(
    await page.evaluate(
      () => (window as unknown as { otraCamara: { permisos: number } }).otraCamara.permisos,
    ),
  ).toBe(0)
  await page.getByRole('button', { name: 'Activar cámara', exact: true }).click()
  await expect(page.getByRole('img', { name: 'Guía de encuadre de la carta' })).toBeVisible()
  await expect(page.locator('.camera-block .privacy-note')).toContainText(
    'Solo al usar la foto se envía a Gemini',
  )
  await page.getByRole('button', { name: 'Capturar foto', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Volver a tomar', exact: true })).toBeVisible()
  expect(peticiones).toBe(0)
  await page.getByRole('button', { name: /Usar esta foto|Analizarla de todos modos/ }).click()
  await elegir(page)
  await page.getByRole('button', { name: 'Confirmar e interpretar', exact: true }).click()
  await expect(page.locator('.interpretation')).toBeVisible()
  expect(peticiones).toBe(1)
  expect(
    await page.evaluate(
      () => (window as unknown as { otraCamara: { paradas: number } }).otraCamara.paradas,
    ),
  ).toBeGreaterThan(0)
})
