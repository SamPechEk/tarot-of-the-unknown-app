import { test, expect } from '@playwright/test'

for (const width of [360, 430]) {
  test(`la insignia publicada de Netlify deja libre la navegación y los avisos en ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/tiradas')
    // Reproduce el iframe que Netlify inyecta fuera del bundle de la aplicación.
    await page.evaluate(() => {
      const frame = document.createElement('iframe')
      frame.id = 'nl-badge-frame'
      frame.title = 'Powered by Netlify'
      frame.srcdoc = '<button>Powered by Netlify</button>'
      frame.style.cssText =
        'position:fixed;bottom:0;right:0;width:194px;height:64px;border:0;z-index:2147483645'
      document.body.append(frame)
      window.dispatchEvent(
        new CustomEvent('totu:aviso', {
          detail: { mensaje: 'Aviso de prueba', id: 'prueba-insignia' },
        }),
      )
    })
    const insignia = await page.locator('#nl-badge-frame').boundingBox()
    const barra = await page.locator('.bottom-nav').boundingBox()
    const aviso = await page.locator('.toast').boundingBox()
    expect(insignia!.y + insignia!.height).toBeLessThanOrEqual(barra!.y)
    expect(aviso!.y + aviso!.height).toBeLessThanOrEqual(insignia!.y)
    await page.locator('.toast').getByRole('button').click()
    for (const nombre of ['Escanear', 'Guía', 'Historial']) {
      await page.locator('.bottom-nav').getByRole('link', { name: nombre, exact: true }).click()
      await expect(page.locator('.bottom-nav a[aria-current="page"]')).toHaveAttribute(
        'aria-label',
        nombre,
      )
      await expect(page.locator('#nl-badge-frame')).toBeVisible()
    }
  })
}
