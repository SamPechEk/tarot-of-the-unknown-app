import { test, expect } from '@playwright/test'
test.use({ hasTouch: true })

for (const width of [360, 430]) {
  test(`bosque intenso: capas, niebla, pausa y reducción en ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await expect(page.locator('.forest-layer')).toHaveCount(3)
    await expect(page.locator('.forest-mist')).toHaveCount(2)
    const canvas = page.locator('.forest-atmosphere canvas')
    await expect(canvas).toHaveAttribute('data-density', /^(96|60)$/)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.getByRole('button', { name: 'Activar tema claro', exact: true }).click()
    expect(
      Number(await page.locator('.forest-atmosphere').evaluate((e) => getComputedStyle(e).opacity)),
    ).toBeGreaterThanOrEqual(0.8)
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await expect(page.locator('html')).toHaveAttribute('data-effects-paused', '')
    expect(
      await canvas.evaluate((e) => {
        const c = e as HTMLCanvasElement
        return c
          .getContext('2d')!
          .getImageData(0, 0, c.width, c.height)
          .data.every((v, i) => i % 4 !== 3 || v === 0)
      }),
    ).toBe(true)
    await page.evaluate(() => {
      delete (document as unknown as Record<string, unknown>).hidden
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator('.forest-atmosphere')).toBeHidden()
    await expect
      .poll(() =>
        page.evaluate(
          () => document.getAnimations().filter((a) => a.playState === 'running').length,
        ),
      )
      .toBe(0)
  })
  test(`tilt: dedo sin buttons, multitáctil, cancelación y scroll real en ${width}px`, async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/guia')
    const surface = page.locator('.gallery-image').first()
    await surface.scrollIntoViewIfNeeded()
    await page.waitForTimeout(350)
    const b = (await surface.boundingBox())!
    const event = {
      pointerType: 'touch',
      pointerId: 7,
      buttons: 0,
      clientX: b.x + b.width * 0.9,
      clientY: b.y + b.height * 0.3,
    }
    await surface.dispatchEvent('pointerdown', event)
    await expect.poll(() => surface.evaluate((e) => e.style.transform)).toContain('perspective')
    const first = await surface.evaluate((e) => e.style.transform)
    await surface.dispatchEvent('pointermove', { ...event, pointerId: 8, clientX: b.x })
    await surface.dispatchEvent('pointerup', { ...event, pointerId: 8 })
    expect(await surface.evaluate((e) => e.style.transform)).toBe(first)
    await surface.dispatchEvent('pointermove', { ...event, clientX: b.x + b.width * 0.1 })
    await page.waitForTimeout(60)
    expect(await surface.evaluate((e) => e.style.transform)).toMatch(/rotateY\(-[0-9.]+deg\)/)
    await surface.dispatchEvent('pointercancel', event)
    expect(await surface.evaluate((e) => e.style.transform)).toBe('')
    // Eventos táctiles del motor, sin preventDefault: arrastrar hacia arriba desplaza la página.
    const cd = await context.newCDPSession(page),
      before = await page.evaluate(() => scrollY)
    const start = {
      x: Math.round(b.x + b.width * 0.6),
      y: Math.round(Math.min(760, b.y + b.height * 0.7)),
      id: 1,
    }
    await cd.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] })
    await page.waitForTimeout(70)
    await page.screenshot({
      path: `docs/efectos/intensidad/despues/tilt-tactil-${width}.png`,
      scale: 'css',
    })
    for (let i = 1; i <= 5; i++)
      await cd.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ ...start, y: start.y - i * 30 }],
      })
    await cd.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before + 30)
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await page.locator('.gallery-card').first().tap()
    await expect(page.getByRole('dialog')).toBeVisible()
  })
  test(`reparto visible y confirmación dorada sin desbordamiento en ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/tiradas')
    await page.locator('.spread-types button').filter({ hasText: 'Cruz Celta' }).click()
    await page.getByRole('button', { name: 'Barajar y comenzar', exact: true }).click()
    await expect(page.locator('.spread-grid > .spread-card')).toHaveCount(10)
    await page
      .locator('.spread-grid')
      .evaluate((e) => e.scrollIntoView({ block: 'start', behavior: 'instant' }))
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            document
              .getAnimations()
              .filter(
                (a) =>
                  a.effect instanceof KeyframeEffect &&
                  a.effect.target instanceof Element &&
                  a.effect.target.matches('.spread-card'),
              ).length,
        ),
      )
      .toBeGreaterThan(0)
    const flights = await page.evaluate(() =>
      document
        .getAnimations()
        .filter(
          (a) =>
            a.effect instanceof KeyframeEffect &&
            a.effect.target instanceof Element &&
            a.effect.target.matches('.spread-card'),
        )
        .map((a) => a.effect!.getTiming()),
    )
    expect(
      flights.every(
        (t) =>
          t.duration === 850 &&
          (t.delay ?? 0) >= 0 &&
          (t.delay ?? 0) <= 600 &&
          t.fill === 'backwards',
      ),
    ).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.goto('/escanear')
    await page.getByRole('button', { name: 'Selección manual', exact: true }).click()
    await page.locator('.gallery-card').first().click()
    await expect(page.locator('.scanner-confirm')).toBeVisible()
    await expect(page.locator('.forest-mote')).toHaveCount(28)
    expect(
      await page.locator('.forest-mote').evaluateAll((es) =>
        es.every((e) => {
          const w = e.getBoundingClientRect().width
          return w > 0 && w <= 6
        }),
      ),
    ).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await expect(page.locator('.forest-mote')).toHaveCount(0)
  })
}

test('degradación automática conserva el piso de 60 partículas', async ({ page }) => {
  await page.addInitScript(() => {
    const raf = requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (callback) => raf((t) => callback(t * 4))
  })
  await page.goto('/')
  await expect(page.locator('.forest-atmosphere canvas')).toHaveAttribute('data-density', '60')
  await page.waitForTimeout(500)
  await expect(page.locator('.forest-atmosphere canvas')).toHaveAttribute('data-density', '60')
})
