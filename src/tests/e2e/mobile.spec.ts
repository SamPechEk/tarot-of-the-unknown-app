import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
const cartas = JSON.parse(readFileSync('src/data/cartas.json', 'utf8')).cartas as { id: string }[]
async function mazoListo(page: import('@playwright/test').Page) {
  await page.evaluate(() => navigator.serviceWorker.ready)
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await expect
    .poll(
      () => page.evaluate(async () => (await (await caches.open('totu-cartas-v1')).keys()).length),
      { timeout: 45000 },
    )
    .toBe(78)
}

test('móvil: rutas, tacto, inputs, resize, áreas seguras y reducción de movimiento', async ({
  page,
}, info) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  for (const route of [
    '/',
    '/guia',
    '/tiradas',
    '/escanear',
    '/historial',
    '/aprende',
    '/creditos',
    '/manual',
  ]) {
    if (route !== '/') await page.locator(`a[href="${route}"]`).first().tap()
    await expect(page.locator('main h1')).toBeVisible()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      route,
    ).toBe(true)
    expect(
      await page
        .locator('input:not([type=checkbox]):not([type=file]),select,textarea')
        .evaluateAll((es) => es.every((e) => parseFloat(getComputedStyle(e).fontSize) >= 16)),
      route,
    ).toBe(true)
    const small = await page
      .locator('button:not([disabled]), .bottom-nav a, footer a')
      .evaluateAll((es) =>
        es
          .filter((e) => {
            const r = e.getBoundingClientRect()
            return r.width && r.height && (r.width < 43.9 || r.height < 43.9)
          })
          .map((e) => e.textContent?.trim()),
      )
    expect(small, route).toEqual([])
  }
  await page.locator('a[href="/guia"]').first().tap()
  await page.locator('.gallery-card').first().tap()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByRole('button', { name: 'Cerrar', exact: true }).tap()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('html')).toHaveAttribute('data-effects-paused', '')
  await expect(page.locator('.forest-atmosphere')).toBeHidden()
  expect(
    await page.evaluate(
      () => document.getAnimations().filter((a) => a.playState === 'running').length,
    ),
  ).toBe(0)
  for (const width of [780, 320, 430]) {
    await page.setViewportSize({ width, height: 600 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
    ).violations.map((v) => v.id),
  ).toEqual([])
  expect(errors).toEqual([])
  await page.setViewportSize(info.project.use.viewport!)
  await page.locator('a[href="/"]').first().tap()
  const front = page.locator('.daily-card-wrap .card-front')
  const back = page.locator('.daily-card-wrap .card-back')
  await expect(front).toHaveCSS('visibility', 'hidden')
  await expect(back).toHaveCSS('visibility', 'visible')
  await page.screenshot({ path: `docs/movil/${info.project.name}-inicio.png`, scale: 'css' })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.getByRole('button', { name: 'Descubrir mi carta', exact: true }).tap()
  await expect(front).toHaveCSS('visibility', 'visible')
  await expect(back).toHaveCSS('visibility', 'hidden')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  expect(
    await page.evaluate(
      () => document.getAnimations().filter((a) => a.playState === 'running').length,
    ),
  ).toBe(0)
})

test('móvil: instalación ligera, mazo reanudable completo y modo avión', async ({
  page,
  context,
}) => {
  await page.goto('/')
  await mazoListo(page)
  const precache = await page.evaluate(async () => {
    const names = (await caches.keys()).filter((n) => n.includes('precache'))
    return (
      await Promise.all(
        names.map(async (n) => (await (await caches.open(n)).keys()).map((r) => r.url)),
      )
    ).flat()
  })
  expect(precache.some((u) => u.includes('/cartas/'))).toBe(false)
  expect(precache.some((u) => u.includes('/splash/'))).toBe(false)
  expect(precache.length).toBeGreaterThan(10)
  await context.setOffline(true)
  for (const route of ['/', '/guia', '/tiradas', '/escanear', '/manual']) {
    await page.goto(route)
    await expect(page.locator('main h1')).toBeVisible()
  }
  const loaded = await page.evaluate(
    async (ids) =>
      Promise.all(
        ids.map(async (id) => {
          const response = await fetch(`/cartas/${id}.jpg`)
          return response.ok && (await response.blob()).size > 1000
        }),
      ),
    cartas.map((c) => c.id),
  )
  expect(loaded.filter(Boolean)).toHaveLength(78)
  await page.goto('/tiradas')
  await page.getByRole('button', { name: 'Barajar y comenzar', exact: true }).tap()
  await page.getByRole('button', { name: 'Revelar todas', exact: true }).tap()
  await expect(page.locator('.reading-meaning')).toHaveCount(3)
  await page.goto('/escanear')
  await page
    .getByLabel('Subir foto de una carta')
    .setInputFiles('public/cartas/T01_TheMagician.jpg')
  await expect(page.locator('.candidates-grid button').first()).toContainText('El Mago')
})

test('móvil: permiso explícito, cámara denegada y alternativa de galería', async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(window, { cameraCalls: 0 })
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: async () => {
          ;(window as unknown as { cameraCalls: number }).cameraCalls++
          throw new DOMException('Denied', 'NotAllowedError')
        },
      },
      configurable: true,
    })
  })
  await page.goto('/escanear')
  expect(
    await page.evaluate(() => (window as unknown as { cameraCalls: number }).cameraCalls),
  ).toBe(0)
  expect(await page.locator('video').getAttribute('playsinline')).not.toBeNull()
  await page.getByRole('button', { name: 'Activar cámara', exact: true }).tap()
  await expect(page.getByText('No pudimos acceder a la cámara.', { exact: false })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Subir foto', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Selección manual', exact: true })).toBeVisible()
  await page
    .getByLabel('Subir foto de una carta')
    .setInputFiles('public/cartas/T01_TheMagician.jpg')
  await expect(page.locator('.candidates-grid button').first()).toContainText('El Mago')
})

test('móvil: cámara con stream controlado captura, interpreta y limpia las pistas', async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName === 'webkit' && process.platform === 'linux',
    'WebKit WPE de Linux se bloquea con canvas.captureStream en este host; cámara real de iPhone pendiente.',
  )
  await page.addInitScript(() => {
    let stopped = 0,
      calls = 0
    Object.assign(window, { estadoCamara: () => ({ stopped, calls }) })
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: async () => {
          calls++
          const image = new Image()
          image.src = '/cartas/T01_TheMagician.jpg'
          await image.decode()
          const canvas = document.createElement('canvas')
          canvas.width = 1280
          canvas.height = 720
          const ctx = canvas.getContext('2d')!
          ctx.fillStyle = '#253328'
          ctx.fillRect(0, 0, 1280, 720)
          ctx.drawImage(image, 476, 72, 329, 576)
          const stream = canvas.captureStream(30)
          for (const track of stream.getTracks()) {
            const stop = track.stop.bind(track)
            track.stop = () => {
              stopped++
              stop()
            }
          }
          return stream
        },
      },
    })
  })
  await page.goto('/escanear')
  await page.getByRole('switch', { name: /Captura automática/ }).uncheck()
  await page.getByRole('button', { name: 'Activar cámara', exact: true }).tap()
  await expect(page.getByRole('img', { name: 'Guía de encuadre de la carta' })).toBeVisible()
  await page.getByRole('button', { name: 'Capturar foto', exact: true }).tap()
  await expect(page.getByAltText('Foto tomada de tu carta')).toBeVisible()
  await page.getByRole('button', { name: 'Usar esta foto', exact: true }).tap()
  await expect(page.locator('.candidates-grid button').first()).toContainText('El Mago')
  await page.locator('.candidates-grid button').first().tap()
  await page.getByRole('button', { name: 'Confirmar e interpretar', exact: true }).tap()
  await expect(page.locator('.interpretation')).toBeVisible()
  expect(
    await page.evaluate(() =>
      (
        window as unknown as { estadoCamara: () => { stopped: number; calls: number } }
      ).estadoCamara(),
    ),
  ).toEqual({ stopped: 1, calls: 1 })
})

test('móvil: metadatos iOS, splash por tamaño e iconos Android', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.locator('meta[name=viewport]')).toHaveAttribute('content', /viewport-fit=cover/)
  await expect(page.locator('meta[name=apple-mobile-web-app-capable]')).toHaveAttribute(
    'content',
    'yes',
  )
  await expect(page.locator('meta[name=apple-mobile-web-app-status-bar-style]')).toHaveAttribute(
    'content',
    'black-translucent',
  )
  expect(await page.locator('link[rel=apple-touch-startup-image]').count()).toBe(24)
  const splash = page.locator('link[rel=apple-touch-startup-image]').first()
  expect((await request.get((await splash.getAttribute('href'))!)).ok()).toBe(true)
  const manifest = await (await request.get('/manifest.webmanifest')).json()
  expect(manifest.display).toBe('standalone')
  for (const size of ['192x192', '512x512'])
    expect(
      manifest.icons.some(
        (i: { sizes: string; purpose: string }) =>
          i.sizes === size && i.purpose.includes('maskable'),
      ),
    ).toBe(true)
})

test('móvil: migra las cartas del precache anterior sin perderlas al actualizar', async ({
  page,
  context,
}) => {
  await page.addInitScript(() => {
    const register = navigator.serviceWorker.register.bind(navigator.serviceWorker)
    navigator.serviceWorker.register = async (...args: Parameters<typeof register>) => {
      const old = await caches.open(`workbox-precache-v2-${location.origin}/`)
      await old.put(
        `${location.origin}/cartas/T00_TheFool.jpg?__WB_REVISION__=anterior`,
        await fetch('/cartas/T00_TheFool.jpg'),
      )
      return register(...args)
    }
  })
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await context.setOffline(true)
  const preserved = await page.evaluate(async () => {
    const response = await (await caches.open('totu-cartas-v1')).match('/cartas/T00_TheFool.jpg')
    const old = await caches.open(`workbox-precache-v2-${location.origin}/`)
    return {
      bytes: response ? (await response.blob()).size : 0,
      stale: (await old.keys()).some((r) => r.url.includes('/cartas/')),
    }
  })
  expect(preserved.bytes).toBeGreaterThan(1000)
  expect(preserved.stale).toBe(false)
})

test('móvil: descarga pausada en segundo plano y reanudada sin volver a bajar lo guardado', async ({
  page,
}) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  const count = () =>
    page.evaluate(async () => (await (await caches.open('totu-cartas-v1')).keys()).length)
  await expect.poll(count).toBeGreaterThan(5)
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(page.locator('html')).toHaveAttribute('data-effects-paused', '')
  expect(
    await page
      .locator('.daily-stage')
      .evaluate((e) => getComputedStyle(e, '::before').animationPlayState),
  ).toBe('paused')
  await page.waitForTimeout(250)
  const paused = await count()
  expect(paused).toBeLessThan(78)
  await page.waitForTimeout(800)
  expect(await count()).toBe(paused)
  await page.evaluate(() => {
    delete (document as unknown as Record<string, unknown>).hidden
    delete (document as unknown as Record<string, unknown>).visibilityState
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await mazoListo(page)
})
