import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import sharp from 'sharp'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { cartas, type Lectura, type TipoTirada } from '../../data/types'
import { posiciones, posicionLibre } from '../../lib/baraja'

const cortaControlada =
  'Puedes explorar lo que estas cartas sugieren sobre tu pregunta. Date espacio para mirar cómo se conectan antes de elegir tu siguiente paso.'
test.beforeEach(async ({ page }) => {
  await page.route('**/api/interpretar', (route) =>
    route.fulfill({
      json: { texto: cortaControlada, modelo: 'prueba-controlada', cached: false },
    }),
  )
})

function lectura(tipo: TipoTirada, n: number, pregunta = '', ia = false): Lectura {
  return {
    id: `compartir-${tipo}`,
    tipo,
    fechaISO: '2026-07-20T12:00:00.000Z',
    pregunta,
    origen: tipo === 'cruz_celta' ? 'fisico' : 'digital',
    cartas: cartas.slice(30, 30 + n).map((c, i) => ({
      cartaId: c.id,
      orientacion: i % 3 === 1 ? 'invertida' : 'derecho',
      posicion: tipo === 'libre' ? posicionLibre(i) : posiciones[tipo][i],
    })),
    ia: ia
      ? {
          clasica: {
            texto: `Párrafo inicial que nunca debe aparecer en la imagen.\n\n${cartas[30].al_derecho}`,
            modelo: 'prueba-controlada',
          },
        }
      : {},
  }
}
async function guardar(page: Page, l: Lectura) {
  await page.goto('/')
  await page.evaluate((l) => {
    localStorage.setItem('totu:v1:historial', JSON.stringify([l]))
    window.dispatchEvent(new Event('totu:storage'))
  }, l)
  await page.goto('/historial')
  await page.locator('.history-open').click()
}
async function prepararRegistro(page: Page) {
  await page.addInitScript(() => {
    const trazos: {
      tipo: string
      texto?: string
      x?: number
      y?: number
      izq?: number
      der?: number
      arriba?: number
      abajo?: number
      src?: string
      w?: number
      h?: number
      a?: number
      d?: number
    }[] = []
    Object.assign(window, { trazosCompartir: trazos })
    const escribir = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (t, x, y, max) {
      if (this.canvas.width === 1080 && this.canvas.height === 1350) {
        const m = this.measureText(t)
        trazos.push({
          tipo: 'texto',
          texto: t,
          x,
          y,
          izq: x - m.actualBoundingBoxLeft,
          der: x + m.actualBoundingBoxRight,
          arriba: y - m.actualBoundingBoxAscent,
          abajo: y + m.actualBoundingBoxDescent,
        })
      }
      if (max === undefined) escribir.call(this, t, x, y)
      else escribir.call(this, t, x, y, max)
    }
    const dibujar = CanvasRenderingContext2D.prototype.drawImage
    CanvasRenderingContext2D.prototype.drawImage = function (...args: unknown[]) {
      const img = args[0]
      if (
        this.canvas.width === 1080 &&
        this.canvas.height === 1350 &&
        img instanceof HTMLImageElement
      ) {
        const m = this.getTransform()
        trazos.push({
          tipo: 'imagen',
          src: img.src,
          x: m.e,
          y: m.f,
          w: Number(args[3]),
          h: Number(args[4]),
          a: m.a,
          d: m.d,
        })
      }
      // Se conserva el Canvas nativo: solo se observan sus llamadas.
      Reflect.apply(dibujar, this, args)
    }
  })
}
async function abrir(page: Page) {
  await page.getByRole('button', { name: 'Compartir lectura', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Comparte tu lectura', exact: true })
  await expect(dialog.locator('.share-image')).toBeVisible()
  return dialog
}

for (const caso of [
  { tipo: 'dia', n: 1, pregunta: '¿Qué necesito mirar hoy?', ia: false },
  { tipo: 'tres_cartas', n: 3, pregunta: '', ia: true },
  {
    tipo: 'cruz_celta',
    n: 10,
    pregunta: '¿Qué necesito comprender sobre este camino? '.repeat(8).slice(0, 300),
    ia: true,
  },
  { tipo: 'libre', n: 5, pregunta: '', ia: false },
  { tipo: 'escaneo', n: 1, pregunta: 'Una pausa para escuchar.', ia: false },
] as const)
  test(`imagen real 1080×1350: ${caso.tipo}, ${caso.n} cartas, pregunta ${!!caso.pregunta}, IA ${caso.ia}`, async ({
    page,
  }, info) => {
    await prepararRegistro(page)
    const l = lectura(caso.tipo, caso.n, caso.pregunta, caso.ia)
    await guardar(page, l)
    const dialog = await abrir(page)
    const descarga = page.waitForEvent('download')
    await dialog.getByRole('button', { name: 'Descargar imagen', exact: true }).click()
    const archivo = await descarga,
      png = await readFile((await archivo.path())!)
    expect(await sharp(png).metadata()).toMatchObject({ width: 1080, height: 1350, format: 'png' })
    await writeFile(info.outputPath('lectura.png'), png)
    await info.attach('PNG generado por la app', { body: png, contentType: 'image/png' })
    if (process.env.EVIDENCIA_COMPARTIR_DIR) {
      await mkdir(process.env.EVIDENCIA_COMPARTIR_DIR, { recursive: true })
      await writeFile(join(process.env.EVIDENCIA_COMPARTIR_DIR, `${caso.tipo}.png`), png)
    }
    const trazos = await page.evaluate(
      () =>
        (
          window as unknown as {
            trazosCompartir: {
              tipo: string
              texto?: string
              izq?: number
              der?: number
              arriba?: number
              abajo?: number
              src?: string
              x?: number
              y?: number
              w?: number
              h?: number
              a?: number
              d?: number
            }[]
          }
        ).trazosCompartir,
    )
    const textos = trazos.filter((t) => t.tipo === 'texto'),
      fotos = trazos.filter((t) => t.tipo === 'imagen')
    expect(fotos).toHaveLength(caso.n)
    for (const t of textos) {
      expect(t.izq).toBeGreaterThanOrEqual(25)
      expect(t.der).toBeLessThanOrEqual(1055)
      expect(t.arriba).toBeGreaterThanOrEqual(20)
      expect(t.abajo).toBeLessThanOrEqual(1320)
    }
    const escrito = textos.map((t) => t.texto).join(' ')
    expect(escrito).toContain('Tarot of the Unknown')
    expect(escrito.includes('Tu pregunta:')).toBe(!!caso.pregunta)
    expect(escrito.includes('Generada por IA')).toBe(true)
    expect(sinSaltos(escrito)).toContain(sinSaltos(cortaControlada))
    const marca = trazos.findIndex((t) => t.texto === 'Generada por IA')
    const primeraImagen = trazos.findIndex((t) => t.tipo === 'imagen')
    const lineasCortas = trazos.slice(marca + 1, primeraImagen).filter((t) => t.tipo === 'texto')
    expect(lineasCortas.length).toBeGreaterThanOrEqual(2)
    expect(lineasCortas.length).toBeLessThanOrEqual(3)
    expect(
      lineasCortas
        .map((t) => t.texto)
        .join(' ')
        .split(/\s+/u).length,
    ).toBeLessThanOrEqual(60)
    expect(escrito).not.toContain('Párrafo inicial')
    expect(escrito).not.toContain('Samuel')
    const sinEspacios = (s: string) => s.replace(/\s+/gu, '')
    for (const c of l.cartas) {
      expect(sinEspacios(escrito)).toContain(
        sinEspacios(cartas.find((r) => r.id === c.cartaId)!.nombre),
      )
      expect(sinEspacios(escrito)).toContain(sinEspacios(c.posicion))
    }
    if (l.pregunta)
      expect(sinEspacios(escrito)).toContain(sinEspacios(`Tu pregunta: ${l.pregunta}`))
    for (const [i, f] of fotos.entries()) {
      expect(f.src).toContain(`/cartas/${l.cartas[i].cartaId}.jpg`)
      expect(Math.round(f.a!)).toBe(l.cartas[i].orientacion === 'invertida' ? -1 : 1)
      expect(Math.round(f.d!)).toBe(l.cartas[i].orientacion === 'invertida' ? -1 : 1)
      const w = Math.round(f.w!),
        h = Math.round(f.h!),
        left = Math.round(f.x! - f.w! / 2),
        top = Math.round(f.y! - f.h! / 2)
      const salida = await sharp(png)
        .extract({ left, top, width: w, height: h })
        .resize(16, 28)
        .removeAlpha()
        .raw()
        .toBuffer()
      const esperado = await sharp(`public/cartas/${l.cartas[i].cartaId}.jpg`)
        .rotate(l.cartas[i].orientacion === 'invertida' ? 180 : 0)
        .resize(16, 28)
        .removeAlpha()
        .raw()
        .toBuffer()
      const diferencia =
        salida.reduce((s, v, j) => s + Math.abs(v - esperado[j]), 0) / salida.length
      expect(diferencia).toBeLessThan(22)
    }
  })

test('libre genera una imagen para todas las cantidades, de una a diez cartas', async ({
  page,
}) => {
  test.setTimeout(90000)
  for (let n = 1; n <= 10; n++) {
    await guardar(page, lectura('libre', n, n === 10 ? 'W'.repeat(300) : '', n === 10))
    const dialog = await abrir(page)
    const descarga = page.waitForEvent('download')
    await dialog.getByRole('button', { name: 'Descargar imagen', exact: true }).click()
    const png = await readFile((await (await descarga).path())!)
    expect(await sharp(png).metadata()).toMatchObject({ width: 1080, height: 1350 })
    await dialog.getByRole('button', { name: 'Volver a mi lectura', exact: true }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Cerrar', exact: true }).click()
  }
})

test('no ofrece compartir una tirada incompleta o que no se pudo guardar', async ({ page }) => {
  await page.goto('/tiradas')
  await expect(page.getByRole('button', { name: 'Compartir lectura', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Barajar y comenzar', exact: true }).click()
  await page
    .locator('.spread-card')
    .first()
    .getByRole('button', { name: /Revelar/ })
    .click()
  await expect(page.getByRole('button', { name: 'Compartir lectura', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Revelar todas', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Compartir lectura', exact: true })).toBeVisible()
  await page.evaluate(() => {
    localStorage.removeItem('totu:v1:historial')
    window.dispatchEvent(new Event('totu:storage'))
  })
  await expect(page.getByRole('button', { name: 'Compartir lectura', exact: true })).toHaveCount(0)
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem
    Storage.prototype.setItem = function (k, v) {
      if (k === 'totu:v1:historial') throw new DOMException('sin espacio', 'QuotaExceededError')
      original.call(this, k, v)
    }
  })
  await page.goto('/tiradas')
  await page.getByRole('button', { name: 'Barajar y comenzar', exact: true }).click()
  await page.getByRole('button', { name: 'Revelar todas', exact: true }).click()
  await expect(page.getByRole('status')).toContainText('No se pudo guardar')
  await expect(page.getByRole('button', { name: 'Compartir lectura', exact: true })).toHaveCount(0)
})

for (const width of [360, 430])
  test(`vista previa → Web Share con archivo real, cancelación y descarga en ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.addInitScript(() => {
      Object.assign(window, { compartidos: [] })
      Object.defineProperty(navigator, 'canShare', {
        configurable: true,
        value: (d: ShareData) => d.files?.[0]?.type === 'image/png',
      })
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: async (d: ShareData) => {
          const lista = (
            window as unknown as { compartidos: { tipo: string; nombre: string; bytes: number }[] }
          ).compartidos
          lista.push({ tipo: d.files![0].type, nombre: d.files![0].name, bytes: d.files![0].size })
          if (lista.length === 1) throw new DOMException('Cancelado', 'AbortError')
        },
      })
    })
    await guardar(page, lectura('tres_cartas', 3, '¿Qué necesito mirar?', true))
    const dialog = await abrir(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(
      (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze())
        .violations,
    ).toEqual([])
    for (const b of await dialog.getByRole('button').all()) {
      const caja = await b.boundingBox()
      expect(caja!.width).toBeGreaterThanOrEqual(44)
      expect(caja!.height).toBeGreaterThanOrEqual(44)
    }
    await dialog.getByRole('button', { name: 'Compartir', exact: true }).click()
    await expect(dialog.getByRole('button', { name: 'Compartir', exact: true })).toBeEnabled()
    await expect(dialog.locator('.inline-error')).toHaveCount(0)
    await dialog.getByRole('button', { name: 'Compartir', exact: true }).click()
    await expect(dialog.getByRole('button', { name: 'Compartir', exact: true })).toBeEnabled()
    const compartidos = await page.evaluate(
      () => (window as unknown as { compartidos: { tipo: string; bytes: number }[] }).compartidos,
    )
    expect(compartidos).toHaveLength(2)
    expect(compartidos[1].tipo).toBe('image/png')
    expect(compartidos[1].bytes).toBeGreaterThan(50000)
    const descarga = page.waitForEvent('download')
    await dialog.getByRole('button', { name: 'Descargar imagen', exact: true }).click()
    expect((await readFile((await (await descarga).path())!)).length).toBe(compartidos[1].bytes)
    await expect(dialog.locator('.share-status')).toHaveText('Descarga iniciada.')
    const aviso = await dialog.locator('.share-status').boundingBox()
    const accion = await dialog.locator('.share-actions button').first().boundingBox()
    expect(aviso!.y + aviso!.height).toBeLessThanOrEqual(accion!.y)
    await dialog.getByRole('button', { name: 'Volver a mi lectura', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Compartir lectura', exact: true })).toBeFocused()
  })

test('descarga en escritorio sin Web Share y ante rechazo; salir no comparte nada', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined })
  })
  await guardar(page, lectura('libre', 5))
  let dialog = await abrir(page)
  await expect(dialog.getByRole('button', { name: 'Compartir', exact: true })).toHaveCount(0)
  await expect(dialog).toContainText('descargar la imagen y compartirla desde tu galería')
  await dialog.getByRole('button', { name: 'Volver a mi lectura', exact: true }).click()
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true })
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: async () => {
        throw new DOMException('No permitido', 'NotAllowedError')
      },
    })
  })
  dialog = await abrir(page)
  await dialog.getByRole('button', { name: 'Compartir', exact: true }).click()
  await expect(dialog.getByRole('button', { name: 'Compartir', exact: true })).toHaveCount(0)
  await expect(dialog).toContainText('Descarga la imagen')
  const descarga = page.waitForEvent('download')
  await dialog.getByRole('button', { name: 'Descargar imagen', exact: true }).click()
  expect((await descarga).suggestedFilename()).toMatch(/\.png$/)
})

test('resume la interpretación elegida, reutiliza la corta y no copia su último párrafo', async ({
  page,
}) => {
  const l = lectura('tres_cartas', 3, '', true)
  l.ia.consejo = {
    texto: 'Inicio privado de prueba.\n\nCierre alternativo guardado.',
    modelo: 'prueba-controlada',
  }
  const peticiones: Record<string, unknown>[] = []
  await page.route('**/api/interpretar', (route) => {
    const p = route.request().postDataJSON()
    peticiones.push(p)
    return route.fulfill({
      json: {
        texto:
          p.modo === 'consejo' ? 'Puedes leer este resumen nuevo de consejo.' : cortaControlada,
        modelo: 'prueba-controlada',
      },
    })
  })
  await guardar(page, l)
  const dialog = await abrir(page)
  await dialog.getByLabel('Interpretación para resumir').selectOption('consejo')
  await expect(dialog.locator('.share-image')).toHaveAttribute(
    'alt',
    /Generada por IA: Puedes leer este resumen nuevo de consejo\./,
  )
  await expect(dialog.locator('.share-image')).not.toHaveAttribute('alt', /Inicio privado/)
  await expect(dialog.locator('.share-image')).not.toHaveAttribute('alt', /Cierre alternativo/)
  expect(peticiones).toHaveLength(2)
  expect(peticiones[1]).toMatchObject({
    formato: 'compartir',
    modo: 'consejo',
    textoOrigen: l.ia.consejo.texto,
  })
  await dialog.getByRole('button', { name: 'Volver a mi lectura', exact: true }).click()
  const reabierta = await abrir(page)
  await reabierta.getByLabel('Interpretación para resumir').selectOption('consejo')
  await expect(reabierta.locator('.share-image')).toHaveAttribute('alt', /resumen nuevo/)
  expect(peticiones).toHaveLength(2)
})

test('el error al cargar una carta ofrece reintentar sin exportar una imagen vacía', async ({
  page,
}) => {
  await guardar(page, lectura('dia', 1))
  // La carta puede estar ya en memoria o en el modo sin conexión; interceptar
  // otra petición no garantiza un fallo. Se provoca una única decodificación fallida.
  await page.evaluate((id) => {
    const original = HTMLImageElement.prototype.decode
    HTMLImageElement.prototype.decode = function () {
      if (this.src.endsWith(`/cartas/${id}.jpg`)) {
        HTMLImageElement.prototype.decode = original
        return Promise.reject(new DOMException('Imagen no disponible', 'EncodingError'))
      }
      return original.call(this)
    }
  }, cartas[30].id)
  await page.getByRole('button', { name: 'Compartir lectura', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Comparte tu lectura', exact: true })
  await expect(dialog.getByRole('button', { name: 'Intentar de nuevo', exact: true })).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'Descargar imagen', exact: true })).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Intentar de nuevo', exact: true }).click()
  await expect(dialog.locator('.share-image')).toBeVisible()
})

test('funciona sin conexión; no envía la lectura ni guarda una imagen al prepararla', async ({
  page,
  context,
}) => {
  const l = lectura('libre', 5, 'Una pregunta que se queda en la imagen')
  await page.goto('/')
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await guardar(page, l)
  const antes = await page.evaluate(() => JSON.stringify(localStorage))
  const peticiones: string[] = []
  page.on('request', (r) => {
    if (r.method() !== 'GET') peticiones.push(r.url())
  })
  await context.setOffline(true)
  const dialog = await abrir(page)
  await expect(dialog.locator('.share-image')).not.toHaveAttribute('alt', /Generada por IA/)
  await expect(dialog).toContainText('Puedes compartir la imagen sin ella')
  const descarga = page.waitForEvent('download')
  await dialog.getByRole('button', { name: 'Descargar imagen', exact: true }).click()
  await descarga
  expect(peticiones).toEqual([])
  expect(await page.evaluate(() => JSON.stringify(localStorage))).toBe(antes)
})

function sinSaltos(s: string) {
  return s.replace(/\s+/gu, '')
}

test('sin IA previa genera una corta nueva; la caché no modifica ni duplica el Historial', async ({
  page,
}) => {
  const l = lectura('tres_cartas', 3, '¿Qué necesito entender sobre mi trabajo?')
  let llamadas = 0
  await page.route('**/api/interpretar', (route) => {
    llamadas++
    const p = route.request().postDataJSON()
    expect(p).toMatchObject({ formato: 'compartir', tipoTirada: l.tipo, pregunta: l.pregunta })
    expect(p.textoOrigen).toBeUndefined()
    expect(p.cartas).toHaveLength(3)
    expect(Object.keys(p).sort()).toEqual(['cartas', 'formato', 'modo', 'pregunta', 'tipoTirada'])
    return route.fulfill({ json: { texto: cortaControlada, modelo: 'prueba-controlada' } })
  })
  await guardar(page, l)
  let dialog = await abrir(page)
  await expect(dialog.locator('.share-image')).toHaveAttribute('alt', /Generada por IA/)
  await dialog.getByRole('button', { name: 'Volver a mi lectura', exact: true }).click()
  dialog = await abrir(page)
  expect(llamadas).toBe(1)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('totu:v1:historial')!))).toEqual(
    [{ ...l, origen: l.origen }],
  )
})

test('cuota agotada y fallo de red permiten descargar sin interpretación ni hueco', async ({
  page,
}) => {
  const l = lectura('tres_cartas', 3, '', true)
  await guardar(page, l)
  await page.route('**/api/interpretar', (route) =>
    route.fulfill({ status: 503, json: { codigo: 'cuota' } }),
  )
  let dialog = await abrir(page)
  await expect(dialog).toContainText('Puedes compartir la imagen sin ella')
  await expect(dialog.locator('.share-image')).not.toHaveAttribute('alt', /Generada por IA/)
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    dialog.getByRole('button', { name: 'Descargar imagen', exact: true }).click(),
  ])
  expect(await sharp(await readFile((await download.path())!)).metadata()).toMatchObject({
    width: 1080,
    height: 1350,
  })
  await dialog.getByRole('button', { name: 'Volver a mi lectura', exact: true }).click()
  await page.route('**/api/interpretar', (route) => route.abort())
  dialog = await abrir(page)
  await expect(dialog.locator('.share-image')).not.toHaveAttribute('alt', /Generada por IA/)
})
