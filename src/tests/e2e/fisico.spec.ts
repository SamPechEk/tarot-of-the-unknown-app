import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
const cartas = JSON.parse(readFileSync('src/data/cartas.json', 'utf8')).cartas as {
  id: string
  nombre: string
}[]
async function preparar(page: Page, titulo = 'Pasado · Presente · Futuro', invertidas = true) {
  await page.goto('/tiradas')
  await page.getByRole('button', { name: 'Usar mi mazo físico', exact: true }).click()
  await page.locator('.spread-types button').filter({ hasText: titulo }).click()
  await page.getByRole('switch', { name: /Incluir cartas invertidas/ }).setChecked(invertidas)
  await page.getByRole('textbox', { name: /Tu pregunta/ }).fill('Mi pregunta con el mazo real')
  await page.getByRole('button', { name: 'Preparar mi tirada', exact: true }).click()
}
async function elegir(
  page: Page,
  posicion: number,
  carta: number,
  invertida = false,
  reescanear = false,
) {
  if (reescanear)
    await page
      .getByRole('button', { name: `Volver a escanear posición ${posicion}`, exact: true })
      .click()
  else
    await page
      .getByRole('button', { name: new RegExp(`^Identificar carta en posición ${posicion}:`) })
      .click()
  const dialog = page.getByRole('dialog', { name: /^Identificar/ })
  await expect(dialog.locator('.scanner-notice')).toContainText('Confirma siempre tu carta')
  await dialog.getByRole('button', { name: 'Selección manual', exact: true }).click()
  await dialog.getByRole('searchbox').fill(cartas[carta].nombre)
  await expect(
    dialog.getByRole('button', { name: `Ver ${cartas[carta].nombre}`, exact: true }),
  ).toBeEnabled()
  await dialog.getByRole('button', { name: `Ver ${cartas[carta].nombre}`, exact: true }).click()
  if (invertida) await dialog.getByRole('button', { name: 'Invertida', exact: true }).click()
  await dialog.getByRole('button', { name: 'Asignar a esta posición', exact: true }).click()
}
async function historial(page: Page) {
  return page.evaluate(() => JSON.parse(localStorage.getItem('totu:v1:historial') || '[]'))
}
async function sinDesbordar(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}
for (const width of [360, 430])
  for (const n of [3, 10]) {
    test(`mazo físico de ${n} cartas completo en ${width}px, sin duplicados y reabrible`, async ({
      page,
    }, info) => {
      test.setTimeout(120000)
      await page.setViewportSize({ width, height: width === 360 ? 800 : 932 })
      await preparar(page, n === 3 ? 'Pasado · Presente · Futuro' : 'Cruz Celta')
      await expect(page.locator('.physical-slot')).toHaveCount(n)
      await expect(
        page.getByRole('button', { name: 'Ver interpretación', exact: true }),
      ).toHaveCount(0)
      await expect(page.locator('.physical-progress')).toContainText(
        `0 de ${n} cartas identificadas`,
      )
      await elegir(page, 1, 0, true)
      await expect(page.locator('.physical-slot').first()).toBeFocused()
      await page.getByRole('button', { name: /^Identificar carta en posición 2:/ }).click()
      await page
        .getByRole('dialog')
        .getByRole('button', { name: 'Selección manual', exact: true })
        .click()
      await page.getByRole('dialog').getByRole('searchbox').fill(cartas[0].nombre)
      const usada = page
        .getByRole('dialog')
        .getByRole('button', { name: `Ver ${cartas[0].nombre}`, exact: true })
      await expect(usada).toBeDisabled()
      await expect(usada).toContainText('Ya en la tirada')
      // Un toque real permite explicar el bloqueo sin seleccionar la carta.
      await usada.scrollIntoViewIfNeeded()
      const caja = (await usada.boundingBox())!
      await page.mouse.click(caja.x + caja.width / 2, caja.y + caja.height / 2)
      await expect(page.locator('.toast')).toHaveCount(1)
      await expect(page.locator('.toast')).toContainText('Esa carta ya está en la posición 1')
      await expect(page.getByRole('dialog', { name: /^Identificar/ })).toBeVisible()
      expect(await historial(page)).toHaveLength(0)
      await expect(page.getByRole('dialog').locator('.scanner-confirm')).toHaveCount(0)
      await page.getByRole('dialog').getByRole('searchbox').fill(cartas[1].nombre)
      await page
        .getByRole('dialog')
        .getByRole('button', { name: `Ver ${cartas[1].nombre}`, exact: true })
        .click()
      await page
        .getByRole('dialog')
        .getByRole('button', { name: 'Asignar a esta posición', exact: true })
        .click()
      await elegir(page, 1, 0, true, true)
      await page.getByRole('button', { name: 'Quitar carta de posición 2', exact: true }).click()
      await expect(page.locator('.physical-progress')).toContainText(
        `1 de ${n} cartas identificadas`,
      )
      await elegir(page, 2, 1)
      for (let i = 2; i < n; i++) await elegir(page, i + 1, i)
      await expect(page.locator('.physical-progress')).toContainText(
        `${n} de ${n} cartas identificadas`,
      )
      expect(await historial(page)).toHaveLength(0)
      await sinDesbordar(page)
      const pequenos = await page.locator('.physical-reading button').evaluateAll((els) =>
        els
          .filter((el) => {
            const r = el.getBoundingClientRect()
            return r.width < 44 || r.height < 44
          })
          .map((el) => el.textContent),
      )
      expect(pequenos).toEqual([])
      expect(
        (
          await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
        ).violations.map((v) => v.id),
      ).toEqual([])
      await page.screenshot({
        path: `test-results/mazo-fisico-${n}-${width}.png`,
        fullPage: true,
        animations: 'disabled',
      })
      await info.attach('Tirada física completa', {
        path: `test-results/mazo-fisico-${n}-${width}.png`,
        contentType: 'image/png',
      })
      await page.getByRole('button', { name: 'Ver interpretación', exact: true }).click()
      await expect(page.locator('.interpretation')).toBeVisible()
      const guardadas = await historial(page)
      expect(guardadas).toHaveLength(1)
      expect(guardadas[0]).toMatchObject({
        origen: 'fisico',
        tipo: n === 3 ? 'tres_cartas' : 'cruz_celta',
        pregunta: 'Mi pregunta con el mazo real',
      })
      expect(guardadas[0].cartas).toHaveLength(n)
      expect(new Set(guardadas[0].cartas.map((c: { cartaId: string }) => c.cartaId)).size).toBe(n)
      expect(guardadas[0].cartas[0].orientacion).toBe('invertida')
      await page.locator('.bottom-nav').getByRole('link', { name: 'Historial' }).click()
      await page.reload()
      await expect(page.locator('.history-card .badge')).toHaveText('Mazo físico')
      await page.locator('.history-open').first().click()
      await expect(page.getByRole('dialog').locator('.spread-card')).toHaveCount(n)
      await expect(page.getByRole('dialog').locator('.interpretation')).toBeVisible()
      await sinDesbordar(page)
      expect(
        await page.evaluate(() =>
          JSON.stringify(localStorage).includes(['GEMINI', 'API', 'KEY'].join('_')),
        ),
      ).toBe(false)
    })
  }
test('una carta física con invertidas desactivadas, foto real y cierre sin activación automática', async ({
  page,
}) => {
  await preparar(page, 'Carta del día', false)
  await expect(page.locator('.physical-progress')).toContainText('0 de 1 carta identificada')
  await page.getByRole('button', { name: 'Escanear carta', exact: false }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Subir foto de una carta').setInputFiles('public/cartas/T00_TheFool.jpg')
  await expect(dialog.locator('.candidates-grid button')).toHaveCount(3)
  await dialog.locator('.candidates-grid button').first().click()
  await expect(dialog.getByRole('button', { name: 'Invertida', exact: true })).toHaveCount(0)
  await expect(dialog.locator('.orientation-fixed')).toContainText('Al derecho')
  await dialog.getByRole('button', { name: 'Asignar a esta posición' }).click()
  await expect(page.locator('.physical-progress')).toContainText('1 de 1 carta identificada')
  expect(await historial(page)).toHaveLength(0)
  await page.getByRole('button', { name: 'Ver interpretación', exact: true }).click()
  expect((await historial(page))[0]).toMatchObject({
    tipo: 'dia',
    origen: 'fisico',
    cartas: [{ cartaId: 'T00_TheFool', orientacion: 'derecho', posicion: 'Mensaje principal' }],
  })
})
test('confirma abandonar, navegar y Atrás; cancelar conserva las cartas y nunca guarda parciales', async ({
  page,
}) => {
  await page.goto('/guia')
  await page.locator('.bottom-nav').getByRole('link', { name: 'Tiradas' }).click()
  await page.getByRole('button', { name: 'Usar mi mazo físico', exact: true }).click()
  await page.getByRole('button', { name: 'Preparar mi tirada', exact: true }).click()
  await elegir(page, 1, 0)
  await page.getByRole('button', { name: 'Abandonar tirada' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Seguir con mi tirada' }).click()
  await expect(page.locator('.physical-progress')).toContainText('1 de 3')
  await page.locator('.bottom-nav').getByRole('link', { name: 'Historial' }).click()
  await expect(page.getByRole('dialog', { name: '¿Abandonar esta tirada?' })).toBeVisible()
  await page.getByRole('dialog').getByRole('button', { name: 'Seguir con mi tirada' }).click()
  await page.goBack()
  await expect(page.getByRole('dialog', { name: '¿Abandonar esta tirada?' })).toBeVisible()
  await expect(page).toHaveURL(/\/tiradas$/)
  await page.getByRole('dialog').getByRole('button', { name: 'Seguir con mi tirada' }).click()
  await expect(page.locator('.physical-progress')).toContainText('1 de 3')
  await page.goBack()
  await page.getByRole('dialog').getByRole('button', { name: 'Descartar tirada' }).click()
  await expect(page).toHaveURL(/\/guia$/)
  expect(await historial(page)).toHaveLength(0)
  await page.locator('.bottom-nav').getByRole('link', { name: 'Tiradas' }).click()
  await expect(
    page.getByRole('button', { name: 'Usar mi mazo físico', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(
    page.getByRole('button', { name: 'Usar mi mazo físico', exact: true }),
  ).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Preparar mi tirada' }).click()
  await elegir(page, 1, 0)
  await page.getByRole('button', { name: 'Abandonar tirada' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Descartar tirada' }).click()
  await expect(page.locator('.physical-reading')).toHaveCount(0)
  expect(await historial(page)).toHaveLength(0)
})
test('la cámara no se solicita hasta activarla y se detiene al cerrar la ranura', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const estado = { permisos: 0, paradas: 0 }
    Object.assign(window, { pruebaCamara: estado })
    HTMLMediaElement.prototype.play = async () => {}
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        getUserMedia: async () => {
          estado.permisos++
          const stream = new MediaStream()
          stream.getTracks = () =>
            [{ stop: () => estado.paradas++ }] as unknown as MediaStreamTrack[]
          return stream
        },
      },
    })
  })
  await preparar(page)
  expect(
    await page.evaluate(
      () => (window as unknown as { pruebaCamara: { permisos: number } }).pruebaCamara.permisos,
    ),
  ).toBe(0)
  await page.getByRole('button', { name: /^Identificar carta en posición 1:/ }).click()
  expect(
    await page.evaluate(
      () => (window as unknown as { pruebaCamara: { permisos: number } }).pruebaCamara.permisos,
    ),
  ).toBe(0)
  await page.getByRole('dialog').getByRole('button', { name: 'Activar cámara' }).click()
  await expect(
    page.getByRole('dialog').getByRole('button', { name: 'Capturar carta' }),
  ).toBeVisible()
  await page.getByRole('dialog').getByRole('button', { name: 'Cerrar', exact: true }).click()
  expect(
    await page.evaluate(
      () => (window as unknown as { pruebaCamara: { paradas: number } }).pruebaCamara.paradas,
    ),
  ).toBe(1)
})
test('la tirada física completa también funciona offline', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await expect
    .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
    .toBe(true)
  await context.setOffline(true)
  await preparar(page)
  for (let i = 0; i < 3; i++) await elegir(page, i + 1, i)
  await page.getByRole('button', { name: 'Ver interpretación', exact: true }).click()
  await expect(page.locator('.interpretation')).toBeVisible()
  await page.locator('.bottom-nav').getByRole('link', { name: 'Historial' }).click()
  await page.reload()
  await expect(page.locator('.history-card')).toHaveCount(1)
})
