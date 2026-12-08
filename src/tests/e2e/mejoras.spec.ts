import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
import { archivoCaso } from '../../../scripts/scanner-casos'
const cartas = JSON.parse(readFileSync('src/data/cartas.json', 'utf8')).cartas as {
  id: string
  nombre: string
}[]
const historial = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('totu:v1:historial') || '[]'))
async function elegir(page: Page, i: number, abierta = false) {
  if (!abierta) await page.getByRole('button', { name: 'Añadir carta', exact: true }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: 'Selección manual', exact: true }).click()
  await dialog.getByRole('searchbox').fill(cartas[i].nombre)
  await dialog.getByRole('button', { name: new RegExp(`${cartas[i].nombre}`) }).click()
  await dialog.getByRole('button', { name: 'Asignar a esta posición', exact: true }).click()
}
for (const fisico of [false, true])
  for (const width of [360, 430])
    test(`ampliar libre ${fisico ? 'física' : 'digital'} de dos a tres y diez conserva entrada y fecha en ${width}px`, async ({
      page,
    }) => {
      test.setTimeout(120000)
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/tiradas')
      await page
        .getByRole('button', {
          name: fisico ? 'Usar mi mazo físico' : 'Barajar en la app',
          exact: true,
        })
        .click()
      await page.locator('.spread-types button').filter({ hasText: 'Tirada libre' }).click()
      await page.getByRole('textbox', { name: /Tu pregunta/ }).fill('Mi historia que sigue')
      await page
        .getByRole('button', {
          name: fisico ? 'Preparar mi tirada' : 'Sacar una carta',
          exact: true,
        })
        .click()
      if (fisico) {
        await elegir(page, 0)
        await elegir(page, 1)
      } else {
        await expect(page.locator('.free-count')).toContainText('1 carta')
        await page.getByRole('button', { name: 'Sacar una carta', exact: true }).click()
        await expect(page.locator('.free-count')).toContainText('2 cartas')
      }
      await page
        .getByRole('button', {
          name: fisico ? 'Ver interpretación' : 'Terminar lectura',
          exact: true,
        })
        .click()
      const original = (await historial(page))[0]
      expect(original.cartas).toHaveLength(2)
      await page.route('**/api/interpretar', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ texto: 'Respuesta de dos cartas', modelo: 'simulado' }),
        }),
      )
      await page.getByRole('button', { name: 'Interpretar con IA', exact: true }).click()
      await expect(page.locator('.ai-result')).toBeVisible()
      await page.getByRole('button', { name: 'Añadir otra carta', exact: true }).click()
      if (!fisico && width === 360) {
        await page.getByRole('button', { name: 'Abandonar tirada', exact: true }).click()
        await page
          .getByRole('dialog')
          .getByRole('button', { name: 'Descartar tirada', exact: true })
          .click()
        await expect(page.locator('.ai-result')).toContainText('Respuesta de dos cartas')
        expect((await historial(page))[0].cartas).toHaveLength(2)
        await page.getByRole('button', { name: 'Añadir otra carta', exact: true }).click()
      }
      if (fisico) {
        await expect(page.getByRole('dialog')).toHaveAccessibleName('Identificar · Carta 3')
        await elegir(page, 2, true)
      } else {
        await expect(page.locator('.free-sequence .spread-card')).toHaveCount(2)
        await page.getByRole('button', { name: 'Sacar una carta', exact: true }).click()
        await expect(page.locator('.free-count')).toContainText('3 cartas')
      }
      expect((await historial(page))[0].cartas).toHaveLength(2)
      await page
        .getByRole('button', {
          name: fisico ? 'Ver interpretación' : 'Terminar lectura',
          exact: true,
        })
        .click()
      const nuevas = await historial(page)
      expect(nuevas).toHaveLength(1)
      expect(nuevas[0]).toMatchObject({
        id: original.id,
        fechaISO: original.fechaISO,
        pregunta: original.pregunta,
      })
      expect(nuevas[0].cartas).toHaveLength(3)
      expect(nuevas[0].ia).toEqual({})
      await expect(page.locator('.reading-meaning')).toHaveCount(3)
      await page.locator('.bottom-nav').getByRole('link', { name: 'Historial' }).click()
      await page.locator('.history-open').click()
      await expect(
        page
          .getByRole('dialog')
          .getByRole('heading', { name: 'Tirada libre (3 cartas)', exact: true }),
      ).toBeVisible()
      await page.getByRole('button', { name: 'Añadir otra carta', exact: true }).click()
      if (fisico) for (let i = 3; i < 10; i++) await elegir(page, i, i === 3)
      else
        for (let i = 4; i <= 10; i++) {
          await page.getByRole('button', { name: 'Sacar una carta', exact: true }).click()
          await expect(page.locator('.free-count')).toContainText(`${i} cartas`)
        }
      await page
        .getByRole('button', {
          name: fisico ? 'Ver interpretación' : 'Terminar lectura',
          exact: true,
        })
        .click()
      await expect(
        page.getByRole('button', { name: 'Añadir otra carta', exact: true }),
      ).toBeDisabled()
      await expect(
        page
          .getByRole('dialog')
          .getByRole('heading', { name: 'Tirada libre (10 cartas)', exact: true }),
      ).toBeVisible()
      await expect(
        page.getByText('Has sacado las 10 cartas: es momento de cerrar la lectura', {
          exact: true,
        }),
      ).toBeVisible()
      expect((await historial(page))[0]).toMatchObject({
        id: original.id,
        fechaISO: original.fechaISO,
      })
      expect((await historial(page))[0].cartas).toHaveLength(10)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
    })

test('Créditos accesibles desde el pie y Aprende, con las URLs de atribución', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 })
  await page.goto('/aprende')
  await page.locator('.attribution').getByRole('link', { name: 'Créditos y atribuciones' }).click()
  await expect(page).toHaveURL(/\/creditos$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Créditos')
  const links = page.locator('.credits-list a')
  expect(await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')))).toEqual([
    'https://quarterpress.com/',
    'https://www.quarterpress.com',
    'https://elvitarot.com/blog/tarot-of-the-unknown-card-meanings',
    'https://elvitarot.com/decks/tarot/tarot-of-the-unknown',
    'https://github.com/SamPechEk',
  ])
  for (const a of await links.all()) {
    await expect(a).toHaveAttribute('target', '_blank')
    await expect(a).toHaveAttribute('rel', 'noreferrer')
  }
  await expect(page.getByText(/9781952730122/)).toBeVisible()
  await expect(page.getByText(/App no oficial, sin afiliación/)).toBeVisible()
  await page.goto('/tiradas')
  await page.locator('.footer-credits').click()
  await expect(page).toHaveURL(/\/creditos$/)
  await expect(page.locator('footer')).toContainText('Hecho por Samuel Pech Ek')
})

async function camaraControlada(page: Page, oscura = false) {
  await page.addInitScript(
    ({ id, oscura }) => {
      const estado = {
        permisos: 0,
        paradas: 0,
        vibraciones: [] as number[],
        flashes: 0,
        pintar: async (_id: string) => {},
      }
      Object.assign(window, { pruebaCamara: estado })
      Object.defineProperty(navigator, 'vibrate', {
        value: (n: number) => {
          estado.vibraciones.push(n)
          return true
        },
        configurable: true,
      })
      const canvas = document.createElement('canvas')
      canvas.width = 1280
      canvas.height = 720
      const ctx = canvas.getContext('2d')!
      estado.pintar = async (cartaId: string) => {
        const img = new Image()
        if (!oscura) {
          img.src = `/cartas/${cartaId}.jpg`
          await img.decode()
        }
        ctx.fillStyle = oscura ? '#080808' : '#253328'
        ctx.fillRect(0, 0, 1280, 720)
        if (!oscura) {
          ctx.drawImage(img, 476, 72, 329, 576)
        }
      }
      Object.defineProperty(navigator, 'mediaDevices', {
        value: {
          getUserMedia: async () => {
            estado.permisos++
            await estado.pintar(id)
            const stream = canvas.captureStream(30)
            for (const track of stream.getTracks()) {
              const stop = track.stop.bind(track)
              track.stop = () => {
                estado.paradas++
                stop()
              }
            }
            return stream
          },
        },
        configurable: true,
      })
      new MutationObserver((ms) => {
        for (const m of ms)
          if (m.target instanceof HTMLElement && m.target.classList.contains('camera-flash'))
            estado.flashes++
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] })
      const scroll = Element.prototype.scrollIntoView
      Object.assign(window, { desplazamientos: [] as { behavior?: string; clase: string }[] })
      Element.prototype.scrollIntoView = function (opts) {
        ;(window as unknown as { desplazamientos: unknown[] }).desplazamientos.push({
          behavior: typeof opts === 'object' ? opts.behavior : undefined,
          clase: this.className,
        })
        scroll.call(this, opts)
      }
    },
    { id: cartas[0].id, oscura },
  )
}
type EstadoCamara = {
  permisos: number
  paradas: number
  vibraciones: number[]
  flashes: number
  pintar: (id: string) => Promise<void>
}
const estado = (page: Page) =>
  page.evaluate(() => (window as unknown as { pruebaCamara: EstadoCamara }).pruebaCamara)

test('cámara automática: guía, estabilidad, vista previa, reintento, foco suave y mismo stream', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 360, height: 900 })
  await camaraControlada(page)
  await page.goto('/escanear')
  expect((await estado(page)).permisos).toBe(0)
  await page.getByRole('button', { name: 'Activar cámara', exact: true }).click()
  await expect(page.getByRole('img', { name: 'Guía de encuadre de la carta' })).toBeVisible()
  const marco = (await page.locator('.camera-frame').boundingBox())!
  expect(marco.width / marco.height).toBeCloseTo(72 / 126, 2)
  await expect
    .poll(() =>
      page.getByRole('progressbar', { name: 'Estabilidad de la carta' }).getAttribute('value'),
    )
    .not.toBe('0')
  await expect(page.getByAltText('Foto tomada de tu carta')).toBeVisible()
  expect((await estado(page)).vibraciones).toContain(30)
  expect((await estado(page)).flashes).toBeGreaterThan(0)
  expect((await estado(page)).paradas).toBe(0)
  await page.getByRole('switch', { name: /Captura automática/ }).uncheck()
  await page.getByRole('button', { name: 'Volver a tomar', exact: true }).click()
  await page.getByRole('button', { name: 'Capturar foto', exact: true }).click()
  await page.getByRole('button', { name: 'Usar esta foto', exact: true }).click()
  await expect(page.locator('.candidates-grid button')).toHaveCount(3)
  await expect(page.locator('.scanner-results')).toBeFocused()
  expect(
    await page.evaluate(() =>
      (
        window as unknown as { desplazamientos: { behavior: string; clase: string }[] }
      ).desplazamientos.some((d) => d.clase === 'scanner-results' && d.behavior === 'smooth'),
    ),
  ).toBe(true)
  await page.getByRole('button', { name: 'Ninguna es mi carta', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Capturar foto', exact: true })).toBeVisible()
  expect((await estado(page)).permisos).toBe(1)
  await page.getByRole('button', { name: 'Capturar foto', exact: true }).click()
  await page.getByRole('button', { name: 'Usar esta foto', exact: true }).click()
  await expect(page.locator('.candidates-grid button')).toHaveCount(3)
  expect(
    (
      await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    ).violations.map((v) => v.id),
  ).toEqual([])
  await page.screenshot({ path: 'test-results/scanner-candidatas-360.png', fullPage: true })
  await info.attach('Candidatas visibles', {
    path: 'test-results/scanner-candidatas-360.png',
    contentType: 'image/png',
  })
  await page.locator('.candidates-grid button').first().click()
  await page.getByRole('button', { name: 'Confirmar e interpretar', exact: true }).click()
  await expect.poll(async () => (await estado(page)).paradas).toBe(1)
})

test('captura manual sin auto, preferencia persistente y aviso de foto oscura', async ({
  page,
}) => {
  await camaraControlada(page, true)
  await page.goto('/escanear')
  await page.getByRole('switch', { name: /Captura automática/ }).uncheck()
  await page.reload()
  await expect(page.getByRole('switch', { name: /Captura automática/ })).not.toBeChecked()
  await page.getByRole('button', { name: 'Activar cámara', exact: true }).click()
  await page.waitForTimeout(1400)
  await expect(page.getByAltText('Foto tomada de tu carta')).toHaveCount(0)
  await page.getByRole('button', { name: 'Capturar foto', exact: true }).click()
  await expect(
    page.getByText('Se ve oscura o borrosa, intenta con más luz', { exact: true }),
  ).toBeVisible()
  await page.getByRole('button', { name: 'Analizarla de todos modos', exact: true }).click()
  await expect(
    page.getByText('No logré identificarla con seguridad', { exact: true }),
  ).toBeVisible()
  await expect(page.locator('.candidates-grid button')).toHaveCount(0)
  await page.getByRole('button', { name: 'Volver a escanear', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Capturar foto', exact: true })).toBeVisible()
  expect((await estado(page)).permisos).toBe(1)
})

test('la misma cámara sigue abierta entre posiciones y cerrar el diálogo la detiene', async ({
  page,
}) => {
  await camaraControlada(page)
  await page.goto('/tiradas')
  await page.getByRole('button', { name: 'Usar mi mazo físico', exact: true }).click()
  await page.getByRole('button', { name: 'Preparar mi tirada', exact: true }).click()
  await page.getByRole('button', { name: /^Identificar carta en posición 1:/ }).click()
  await page.getByRole('switch', { name: /Captura automática/ }).uncheck()
  await page.getByRole('button', { name: 'Activar cámara', exact: true }).click()
  await page.getByRole('button', { name: 'Capturar foto', exact: true }).click()
  await page.getByRole('button', { name: 'Usar esta foto', exact: true }).click()
  await page.locator('.candidates-grid button').first().click()
  await page.getByRole('button', { name: 'Asignar a esta posición', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Identificar · 2. Presente')
  await expect(page.locator('.physical-step')).toBeFocused()
  expect((await estado(page)).permisos).toBe(1)
  expect((await estado(page)).paradas).toBe(0)
  await page.evaluate(
    (id) => (window as unknown as { pruebaCamara: EstadoCamara }).pruebaCamara.pintar(id),
    cartas[1].id,
  )
  await page.waitForTimeout(200)
  await page.getByRole('button', { name: 'Capturar foto', exact: true }).click()
  await page.getByRole('button', { name: /^(Usar esta foto|Analizarla de todos modos)$/ }).click()
  await expect(page.locator('.candidates-grid button').first()).toContainText(cartas[1].nombre)
  await page.getByRole('dialog').getByRole('button', { name: 'Cerrar', exact: true }).click()
  expect((await estado(page)).paradas).toBe(1)
})

test('reconoce ángulo, poca luz e invertida; una corrección personal mejora el siguiente escaneo', async ({
  page,
}) => {
  await page.goto('/escanear')
  for (const condicion of ['angulo', 'poca-luz'] as const) {
    await page.getByLabel('Subir foto de una carta').setInputFiles({
      name: `${condicion}.jpg`,
      mimeType: 'image/jpeg',
      buffer: await archivoCaso(cartas[0].id, condicion, true),
    })
    await expect(page.locator('.candidates-grid button').first()).toContainText(cartas[0].nombre)
    await page.getByRole('button', { name: 'Ninguna es mi carta', exact: true }).click()
  }
  await page.getByLabel('Subir foto de una carta').setInputFiles('public/cartas/T00_TheFool.jpg')
  await expect(page.locator('.candidates-grid button').first()).toContainText(cartas[0].nombre)
  await page.getByRole('button', { name: 'Prefiero elegir mi carta', exact: true }).click()
  await page.getByRole('searchbox').fill(cartas[1].nombre)
  await page.getByRole('button', { name: new RegExp(`${cartas[1].nombre}`) }).click()
  await page.getByRole('button', { name: 'Confirmar e interpretar', exact: true }).click()
  const personal = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('totu:v1:scanner-personales') || '[]'),
  )
  expect(personal).toHaveLength(1)
  expect(personal[0].cartaId).toBe(cartas[1].id)
  expect(JSON.stringify(personal)).not.toContain('data:')
  await page.goto('/escanear')
  await page.getByLabel('Subir foto de una carta').setInputFiles('public/cartas/T00_TheFool.jpg')
  await expect(page.locator('.candidates-grid button').first()).toContainText(cartas[1].nombre)
})
