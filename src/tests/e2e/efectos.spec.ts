import { test, expect } from '@playwright/test'

for (const width of [360, 430]) {
  test(`efectos: reducción dinámica, tilt cancelable y navegación en ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/guia')
    const image = page.locator('.gallery-image').first()
    await image.hover()
    await page.waitForTimeout(220)
    expect(await image.evaluate((el) => el.style.transform)).toContain('perspective')
    await page.dispatchEvent('.gallery-image', 'pointercancel')
    expect(await image.evaluate((el) => el.style.transform)).toBe('')
    await page.locator('.gallery-card').first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('data-ambient-paused', '')
    await page.keyboard.press('Escape')
    await expect(page.locator('html')).not.toHaveAttribute('data-ambient-paused', '')
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(page.locator('html')).toHaveAttribute('data-effects-paused', '')
    await expect(page.locator('.forest-atmosphere')).toBeHidden()
    expect(
      await page.evaluate(
        () => document.getAnimations().filter((a) => a.playState === 'running').length,
      ),
    ).toBe(0)
    expect(
      await page
        .locator('canvas')
        .first()
        .evaluate((el) => {
          const c = el as HTMLCanvasElement
          const pixels = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data
          return pixels.every((value, i) => i % 4 !== 3 || value === 0)
        }),
    ).toBe(true)
    await page
      .getByRole('navigation', { name: 'Navegación principal' })
      .getByRole('link', { name: 'Tiradas', exact: true })
      .click()
    await page.getByRole('button', { name: 'Barajar y comenzar', exact: true }).click()
    await page.getByRole('button', { name: 'Revelar todas', exact: true }).click()
    await expect(page.locator('.reading-meaning')).toHaveCount(3)
    await expect(page.locator('.forest-mote')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}
