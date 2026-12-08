import { test, expect } from '@playwright/test'
import { cartas, type Lectura } from '../../data/types'
import { posiciones } from '../../lib/baraja'

for (const width of [360, 430]) {
  test(`la lectura larga mantiene el cierre accesible y restaura el foco en ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 })
    const lectura: Lectura = {
      id: 'refinamiento-lectura-larga',
      tipo: 'cruz_celta',
      origen: 'fisico',
      fechaISO: '2026-12-08T12:00:00.000Z',
      pregunta: '¿Qué necesito comprender sobre este momento de mi camino?',
      cartas: cartas.slice(0, 10).map((c, i) => ({
        cartaId: c.id,
        orientacion: i === 1 ? 'invertida' : 'derecho',
        posicion: posiciones.cruz_celta[i],
      })),
      ia: {},
    }
    await page.goto('/')
    await page.evaluate((l) => {
      localStorage.setItem('totu:v1:historial', JSON.stringify([l]))
    }, lectura)
    await page.goto('/historial')
    const abrir = page.locator('.history-open')
    await abrir.click()
    const dialog = page.getByRole('dialog', { name: 'Cruz Celta', exact: true })
    await expect(dialog).toBeVisible()
    await dialog.evaluate((el) => el.scrollTo(0, el.scrollHeight))
    const cerrar = dialog.getByRole('button', { name: 'Cerrar', exact: true })
    const caja = await cerrar.boundingBox()
    const ventana = await dialog.boundingBox()
    expect(caja!.y).toBeGreaterThanOrEqual(ventana!.y)
    expect(caja!.y + caja!.height).toBeLessThanOrEqual(800)
    await cerrar.click()
    await expect(dialog).toHaveCount(0)
    await expect(abrir).toBeFocused()
  })

  test(`el texto al 200 % conserva contenido y navegación en ${width}px`, async ({ page }) => {
    test.setTimeout(60000)
    await page.setViewportSize({ width, height: 900 })
    for (const ruta of [
      '/',
      '/guia',
      '/tiradas',
      '/escanear',
      '/historial',
      '/aprende',
      '/creditos',
      '/manual',
    ]) {
      await page.goto(ruta)
      await page.evaluate(() => {
        document.documentElement.style.fontSize = '200%'
      })
      await page.evaluate(() => document.fonts.ready)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        ruta,
      ).toBe(true)
      await expect(page.locator('main h1')).toBeVisible()
      const errores = await page
        .locator('.bottom-nav a')
        .evaluateAll((els) =>
          els.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent),
        )
      expect(errores, ruta).toEqual([])
      await page
        .getByRole('navigation', { name: 'Navegación principal' })
        .getByRole('link', { name: 'Inicio', exact: true })
        .click()
      await expect(page).toHaveURL(/\/$/)
    }
  })
}
