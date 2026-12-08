import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
import type { Lectura } from '../../data/types'
const cartas = JSON.parse(readFileSync('src/data/cartas.json', 'utf8')).cartas as {
  id: string
  nombre: string
  al_derecho: string
  invertida: string
}[]
const pista = 'Saca cartas hasta que sientas que tienes tu respuesta. Puedes parar cuando quieras'
const limite = 'Has sacado las 10 cartas: es momento de cerrar la lectura'

async function preparar(page: Page, fisico = false, invertidas = false) {
  await page.goto('/tiradas')
  await page
    .getByRole('button', {
      name: fisico ? 'Usar mi mazo físico' : 'Barajar en la app',
      exact: true,
    })
    .click()
  await page.locator('.spread-types button').filter({ hasText: 'Tirada libre' }).click()
  await page
    .getByRole('textbox', { name: /Tu pregunta/ })
    .fill('¿Qué necesito comprender sobre mi camino?')
  await page.getByRole('switch', { name: /Incluir cartas invertidas/ }).setChecked(invertidas)
  await page
    .getByRole('button', { name: fisico ? 'Preparar mi tirada' : 'Sacar una carta', exact: true })
    .click()
  await expect(page.getByText(pista, { exact: true })).toBeVisible()
}
async function historial(page: Page): Promise<Lectura[]> {
  return page.evaluate(() => JSON.parse(localStorage.getItem('totu:v1:historial') || '[]'))
}
async function sacar(page: Page, n: number) {
  await page.getByRole('button', { name: 'Sacar una carta', exact: true }).click()
  await expect(page.locator('.free-sequence .spread-card')).toHaveCount(n)
  await expect(page.locator('.free-sequence .spread-position').last()).toBeFocused()
}
async function confirmar(page: Page, carta: number, invertida = false) {
  const dialog = page.getByRole('dialog', { name: /^Identificar/ })
  await expect(dialog.locator('.scanner-notice')).toContainText('Confirma siempre tu carta')
  await dialog.getByRole('button', { name: 'Selección manual', exact: true }).click()
  await dialog.getByRole('searchbox').fill(cartas[carta].nombre)
  await dialog.getByRole('button', { name: new RegExp(`${cartas[carta].nombre}`) }).click()
  if (invertida) await dialog.getByRole('button', { name: 'Invertida', exact: true }).click()
  await dialog.getByRole('button', { name: 'Asignar a esta posición', exact: true }).click()
}
async function anadir(page: Page, carta: number, invertida = false) {
  await page.getByRole('button', { name: 'Añadir carta', exact: true }).click()
  await confirmar(page, carta, invertida)
}
async function sinDesbordar(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  expect(
    await page.evaluate(() =>
      JSON.stringify(localStorage).includes(['GEMINI', 'API', 'KEY'].join('_')),
    ),
  ).toBe(false)
}
async function reabrir(page: Page, n: number, fisico = false) {
  const guardadas = await historial(page)
  expect(guardadas).toHaveLength(1)
  expect(guardadas[0]).toMatchObject({
    tipo: 'libre',
    origen: fisico ? 'fisico' : 'digital',
    pregunta: '¿Qué necesito comprender sobre mi camino?',
  })
  expect(guardadas[0].cartas).toHaveLength(n)
  expect(new Set(guardadas[0].cartas.map((c) => c.cartaId)).size).toBe(n)
  expect(guardadas[0].cartas.map((c) => c.posicion)).toEqual(
    Array.from({ length: n }, (_, i) => `Carta ${i + 1}`),
  )
  await page.locator('.bottom-nav').getByRole('link', { name: 'Historial' }).click()
  await page.reload()
  await expect(page.locator('.history-open')).toContainText(
    `Tirada libre (${n} ${n === 1 ? 'carta' : 'cartas'})`,
  )
  await expect(page.locator('.history-copy > .badge')).toHaveCount(fisico ? 1 : 0)
  if (fisico) await expect(page.locator('.history-copy > .badge')).toHaveText('Mazo físico')
  await page.locator('.history-open').click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toHaveAccessibleName(`Tirada libre (${n} ${n === 1 ? 'carta' : 'cartas'})`)
  await expect(dialog.locator('.spread-card')).toHaveCount(n)
  await expect(dialog.locator('.reading-meaning')).toHaveCount(n)
  await expect(dialog.locator('.joint-reading')).toContainText('La historia de tu lectura')
  await sinDesbordar(page)
}

for (const width of [360, 430]) {
  test(`libre digital: una carta, ficha, guardado al terminar y reapertura en ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.addInitScript(() => {
      Math.random = () => 0.1
    })
    await preparar(page, false, true)
    await expect(page.locator('.free-sequence .spread-card')).toHaveCount(1)
    await expect(page.locator('.free-count')).toHaveText('1 carta sacada · Máximo 10')
    await expect(page.locator('.free-sequence .spread-position')).toBeFocused()
    await expect(page.getByRole('button', { name: 'Revelar carta', exact: true })).toHaveCount(1)
    await page.getByRole('button', { name: 'Revelar carta', exact: true }).click()
    await expect(page.locator('.free-sequence .spread-position')).toBeFocused()
    expect(await historial(page)).toEqual([])
    await expect(page.locator('.interpretation')).toHaveCount(0)
    const nombre = await page.locator('.free-sequence .spread-info h3').textContent()
    await page.getByRole('button', { name: `Ver ficha de ${nombre}`, exact: true }).click()
    await expect(page.getByRole('dialog')).toHaveAccessibleName(nombre!)
    await page.keyboard.press('Escape')
    await expect(
      page.getByRole('button', { name: `Ver ficha de ${nombre}`, exact: true }),
    ).toBeFocused()
    await page.getByRole('button', { name: 'Terminar lectura', exact: true }).click()
    await expect(page.locator('.interpretation')).toBeVisible()
    await expect(page.locator('.joint-reading')).toContainText(/1 Arcano (Mayor|Menor)/)
    await expect(page.locator('.joint-reading')).not.toContainText('1 Arcanos')
    await expect(page.locator('.joint-reading')).toContainText('1 carta invertida.')
    await expect(page.locator('.interpretation').locator('..')).toBeFocused()
    expect((await historial(page))[0].cartas[0].orientacion).toBe('invertida')
    await reabrir(page, 1)
  })
  test(`libre digital: cinco cartas, deshacer a cuatro y terminar sin guardado parcial en ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 900 })
    if (width === 430)
      await page.addInitScript(() => localStorage.setItem('totu:v1:tema', '"light"'))
    await preparar(page, false, true)
    for (let i = 2; i <= 5; i++) await sacar(page, i)
    await page.getByRole('button', { name: 'Deshacer última carta', exact: true }).click()
    await expect(page.locator('.free-sequence .spread-card')).toHaveCount(4)
    await expect(page.locator('.free-actions')).toBeFocused()
    expect(await historial(page)).toEqual([])
    await sinDesbordar(page)
    expect(
      await page.locator('.free-reading button').evaluateAll((els) =>
        els
          .filter((el) => {
            const r = el.getBoundingClientRect()
            return r.width < 44 || r.height < 44
          })
          .map((el) => el.textContent),
      ),
    ).toEqual([])
    expect(
      (
        await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      ).violations.map((v) => v.id),
    ).toEqual([])
    await page.screenshot({
      path: `test-results/libre-digital-${width}.png`,
      fullPage: true,
      animations: 'disabled',
    })
    await info.attach('Tirada libre digital', {
      path: `test-results/libre-digital-${width}.png`,
      contentType: 'image/png',
    })
    await page.getByRole('button', { name: 'Terminar lectura', exact: true }).click()
    await expect(page.locator('.reading-meaning')).toHaveCount(4)
    for (const [i, c] of (await historial(page))[0].cartas.entries()) {
      const original = cartas.find((x) => x.id === c.cartaId)!
      await expect(page.locator('.reading-meaning').nth(i)).toContainText(
        c.orientacion === 'derecho' ? original.al_derecho : original.invertida,
      )
    }
    await reabrir(page, 4)
  })
  test(`libre digital: diez cartas sin duplicados, bloquea once y permite deshacer en ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await preparar(page)
    for (let i = 2; i <= 10; i++) await sacar(page, i)
    await expect(page.getByText(limite, { exact: true })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Sacar una carta', exact: true })).toBeDisabled()
    await expect(page.locator('.free-sequence .spread-card')).toHaveCount(10)
    await page.getByRole('button', { name: 'Deshacer última carta', exact: true }).click()
    await expect(page.getByText(limite, { exact: true })).toHaveCount(0)
    await sacar(page, 10)
    await sinDesbordar(page)
    await page.getByRole('button', { name: 'Terminar lectura', exact: true }).click()
    await reabrir(page, 10)
  })
  test(`libre física: secuencia de tres, duplicado, reescaneo, quitar y reapertura en ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 900 })
    if (width === 430)
      await page.addInitScript(() => localStorage.setItem('totu:v1:tema', '"light"'))
    await preparar(page, true, true)
    await expect(page.locator('.physical-progress')).toContainText(
      '0 cartas en tu secuencia · Máximo 10',
    )
    await expect(page.locator('.physical-slot')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Ver interpretación', exact: true })).toHaveCount(
      0,
    )
    await anadir(page, 0, true)
    await expect(page.locator('.physical-progress')).toContainText(
      '1 carta en tu secuencia · Máximo 10',
    )
    await expect(page.locator('.physical-slot').last()).toBeFocused()
    await page.getByRole('button', { name: 'Añadir carta', exact: true }).click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Selección manual', exact: true })
      .click()
    await page.getByRole('dialog').getByRole('searchbox').fill(cartas[0].nombre)
    const usada = page
      .getByRole('dialog')
      .getByRole('button', { name: new RegExp(`${cartas[0].nombre}`) })
    await expect(usada).toBeDisabled()
    await expect(usada).toContainText('Ya en la tirada')
    await usada.scrollIntoViewIfNeeded()
    const caja = (await usada.boundingBox())!
    await page.mouse.click(caja.x + caja.width / 2, caja.y + caja.height / 2)
    await expect(page.locator('.toast')).toHaveCount(1)
    await expect(page.locator('.toast')).toContainText('Esa carta ya está en la posición 1')
    await expect(page.getByRole('dialog', { name: 'Identificar · Carta 2' })).toBeVisible()
    await expect(page.locator('.physical-slot')).toHaveCount(1)
    await expect(page.getByRole('dialog').locator('.scanner-confirm')).toHaveCount(0)
    await page.getByRole('dialog').getByRole('searchbox').fill(cartas[1].nombre)
    await page
      .getByRole('dialog')
      .getByRole('button', { name: new RegExp(`${cartas[1].nombre}`) })
      .click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Asignar a esta posición', exact: true })
      .click()
    await anadir(page, 2)
    await page.getByRole('button', { name: 'Volver a escanear posición 1', exact: true }).click()
    await confirmar(page, 3, true)
    await page.getByRole('button', { name: 'Quitar última carta', exact: true }).click()
    await expect(page.locator('.physical-slot')).toHaveCount(2)
    await anadir(page, 2)
    expect(await historial(page)).toEqual([])
    await expect(page.locator('.physical-progress')).toContainText(
      '3 cartas en tu secuencia · Máximo 10',
    )
    await expect(page.locator('.physical-slot h3')).toHaveText(['Carta 1', 'Carta 2', 'Carta 3'])
    await sinDesbordar(page)
    expect(
      (
        await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
      ).violations.map((v) => v.id),
    ).toEqual([])
    await page.screenshot({
      path: `test-results/libre-fisico-${width}.png`,
      fullPage: true,
      animations: 'disabled',
    })
    await info.attach('Tirada libre física', {
      path: `test-results/libre-fisico-${width}.png`,
      contentType: 'image/png',
    })
    await page.getByRole('button', { name: 'Ver interpretación', exact: true }).click()
    await expect(page.locator('.joint-reading')).toContainText('1 carta invertida.')
    expect((await historial(page))[0].cartas[0]).toMatchObject({
      cartaId: cartas[3].id,
      orientacion: 'invertida',
    })
    await reabrir(page, 3, true)
  })
}

test('libre física: máximo diez e invertidas desactivadas en cada confirmación', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await preparar(page, true)
  for (let i = 0; i < 10; i++) {
    await page.getByRole('button', { name: 'Añadir carta', exact: true }).click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Selección manual', exact: true })
      .click()
    await page.getByRole('dialog').getByRole('searchbox').fill(cartas[i].nombre)
    await page
      .getByRole('dialog')
      .getByRole('button', { name: new RegExp(`${cartas[i].nombre}`) })
      .click()
    await expect(
      page.getByRole('dialog').getByRole('button', { name: 'Invertida', exact: true }),
    ).toHaveCount(0)
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Asignar a esta posición', exact: true })
      .click()
  }
  await expect(page.getByText(limite, { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Añadir carta', exact: true })).toBeDisabled()
  await page.getByRole('button', { name: 'Ver interpretación', exact: true }).click()
  expect((await historial(page))[0].cartas.every((c) => c.orientacion === 'derecho')).toBe(true)
  await reabrir(page, 10, true)
})
test('libre digital: confirma abandono y navegación, deshacer a cero impide terminar', async ({
  page,
}) => {
  await preparar(page)
  await page.getByRole('button', { name: 'Abandonar tirada', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Seguir con mi tirada' }).click()
  await expect(page.locator('.free-sequence .spread-card')).toHaveCount(1)
  await page.locator('.bottom-nav').getByRole('link', { name: 'Historial' }).click()
  await expect(page.getByRole('dialog', { name: '¿Abandonar esta tirada?' })).toBeVisible()
  await page.getByRole('dialog').getByRole('button', { name: 'Seguir con mi tirada' }).click()
  await page.getByRole('button', { name: 'Deshacer última carta', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Terminar lectura', exact: true })).toBeDisabled()
  await expect(page.locator('.free-sequence .spread-card')).toHaveCount(0)
  await expect(page.locator('.free-count')).toHaveText('0 cartas sacadas · Máximo 10')
  await sacar(page, 1)
  await page.getByRole('button', { name: 'Abandonar tirada', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Descartar tirada' }).click()
  await expect(page.locator('.free-reading')).toHaveCount(0)
  expect(await historial(page)).toEqual([])
})
test('libre física: abandonar descarta el borrador sin guardar y la secuencia vacía sale directamente', async ({
  page,
}) => {
  await preparar(page, true)
  await anadir(page, 0)
  await page.getByRole('button', { name: 'Abandonar tirada', exact: true }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Seguir con mi tirada' }).click()
  await page.getByRole('button', { name: 'Quitar última carta', exact: true }).click()
  await expect(page.locator('.physical-slot')).toHaveCount(0)
  await page.getByRole('button', { name: 'Abandonar tirada', exact: true }).click()
  await expect(page.locator('.physical-reading')).toHaveCount(0)
  expect(await historial(page)).toEqual([])
})
test('libre: IA opcional conserva el orden y reaparece en Historial con proveedor simulado', async ({
  page,
}) => {
  await page.route('**/api/interpretar', async (route) => {
    const body = route.request().postDataJSON()
    expect(body.tipoTirada).toBe('libre')
    expect(body.cartas.map((c: { posicion: string }) => c.posicion)).toEqual(['Carta 1', 'Carta 2'])
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        texto: 'Lectura simulada de una secuencia libre.',
        modelo: 'simulado',
        cached: false,
      }),
    })
  })
  await preparar(page)
  await sacar(page, 2)
  await page.getByRole('button', { name: 'Terminar lectura', exact: true }).click()
  await page.getByRole('button', { name: 'Interpretar con IA', exact: true }).click()
  await expect(page.locator('.ai-result')).toContainText('Lectura simulada de una secuencia libre.')
  await reabrir(page, 2)
  await expect(page.getByRole('dialog').locator('.ai-result')).toContainText(
    'Lectura simulada de una secuencia libre.',
  )
})
test('libre: digital y física funcionan offline tras la primera carga completa', async ({
  page,
  context,
}) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await expect
    .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
    .toBe(true)
  await context.setOffline(true)
  await preparar(page)
  await sacar(page, 2)
  await page.getByRole('button', { name: 'Terminar lectura', exact: true }).click()
  await expect(page.locator('.joint-reading')).toContainText('La historia de tu lectura')
  await preparar(page, true)
  await anadir(page, 0)
  await anadir(page, 1)
  await page.getByRole('button', { name: 'Ver interpretación', exact: true }).click()
  await expect(page.locator('.joint-reading')).toContainText('La historia de tu lectura')
  expect(await historial(page)).toHaveLength(2)
})
