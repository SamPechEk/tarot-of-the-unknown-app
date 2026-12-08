import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
const cartas = JSON.parse(readFileSync('src/data/cartas.json', 'utf8')).cartas as {
  id: string
  nombre: string
  al_derecho: string
  invertida: string
}[]
const rutas = ['/', '/tiradas', '/escanear', '/guia', '/historial', '/aprende', '/creditos']

for (const [width, height] of [
  [360, 800],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1280, 900],
]) {
  test(`siete pantallas, dos temas y ergonomía en ${width}×${height}`, async ({ page }, info) => {
    test.setTimeout(150000)
    await page.setViewportSize({ width, height })
    for (const tema of ['dark', 'light']) {
      await page.goto('/')
      await page.evaluate((t) => {
        localStorage.setItem('totu:v1:tema', JSON.stringify(t))
      }, tema)
      for (const ruta of rutas) {
        await page.goto(ruta)
        await expect(page.locator('main h1')).toBeVisible()
        await page.evaluate(() => document.fonts.ready)
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        )
        const pequenos = await page
          .locator('button,a,input:not([type=file]),textarea,select,summary')
          .evaluateAll((els) =>
            els
              .filter((el) => {
                const r = el.getBoundingClientRect(),
                  style = getComputedStyle(el)
                return (
                  r.width > 1 &&
                  r.height > 1 &&
                  style.visibility !== 'hidden' &&
                  !el.classList.contains('skip-link') &&
                  (r.width < 43.9 || r.height < 43.9)
                )
              })
              .map((el) => ({
                tag: el.tagName,
                texto: el.textContent?.slice(0, 60),
                w: el.getBoundingClientRect().width,
                h: el.getBoundingClientRect().height,
              })),
          )
        expect(pequenos).toEqual([])
        await expect(page.locator('.bottom-nav a')).toHaveCount(5)
        if (ruta !== '/aprende' && ruta !== '/creditos')
          await expect(page.locator('.bottom-nav a[aria-current="page"]')).toHaveCount(1)
        if ([360, 430].includes(width)) {
          const axe = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
            .analyze()
          expect(
            axe.violations.map((v) => ({ id: v.id, nodos: v.nodes.map((n) => n.target) })),
          ).toEqual([])
        }
      }
    }
    await page.goto('/')
    await page.evaluate(() => {
      localStorage.setItem('totu:v1:tema', '"dark"')
    })
    await page.reload()
    await page.getByRole('button', { name: 'Descubrir mi carta' }).click()
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({
      path: `test-results/inicio-${width}.png`,
      fullPage: true,
      animations: 'disabled',
    })
    await info.attach(`Inicio ${width}`, {
      path: `test-results/inicio-${width}.png`,
      contentType: 'image/png',
    })
  })
}
test('78 imágenes HTTP 200 y manifest instalable', async ({ request }) => {
  expect(await (await request.get('/cartas.json')).text()).toBe(
    readFileSync('src/data/cartas.json', 'utf8'),
  )
  for (const carta of cartas) {
    const r = await request.get(`/cartas/${carta.id}.jpg`)
    expect(r.status()).toBe(200)
    expect(r.headers()['content-type']).toContain('image/jpeg')
  }
  const manifest = await (await request.get('/manifest.webmanifest')).json()
  expect(manifest.lang).toBe('es')
  expect(manifest.display).toBe('standalone')
  expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toEqual(
    expect.arrayContaining(['192x192', '512x512']),
  )
})
test('guía: acentos, filtros, vacío y ficha fiel con foco restaurado', async ({ page }) => {
  await page.goto('/guia')
  const buscar = page.getByRole('searchbox')
  await buscar.fill('sacerdotisa')
  await expect(page.locator('.gallery-card')).toHaveCount(1)
  await buscar.fill('SIN RESULTADOS XX')
  await expect(page.getByRole('button', { name: 'Limpiar búsqueda' })).toBeVisible()
  await page.getByRole('button', { name: 'Limpiar búsqueda' }).click()
  for (const [nombre, n] of [
    ['Arcanos Mayores', 22],
    ['Bastos', 14],
    ['Copas', 14],
    ['Hachas', 14],
    ['Oros', 14],
    ['Todas', 78],
  ] as const) {
    await page.getByRole('button', { name: new RegExp(`^${nombre} `) }).click()
    await expect(page.locator('.gallery-card')).toHaveCount(n)
  }
  const ficha = page.getByRole('button', { name: new RegExp('El Mago') })
  await ficha.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.getByText(cartas[1].al_derecho, { exact: true })).toBeVisible()
  await expect(dialog.getByText(cartas[1].invertida, { exact: true })).toBeVisible()
  await dialog.getByRole('button', { name: 'Girar 180°' }).click()
  await expect(dialog.locator('.card-front img')).toHaveAttribute('alt', /invertida/)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(ficha).toBeFocused()
})
test('carta diaria se conserva tras revelar y cambia a medianoche local', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 4, 23, 59, 50) })
  await page.clock.pauseAt(new Date(2026, 11, 4, 23, 59, 58))
  await page.goto('/')
  await page.getByRole('button', { name: 'Descubrir mi carta' }).click()
  const nombre = await page.locator('.daily-name h2').textContent()
  await page.reload()
  await expect(page.locator('.daily-name h2')).toHaveText(nombre!)
  await page.clock.fastForward(4000)
  await expect(page.getByRole('button', { name: 'Descubrir mi carta' })).toBeVisible()
  await page.getByRole('button', { name: 'Descubrir mi carta' }).click()
  await expect(page.locator('.daily-name h2')).not.toHaveText(nombre!)
})
test('tiradas 1/3/10 sin repeticiones, guardado único y reapertura/eliminación', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/tiradas')
  for (const [nombre, n] of [
    ['Carta del día', 1],
    ['Pasado · Presente · Futuro', 3],
    ['Cruz Celta', 10],
  ] as const) {
    await page.locator('.spread-types button').filter({ hasText: nombre }).click()
    await page.getByRole('button', { name: /Barajar y comenzar|Volver a barajar/ }).click()
    await expect(page.locator('.spread-card')).toHaveCount(n)
    if (n === 1) await expect(page.locator('.reveal-all')).toContainText('0 de 1 carta descubierta')
    await expect(page.locator('.interpretation')).toHaveCount(0)
    await page.getByRole('button', { name: 'Revelar todas' }).click()
    await expect(page.locator('.interpretation')).toBeVisible()
    const guardadas = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('totu:v1:historial') || '[]'),
    )
    const ultima = guardadas[0]
    expect(ultima.cartas).toHaveLength(n)
    expect(new Set(ultima.cartas.map((c: { cartaId: string }) => c.cartaId)).size).toBe(n)
    expect(ultima.cartas.every((c: { orientacion: string }) => c.orientacion === 'derecho')).toBe(
      true,
    )
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await page.locator('.bottom-nav').getByRole('link', { name: 'Historial' }).click()
  await page.reload()
  await expect(page.locator('.history-card')).toHaveCount(3)
  await page.locator('.history-open').first().click()
  await expect(page.getByRole('dialog').locator('.spread-card')).toHaveCount(10)
  await page.getByRole('dialog').getByRole('button', { name: 'Cerrar', exact: true }).click()
  await page
    .locator('.history-card')
    .first()
    .getByRole('button', { name: /^Eliminar lectura/ })
    .click()
  await page.getByRole('dialog').getByRole('button', { name: 'Eliminar', exact: true }).click()
  await expect(page.locator('.history-card')).toHaveCount(2)
  await page.getByRole('button', { name: 'Vaciar historial' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Eliminar', exact: true }).click()
  await expect(page.getByText('Todo camino deja una huella')).toBeVisible()
})
test('worker real: foto, tres candidatas, confirmación obligatoria y selección manual', async ({
  page,
}) => {
  await page.goto('/escanear')
  await page.getByLabel('Subir foto de una carta').setInputFiles('public/cartas/T00_TheFool.jpg')
  await expect(page.locator('.candidates-grid button')).toHaveCount(3)
  await expect(page.locator('.candidates-grid button').first()).toContainText('El Loco')
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('totu:v1:historial') || '[]').length),
  ).toBe(0)
  await page.locator('.candidates-grid button').first().click()
  await expect(page.getByRole('button', { name: 'Confirmar e interpretar' })).toBeVisible()
  await expect(page.locator('.interpretation')).toHaveCount(0)
  await page.getByRole('button', { name: 'Invertida', exact: true }).click()
  await page.getByRole('button', { name: 'Confirmar e interpretar' }).click()
  await expect(
    page.locator('.reading-meaning').getByText(cartas[0].invertida, { exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Selección manual', exact: true }).click()
  await page.getByRole('searchbox').fill('El Mago')
  await page.getByRole('button', { name: new RegExp('El Mago') }).click()
  await page.getByRole('button', { name: 'Confirmar e interpretar' }).click()
  await expect(
    page.locator('.reading-meaning').getByText(cartas[1].al_derecho, { exact: true }),
  ).toBeVisible()
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('totu:v1:historial') || '[]').length),
  ).toBe(2)
  const individuales = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('totu:v1:historial') || '[]'),
  )
  expect(
    individuales.every(
      (l: { tipo: string; cartas: unknown[] }) => l.tipo === 'escaneo' && l.cartas.length === 1,
    ),
  ).toBe(true)
})
test('permiso denegado y error de IA conservan la alternativa offline', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: () => Promise.reject(new DOMException('denegado', 'NotAllowedError')),
      },
    })
  })
  await page.goto('/escanear')
  await page.getByRole('button', { name: 'Activar cámara' }).click()
  await expect(page.getByText('No pudimos acceder a la cámara.', { exact: false })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Subir foto', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Selección manual', exact: true }).click()
  await page.getByRole('button', { name: new RegExp('El Loco') }).click()
  await page.getByRole('button', { name: 'Confirmar e interpretar' }).click()
  await page.getByRole('button', { name: 'Interpretar con IA', exact: true }).click()
  await expect(
    page.getByText('La lectura por IA no está disponible en este momento.', { exact: false }),
  ).toBeVisible()
  await expect(
    page.locator('.reading-meaning').getByText(cartas[0].al_derecho, { exact: true }),
  ).toBeVisible()
  expect(
    await page.evaluate(() =>
      JSON.stringify(localStorage).includes(['GEMINI', 'API', 'KEY'].join('_')),
    ),
  ).toBe(false)
})
test('PWA descarga el mazo fuera del precache y navega, baraja y escanea sin conexión', async ({
  page,
  context,
}) => {
  await page.goto('/')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.reload()
  await expect
    .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
    .toBe(true)
  expect(await page.evaluate(async () => (await caches.keys()).length)).toBeGreaterThan(0)
  await expect
    .poll(
      () => page.evaluate(async () => (await (await caches.open('totu-cartas-v1')).keys()).length),
      { timeout: 45000 },
    )
    .toBe(78)
  await context.setOffline(true)
  for (const ruta of rutas) {
    await page.goto(ruta)
    await expect(page.locator('main h1')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  await page.goto('/guia')
  for (const c of cartas)
    expect(await page.evaluate(async (id) => (await fetch(`/cartas/${id}.jpg`)).status, c.id)).toBe(
      200,
    )
  await page.goto('/tiradas')
  await page.getByRole('button', { name: 'Barajar y comenzar' }).click()
  await page.getByRole('button', { name: 'Revelar todas' }).click()
  await expect(page.locator('.interpretation')).toBeVisible()
  await page.goto('/escanear')
  await page
    .getByLabel('Subir foto de una carta')
    .setInputFiles('public/cartas/T01_TheMagician.jpg')
  await expect(page.locator('.candidates-grid button').first()).toContainText('El Mago')
  await page.goto('/historial')
  await expect(page.locator('.history-card')).toHaveCount(1)
})

test('IA opcional: petición mínima, caché persistente y respuesta reutilizable offline', async ({
  page,
  context,
}) => {
  let llamadas = 0
  await page.route('**/api/interpretar', async (route) => {
    llamadas++
    const body = route.request().postDataJSON()
    expect(Object.keys(body).sort()).toEqual(['cartas', 'modo', 'pregunta', 'tipoTirada'])
    expect(Object.keys(body.cartas[0]).sort()).toEqual(['nombre', 'orientacion', 'posicion'])
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        texto: 'Respuesta simulada para verificar la caché.',
        modelo: 'gemini-simulado',
        cached: false,
      }),
    })
  })
  await page.goto('/escanear')
  await page.getByRole('button', { name: 'Selección manual', exact: true }).click()
  await page.getByRole('button', { name: new RegExp('El Loco') }).click()
  await page.getByRole('button', { name: 'Confirmar e interpretar' }).click()
  await page.getByRole('button', { name: 'Interpretar con IA', exact: true }).click()
  await expect(page.getByText('Generada por IA', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Interpretar con IA', exact: true }).click()
  await expect(page.getByText('Desde caché · gemini-simulado')).toBeVisible()
  expect(llamadas).toBe(1)
  await page.goto('/historial')
  await page.reload()
  await page.locator('.history-open').first().click()
  await expect(
    page.getByText('Respuesta simulada para verificar la caché.', { exact: true }),
  ).toBeVisible()
  await context.setOffline(true)
  await page.getByRole('button', { name: 'Interpretar con IA', exact: true }).click()
  await expect(page.getByText('Desde caché · gemini-simulado')).toBeVisible()
  expect(llamadas).toBe(1)
})

test('el interruptor de invertidas persiste y gobierna las orientaciones visibles', async ({
  page,
}) => {
  await page.goto('/tiradas')
  await page.getByRole('switch', { name: /Incluir cartas invertidas/ }).check()
  await page.reload()
  await expect(page.getByRole('switch', { name: /Incluir cartas invertidas/ })).toBeChecked()
  await page.evaluate(() => {
    Math.random = () => 0.1
  })
  await page.getByRole('button', { name: 'Barajar y comenzar' }).click()
  await page.getByRole('button', { name: 'Revelar todas' }).click()
  await expect(page.locator('.spread-card .orientation .badge')).toHaveCount(3)
  await expect(page.locator('.spread-card .card-front img[alt$="(invertida)"]')).toHaveCount(3)
  const orientaciones = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('totu:v1:historial') || '[]')[0].cartas.map(
      (c: { orientacion: string }) => c.orientacion,
    ),
  )
  expect(orientaciones).toEqual(['invertida', 'invertida', 'invertida'])
})

test('el error de cuota se explica sin ocultar la interpretación offline', async ({ page }) => {
  await page.route('**/api/interpretar', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ codigo: 'cuota', statusProveedor: 429 }),
    }),
  )
  await page.goto('/escanear')
  await page.getByRole('button', { name: 'Selección manual', exact: true }).click()
  await page.getByRole('button', { name: new RegExp('El Loco') }).click()
  await page.getByRole('button', { name: 'Confirmar e interpretar' }).click()
  await page.getByRole('button', { name: 'Interpretar con IA', exact: true }).click()
  await expect(
    page.getByText('Gemini no tiene cuota disponible en este momento.', { exact: false }),
  ).toBeVisible()
  await expect(
    page.locator('.reading-meaning').getByText(cartas[0].al_derecho, { exact: true }),
  ).toBeVisible()
})
