import { test, expect, type Page, type Locator } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
const cartas = JSON.parse(readFileSync('src/data/cartas.json', 'utf8')).cartas as {
  id: string
  nombre: string
}[]

async function manual(page: Page, posicion: number, carta: number, invertida = false) {
  await page
    .getByRole('button', { name: new RegExp(`^Identificar carta en posición ${posicion}:`) })
    .click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Selección manual', exact: true }).click()
  await dialog.getByRole('searchbox').fill(cartas[carta].nombre)
  await dialog.getByRole('button', { name: new RegExp(`${cartas[carta].nombre}`) }).click()
  if (invertida) await dialog.getByRole('button', { name: 'Invertida', exact: true }).click()
  await dialog.getByRole('button', { name: 'Asignar a esta posición', exact: true }).click()
}
async function bloqueada(page: Page, boton: Locator, teclado: boolean) {
  await expect(boton).toBeDisabled()
  await expect(boton).toHaveAttribute('aria-disabled', 'true')
  await expect(boton).toHaveAccessibleDescription(/Esa carta ya está en la posición 1/)
  await expect(boton).toContainText('Ya en la tirada')
  if (teclado) {
    await boton.focus()
    await page.keyboard.press('Enter')
  } else {
    await boton.scrollIntoViewIfNeeded()
    const caja = (await boton.boundingBox())!
    await page.mouse.click(caja.x + caja.width / 2, caja.y + caja.height / 2)
  }
  await expect(page.locator('.toast')).toHaveCount(1)
  await expect(page.locator('.toast')).toContainText('Esa carta ya está en la posición 1')
  await expect(page.getByRole('dialog').locator('.scanner-confirm')).toHaveCount(0)
}

for (const width of [360, 430]) {
  test(`cartas usadas en foto y manual; reasignación propia, singular e individual en ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 900 })
    if (width === 430)
      await page.addInitScript(() => localStorage.setItem('totu:v1:tema', '"light"'))
    await page.goto('/tiradas')
    await page.getByRole('button', { name: 'Usar mi mazo físico', exact: true }).click()
    await page.getByRole('switch', { name: /Incluir cartas invertidas/ }).check()
    await page.getByRole('button', { name: 'Preparar mi tirada', exact: true }).click()
    await manual(page, 1, 0, true)
    await page.getByRole('button', { name: /^Identificar carta en posición 2:/ }).click()
    const dialog = page.getByRole('dialog')
    await dialog
      .getByLabel('Subir foto de una carta')
      .setInputFiles('public/cartas/T00_TheFool.jpg')
    await expect(dialog.locator('.candidates-grid button')).toHaveCount(3)
    const candidata = dialog.locator('.candidates-grid button').first()
    await expect(candidata).toContainText(cartas[0].nombre)
    await bloqueada(page, candidata, false)
    await expect(dialog.locator('.candidates-grid button[aria-disabled="true"]')).toHaveCount(1)
    expect(
      (
        await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      ).violations.map((v) => v.id),
    ).toEqual([])
    await dialog.getByRole('button', { name: 'Selección manual', exact: true }).click()
    await dialog.getByRole('searchbox').fill(cartas[0].nombre)
    await bloqueada(
      page,
      dialog.getByRole('button', { name: new RegExp(`${cartas[0].nombre}`) }),
      true,
    )
    // Los intentos seguidos conservan un único aviso con el mismo ID.
    await page.locator('.toast').getByRole('button').click()
    expect(
      (
        await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      ).violations.map((v) => v.id),
    ).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({
      path: `test-results/usadas-manual-${width}.png`,
      fullPage: true,
      animations: 'disabled',
    })
    await info.attach('Carta usada antes de confirmar', {
      path: `test-results/usadas-manual-${width}.png`,
      contentType: 'image/png',
    })
    await dialog.getByRole('button', { name: 'Cerrar', exact: true }).click()
    await page.getByRole('button', { name: 'Volver a escanear posición 1', exact: true }).click()
    await dialog
      .getByLabel('Subir foto de una carta')
      .setInputFiles('public/cartas/T00_TheFool.jpg')
    await expect(dialog.locator('.candidates-grid button').first()).toBeEnabled()
    await expect(dialog.locator('.used-card-note')).toHaveCount(0)
    await dialog.locator('.candidates-grid button').first().click()
    await dialog.getByRole('button', { name: 'Invertida', exact: true }).click()
    await dialog.getByRole('button', { name: 'Asignar a esta posición', exact: true }).click()
    await manual(page, 2, 22)
    await manual(page, 3, 36)
    await page.getByRole('button', { name: 'Ver interpretación', exact: true }).click()
    await expect(page.locator('.joint-reading')).toContainText(
      '1 Arcano Mayor y 2 Arcanos Menores. 1 carta invertida.',
    )
    await page.locator('.bottom-nav').getByRole('link', { name: 'Historial' }).click()
    await page.locator('.history-open').click()
    await expect(dialog.locator('.joint-reading')).toContainText('1 carta invertida.')
    await dialog.getByRole('button', { name: 'Cerrar', exact: true }).click()
    await page.locator('.bottom-nav').getByRole('link', { name: 'Escanear' }).click()
    await page.getByRole('button', { name: 'Selección manual', exact: true }).click()
    await page.getByRole('searchbox').fill(cartas[0].nombre)
    const individual = page.getByRole('button', { name: new RegExp(`${cartas[0].nombre}`) })
    await expect(individual).toBeEnabled()
    await expect(page.locator('.used-card-note')).toHaveCount(0)
    await individual.click()
    await page.getByRole('button', { name: 'Confirmar e interpretar', exact: true }).click()
    await expect(page.locator('.reading-meaning')).toHaveCount(1)
    expect(
      await page.evaluate(
        () => JSON.parse(localStorage.getItem('totu:v1:historial') || '[]')[0].tipo,
      ),
    ).toBe('escaneo')
  })
}

test('libre digital: contador singular, tres cartas, dos invertidas y título de Historial', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 900 })
  await page.goto('/tiradas')
  await page.locator('.spread-types button').filter({ hasText: 'Tirada libre' }).click()
  await page.getByRole('switch', { name: /Incluir cartas invertidas/ }).check()
  await page.evaluate(() => {
    Math.random = () => 0.1
  })
  await page.getByRole('button', { name: 'Sacar una carta', exact: true }).click()
  await expect(page.locator('.free-count')).toHaveText('1 carta sacada · Máximo 10')
  await page.getByRole('button', { name: 'Sacar una carta', exact: true }).click()
  await expect(page.locator('.free-count')).toHaveText('2 cartas sacadas · Máximo 10')
  await page.evaluate(() => {
    Math.random = () => 0.9
  })
  await page.getByRole('button', { name: 'Sacar una carta', exact: true }).click()
  await expect(page.locator('.free-count')).toHaveText('3 cartas sacadas · Máximo 10')
  await page.getByRole('button', { name: 'Terminar lectura', exact: true }).click()
  await expect(page.locator('.joint-reading')).toContainText('2 cartas invertidas.')
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem('totu:v1:historial') || '[]')[0].cartas.map(
        (c: { orientacion: string }) => c.orientacion,
      ),
    ),
  ).toEqual(['invertida', 'invertida', 'derecho'])
  await page.locator('.bottom-nav').getByRole('link', { name: 'Historial' }).click()
  await expect(page.locator('.history-open')).toContainText('Tirada libre (3 cartas)')
  await page.locator('.bottom-nav').getByRole('link', { name: 'Tiradas' }).click()
  await page.locator('.spread-types button').filter({ hasText: 'Tirada libre' }).click()
  await page.evaluate(() => {
    Math.random = () => 0.1
  })
  await page.getByRole('button', { name: 'Sacar una carta', exact: true }).click()
  for (let n = 2; n <= 3; n++) {
    await page.getByRole('button', { name: 'Sacar una carta', exact: true }).click()
    await expect(page.locator('.free-count')).toHaveText(`${n} cartas sacadas · Máximo 10`)
  }
  await page.getByRole('button', { name: 'Terminar lectura', exact: true }).click()
  await expect(page.locator('.joint-reading')).toContainText('3 cartas invertidas.')
})
