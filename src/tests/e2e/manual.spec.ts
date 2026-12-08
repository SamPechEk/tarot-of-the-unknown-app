import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { cartaPorId, descripcionesModo, enfoquesInterpretacion } from '../../data/types'

const rutas = [
  '/',
  '/guia',
  '/tiradas',
  '/escanear',
  '/historial',
  '/aprende',
  '/creditos',
  '/manual',
]
const capitulos = [
  'bienvenida',
  'primeros-pasos',
  'inicio',
  'guia',
  'tiradas',
  'escanear',
  'otro-mazo',
  'interpretacion',
  'historial',
  'aprende-creditos',
  'sin-conexion',
  'privacidad',
  'preguntas-frecuentes',
  'glosario',
]

test('Manual: ruta directa, mapa completo, anclas con foco e imágenes del dataset', async ({
  page,
}) => {
  await page.goto('/manual')
  await expect(page).toHaveTitle('Manual · Tarot of the Unknown')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Un mapa paraandar el Bosque.')
  const enlaces = page.locator('.manual-map ol a')
  expect(await enlaces.evaluateAll((els) => els.map((e) => e.getAttribute('href')))).toEqual(
    capitulos.map((c) => `#${c}`),
  )
  await expect(page.locator('.manual-chapter')).toHaveCount(14)
  const textoLectora = await page
    .locator('.manual')
    .evaluate((manual) =>
      [
        (manual as HTMLElement).innerText,
        ...Array.from(manual.querySelectorAll('[alt],[aria-label],[title]'), (el) =>
          ['alt', 'aria-label', 'title'].map((a) => el.getAttribute(a) || '').join(' '),
        ),
      ].join(' '),
    )
  const sinAcentos = textoLectora.normalize('NFD').replace(/\p{M}/gu, '')
  const jerga =
    /(?<![\p{L}\p{N}_])(?:servidor(?:es)?|proxy|\.env|claves?|api|endpoints?|modelos?|fisher\s*[-–—]\s*yates|pwa|localstorage|caches?|https|npm|base\s+de\s+datos|desarrollo\s+local|compilacion(?:es)?|tokens?|json|cliente\s*\/\s*servidor)(?![\p{L}\p{N}_])/giu
  expect(sinAcentos.match(jerga) || []).toEqual([])
  await expect(page.locator('#escanear')).toContainText(
    'La identificación automática es una sugerencia. Confirma siempre tu carta antes de interpretarla.',
  )
  await expect(page.locator('#escanear .manual-prose ol').first()).toHaveCSS(
    'list-style-type',
    'decimal',
  )
  for (const [i, id] of capitulos.entries()) {
    await enlaces.nth(i).click()
    await expect(page.locator(`#${id}`)).toBeFocused()
    const ilustracion = page.locator(`#${id} .manual-chapter-header img`)
    const src = await ilustracion.getAttribute('src')
    const carta = cartaPorId(src!.split('/').at(-1)!.replace('.jpg', ''))
    expect(carta).toBeTruthy()
    await expect(page.locator(`#${id} .manual-chapter-header figcaption`)).toHaveText(carta.nombre)
    expect(
      await ilustracion.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0),
    ).toBe(true)
  }
  await page.locator('#glosario .manual-back').click()
  await expect(page.locator('#mapa')).toBeFocused()
  await page.goto('/manual#privacidad')
  await expect(page.locator('#privacidad')).toBeFocused()
})

test('Manual: accesos desde Aprende y pie de todas las rutas conservan autoría y Créditos', async ({
  page,
}) => {
  for (const ruta of rutas) {
    await page.goto(ruta)
    await expect(page.locator('footer')).toContainText('Hecho por Samuel Pech Ek')
    await expect(page.locator('footer a[href="https://github.com/SamPechEk"]')).toHaveAttribute(
      'rel',
      'noreferrer',
    )
    await expect(page.locator('footer a[href="/creditos"]')).toBeVisible()
    await page.locator('footer a[href="/manual"]').click()
    await expect(page).toHaveURL(/\/manual$/)
    await expect(page.locator('.manual')).toBeVisible()
  }
  await page.goto('/aprende')
  await page.getByRole('link', { name: 'Manual de la app' }).click()
  await expect(page).toHaveURL(/\/manual$/)
})

for (const width of [360, 430])
  test(`Manual: lectura, AA, objetivos táctiles y barra inferior en ambos temas a ${width}px`, async ({
    page,
  }, info) => {
    test.setTimeout(90000)
    await page.setViewportSize({ width, height: 900 })
    for (const tema of ['dark', 'light']) {
      await page.goto('/manual')
      await page.evaluate((t) => localStorage.setItem('totu:v1:tema', JSON.stringify(t)), tema)
      await page.reload()
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
      const pequenos = await page
        .locator('.manual a, .manual button, .footer a')
        .evaluateAll((els) =>
          els
            .filter((e) => {
              const r = e.getBoundingClientRect()
              return r.width > 0 && r.height > 0 && (r.width < 43.9 || r.height < 43.9)
            })
            .map((e) => e.textContent),
        )
      expect(pequenos).toEqual([])
      const axe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      expect(
        axe.violations.map((v) => ({ id: v.id, nodos: v.nodes.map((n) => n.target) })),
      ).toEqual([])
      await page.screenshot({
        path: info.outputPath(`manual-${width}-${tema}.png`),
        fullPage: true,
      })
      await page.locator('#sin-conexion').scrollIntoViewIfNeeded()
      await page
        .getByRole('navigation', { name: 'Navegación principal' })
        .getByRole('link', { name: 'Guía', exact: true })
        .click()
      await expect(page).toHaveURL(/\/guia$/)
    }
  })

test('Manual: primera visita directa sin red conserva capítulos, anclas e ilustraciones tras descarga del mazo', async ({
  page,
  context,
}) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await expect
    .poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller)))
    .toBe(true)
  // Shell precargado e ilustraciones descargadas en reposo, sin visitar el manual.
  await expect
    .poll(
      () => page.evaluate(async () => (await (await caches.open('totu-cartas-v1')).keys()).length),
      { timeout: 45000 },
    )
    .toBe(78)
  await context.setOffline(true)
  await page.goto('/manual#escanear')
  await expect(page.locator('#escanear')).toBeFocused()
  await expect(page.locator('.offline-note')).toBeVisible()
  await expect(page.locator('.manual-chapter')).toHaveCount(14)
  expect(
    await page
      .locator('.manual img')
      .evaluateAll((imgs) =>
        imgs.every(
          (img) => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0,
        ),
      ),
  ).toBe(true)
  await page.locator('#escanear .manual-back').click()
  await page.locator('.manual-map a[href="#glosario"]').click()
  await expect(page.locator('#glosario')).toBeFocused()
  await page.reload()
  await expect(page.locator('#glosario')).toBeFocused()
  await expect(page.locator('#glosario')).toContainText('Arcanos Menores')
})

test('Manual: impresión A4 completa, sin barras superpuestas, con saltos y protección de títulos', async ({
  page,
}, info) => {
  await page.goto('/manual')
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => Promise.all(Array.from(document.images, (img) => img.decode())))
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'light')
  await expect(page.locator('.topbar')).toBeHidden()
  await expect(page.locator('.bottom-nav')).toBeHidden()
  await expect(page.locator('.manual-tools')).toBeHidden()
  const reglas = await page.locator('.manual-chapter').evaluateAll((els) =>
    els.map((el) => ({
      salto: getComputedStyle(el).breakBefore,
      cabecera: getComputedStyle(el.querySelector('header')!).breakInside,
      titulo: getComputedStyle(el.querySelector('header')!).breakAfter,
      desborda: el.scrollWidth > el.clientWidth,
    })),
  )
  expect(reglas).toEqual(
    capitulos.map(() => ({ salto: 'page', cabecera: 'avoid', titulo: 'avoid', desborda: false })),
  )
  const pdf = await page.pdf({
    path: info.outputPath('manual.pdf'),
    preferCSSPageSize: true,
    printBackground: true,
    tagged: true,
  })
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-')
  await info.attach('Manual imprimible', { body: pdf, contentType: 'application/pdf' })
})

test('Manual: contraste de los pasos con pantallas reales de Inicio, Guía, Tiradas, Escanear, Historial y Aprende', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Descubrir mi carta' }).click()
  await page.getByRole('button', { name: 'Ver ficha completa' }).click()
  await expect(page.getByRole('button', { name: 'Girar 180°' })).toBeVisible()
  await page.getByRole('button', { name: 'Cerrar', exact: true }).click()
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem('totu:v1:historial') || '[]')),
  ).toEqual([])
  await page.goto('/guia')
  await page.getByRole('searchbox').fill('MAGo')
  await expect(page.locator('.gallery-card')).toHaveCount(1)
  await expect(
    page.getByRole('group', { name: 'Filtrar por palo' }).getByRole('button'),
  ).toHaveCount(6)
  await page.goto('/tiradas')
  await expect(page.locator('.spread-types button')).toHaveCount(4)
  await expect(page.getByRole('button', { name: 'Usar mi mazo físico', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Barajar y comenzar', exact: true }).click()
  await page.getByRole('button', { name: 'Revelar todas', exact: true }).click()
  for (const e of enfoquesInterpretacion) {
    await page
      .getByRole('group', { name: 'Enfoque de interpretación', exact: true })
      .getByRole('button', { name: e.label, exact: true })
      .click()
    await expect(page.locator('.offline-mode-description')).toHaveText(descripcionesModo[e.value])
  }
  await page.goto('/escanear')
  await expect(page.getByRole('button', { name: 'Activar cámara', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Subir foto', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Otro mazo (IA)', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Selección manual', exact: true }).click()
  await page.getByRole('searchbox').fill('El Loco')
  await page.getByRole('button', { name: new RegExp('El Loco') }).click()
  await page.getByRole('button', { name: 'Confirmar e interpretar', exact: true }).click()
  await page.goto('/historial')
  await expect(page.getByRole('heading', { name: 'Carta escaneada', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Vaciar historial', exact: true })).toBeVisible()
  await page.goto('/aprende')
  await expect(page.locator('.lessons details')).toHaveCount(6)
  await page.getByRole('link', { name: 'Créditos y atribuciones', exact: true }).first().click()
  await expect(
    page.getByRole('heading', { name: 'Imágenes y significados base', exact: true }),
  ).toBeVisible()
})
