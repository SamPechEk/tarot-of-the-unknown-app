import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import sharp from 'sharp'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'

const referencias = [
  ['arcanos-mayores-1', 'Arcanos Mayores (0–X)'],
  ['arcanos-mayores-2', 'Arcanos Mayores (XI–XXI)'],
  ['copas', 'Copas'],
  ['hachas', 'Hachas'],
  ['pentaculos', 'Pentáculos'],
  ['bastos', 'Bastos'],
] as const
const extras = [...referencias.map(([f]) => f), 'gracias', 'artista'].map(
  (f) => `/images/extras/extras-${f}.jpg`,
)
const iconos = [
  ['apple-touch-icon.png', 180, '2bd4b10d14559d0c3f21267b1409c97bd28957eac7dc0cec032d7bb82d47b40d'],
  ['icon-192.png', 192, 'e37b4046eb5b15c47d756152814c3f5e160083bcc9162c34fdbafc3b7d36b219'],
  ['icon-512.png', 512, '6bd2c092dfc7ddfe2e2267f25003a0a645274ae4339ccb7e9a825c64969ae4f3'],
  [
    'icon-maskable-512.png',
    512,
    'f46570f0a68e9585a1c2e22059145d08b79cdab7fab499d917eb143d696eaa09',
  ],
] as const
const recursos = [
  '/images/reverso-carta.jpg',
  '/images/portada-caja.jpg',
  '/images/og-portada.jpg',
  ...extras,
  ...iconos.map(([f]) => `/icons/${f}`),
]
async function imagenLista(page: Page) {
  const imagen = page.locator('.image-viewer-stage > img')
  await expect(imagen).toBeVisible()
  await expect
    .poll(() => imagen.evaluate((i) => (i as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0)
  await expect(page.getByRole('button', { name: 'Ampliar imagen', exact: true })).toBeEnabled()
}
test('recursos originales, iconos conservados tras build, manifiesto y portada social', async ({
  page,
  request,
}) => {
  for (const path of recursos) {
    const res = await request.get(path)
    expect(res.status(), path).toBe(200)
    expect(res.headers()['content-type']).toContain(
      path.endsWith('.png') ? 'image/png' : 'image/jpeg',
    )
    expect((await sharp(await res.body()).metadata()).width).toBeGreaterThan(100)
  }
  for (const [f, size, sha] of iconos) {
    const b = await (await request.get(`/icons/${f}`)).body()
    expect(createHash('sha256').update(b).digest('hex'), f).toBe(sha)
    expect(await sharp(b).metadata()).toMatchObject({ width: size, height: size })
  }
  expect(
    await sharp(await (await request.get('/images/og-portada.jpg')).body()).metadata(),
  ).toMatchObject({ width: 1200, height: 630 })
  const manifest = await (await request.get('/manifest.webmanifest')).json()
  expect(manifest).toMatchObject({
    name: 'Tarot of the Unknown',
    short_name: 'Lo Desconocido',
    theme_color: '#101f19',
    background_color: '#101f19',
  })
  expect(manifest.icons.find((i: { purpose: string }) => i.purpose === 'maskable').src).toBe(
    '/icons/icon-maskable-512.png',
  )
  const sw = await readFile('dist/sw.js', 'utf8')
  for (const path of [
    '/images/reverso-carta.jpg',
    '/images/portada-caja.jpg',
    ...iconos.map(([f]) => `/icons/${f}`),
  ])
    expect(sw).toContain(path.slice(1))
  for (const path of [...extras, '/images/og-portada.jpg']) expect(sw).not.toContain(path.slice(1))
  await page.goto('/')
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    'Tarot of the Unknown',
  )
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    'content',
    '/images/og-portada.jpg',
  )
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute(
    'content',
    '/images/og-portada.jpg',
  )
  await expect(page.locator('.collection-box img')).toHaveAttribute(
    'src',
    '/images/portada-caja.jpg',
  )
  await expect(page.locator('.collection-box figcaption')).toHaveText('La caja del mazo físico')
})

test('reverso real en Inicio y tiradas digitales sin alterar el giro ni exponer el frente', async ({
  page,
}) => {
  await page.goto('/')
  const diario = page.locator('.daily-card-wrap')
  await expect(diario.locator('.card-back img')).toHaveAttribute('src', '/images/reverso-carta.jpg')
  await expect(diario.locator('.card-front')).toHaveAttribute('aria-hidden', 'true')
  expect(
    await diario.locator('.card-flipper').evaluate((el) => getComputedStyle(el).transitionDuration),
  ).toBe('0.95s')
  await diario.getByRole('button', { name: 'Revelar carta', exact: true }).click()
  await expect(diario.locator('.card-front')).toHaveAttribute('aria-hidden', 'false')
  await expect(diario.locator('.card-flipper')).toHaveClass(/revealed/)
  for (const [tipo, n] of [
    ['Carta del día', 1],
    ['Pasado · Presente · Futuro', 3],
    ['Cruz Celta', 10],
    ['Tirada libre', 1],
  ] as const) {
    await page.goto('/tiradas')
    await page.locator('.spread-types button').filter({ hasText: tipo }).click()
    await page
      .getByRole('button', {
        name: tipo === 'Tirada libre' ? 'Sacar una carta' : 'Barajar y comenzar',
        exact: true,
      })
      .click()
    await expect(page.locator('.spread-grid .card-back img')).toHaveCount(n)
    for (const img of await page.locator('.spread-grid .card-back img').all())
      await expect(img).toHaveAttribute('src', '/images/reverso-carta.jpg')
  }
})

test('las ranuras físicas usan la foto del reverso sin activar el identificador', async ({
  page,
}) => {
  await page.goto('/tiradas')
  await page.getByRole('button', { name: 'Usar mi mazo físico', exact: true }).click()
  await page
    .locator('.spread-types button')
    .filter({ hasText: 'Pasado · Presente · Futuro' })
    .click()
  await page.getByRole('button', { name: 'Preparar mi tirada', exact: true }).click()
  await expect(page.locator('.empty-slot > img')).toHaveCount(3)
  for (const img of await page.locator('.empty-slot > img').all())
    await expect(img).toHaveAttribute('src', '/images/reverso-carta.jpg')
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

for (const width of [360, 430])
  test(`las seis referencias abren a pantalla completa, amplían y restauran foco y posición en ${width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/guia')
    await page
      .getByRole('link', { name: 'Consulta las tarjetas de referencia del mazo en Aprende' })
      .click()
    await expect(page).toHaveURL(/\/aprende#referencia-rapida$/)
    await expect(
      page.getByRole('heading', { name: 'Referencia rápida del mazo', exact: true }),
    ).toBeFocused()
    await expect(page.locator('.reference-gallery .extra-card-title')).toHaveText(
      referencias.map(([, t]) => t),
    )
    for (const [i, [f, t]] of referencias.entries()) {
      const boton = page.getByRole('button', {
        name: `Ampliar ${t} Toca para ampliar`,
        exact: true,
      })
      await boton.scrollIntoViewIfNeeded()
      const antes = await page.evaluate(() => scrollY)
      await boton.click()
      const dialog = page.getByRole('dialog', { name: t, exact: true })
      await imagenLista(page)
      await expect(dialog.locator('.image-viewer-stage > img')).toHaveAttribute(
        'src',
        `/images/extras/extras-${f}.jpg`,
      )
      const caja = await dialog.boundingBox()
      expect(caja!.width).toBe(width)
      expect(caja!.height).toBe(900)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
      if (i === 0) {
        expect(
          (
            await new AxeBuilder({ page })
              .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
              .analyze()
          ).violations,
        ).toEqual([])
        await page.screenshot({ path: info.outputPath(`visor-${width}.png`) })
        await page.getByRole('button', { name: 'Ampliar imagen', exact: true }).click()
        const zona = dialog.locator('.image-viewer-stage')
        expect(await zona.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true)
        await zona.evaluate((el) => el.scrollTo(150, 250))
        const cerrar = await dialog
          .getByRole('button', { name: 'Cerrar', exact: true })
          .boundingBox()
        expect(cerrar!.y).toBeGreaterThanOrEqual(0)
        expect(cerrar!.y + cerrar!.height).toBeLessThan(900)
        await page.getByRole('button', { name: 'Ver imagen completa', exact: true }).click()
      }
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)
      await expect(boton).toBeFocused()
      expect(Math.abs((await page.evaluate(() => scrollY)) - antes)).toBeLessThan(3)
    }
  })

test('Créditos muestra las dos tarjetas adicionales con el mismo visor y sitio del artista', async ({
  page,
}) => {
  await page.goto('/creditos')
  for (const titulo of ['Agradecimiento a la comunidad', 'Sobre el artista: Chris Smith']) {
    await page
      .getByRole('button', { name: `Ampliar ${titulo} Toca para ampliar`, exact: true })
      .click()
    await imagenLista(page)
    await page
      .getByRole('dialog', { name: titulo, exact: true })
      .getByRole('button', { name: 'Cerrar', exact: true })
      .click()
    await expect(
      page.getByRole('button', { name: `Ampliar ${titulo} Toca para ampliar`, exact: true }),
    ).toBeFocused()
  }
  await expect(
    page.getByRole('link', { name: 'Sitio de Chris Smith en Quarter Press', exact: true }),
  ).toHaveAttribute('href', 'https://www.quarterpress.com')
  await expect(page.locator('footer')).toContainText('Hecho por Samuel Pech Ek')
})

test('recursos esenciales y extras visitados funcionan sin conexión', async ({ page, context }) => {
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  // Los extras entran en la caché acotada cuando se consultan, no al instalar.
  await page.evaluate(async (paths) => {
    for (const p of paths) await (await fetch(p)).blob()
  }, recursos)
  await context.setOffline(true)
  const estados = await page.evaluate(
    async (paths) =>
      await Promise.all(paths.map(async (p) => ({ path: p, status: (await fetch(p)).status }))),
    recursos,
  )
  expect(estados.every((e) => e.status === 200)).toBe(true)
  await expect
    .poll(() =>
      page
        .locator('.card-back img')
        .first()
        .evaluate((i) => (i as HTMLImageElement).naturalWidth),
    )
    .toBe(800)
  await page.goto('/aprende#referencia-rapida')
  for (const [, t] of referencias) {
    await page.getByRole('button', { name: `Ampliar ${t} Toca para ampliar`, exact: true }).click()
    await imagenLista(page)
    await page.getByRole('button', { name: 'Cerrar', exact: true }).click()
  }
  await page.goto('/creditos')
  for (const t of ['Agradecimiento a la comunidad', 'Sobre el artista: Chris Smith']) {
    await page.getByRole('button', { name: `Ampliar ${t} Toca para ampliar`, exact: true }).click()
    await imagenLista(page)
    await page.getByRole('button', { name: 'Cerrar', exact: true }).click()
  }
})

test.describe('error de imagen', () => {
  test.use({ serviceWorkers: 'block' })
  test('el visor permite reintentar y cerrar si una foto no carga', async ({ page }) => {
    await page.route('**/images/extras/extras-copas.jpg', (route) => route.abort())
    await page.goto('/aprende')
    await page.getByRole('button', { name: 'Ampliar Copas Toca para ampliar', exact: true }).click()
    await expect(
      page.getByText('No pudimos abrir esta imagen. Puedes intentarlo otra vez.', { exact: true }),
    ).toBeVisible()
    await page.unroute('**/images/extras/extras-copas.jpg')
    await page.getByRole('button', { name: 'Reintentar', exact: true }).click()
    await imagenLista(page)
    await page.getByRole('button', { name: 'Cerrar', exact: true }).click()
    await expect(
      page.getByRole('button', { name: 'Ampliar Copas Toca para ampliar', exact: true }),
    ).toBeFocused()
  })
})
