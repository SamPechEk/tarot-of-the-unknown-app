import { chromium, expect } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
const base = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:4174'
const root = 'docs/efectos/intensidad'
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
const options = {
  viewport: { width: 390, height: 900 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
}
async function screenshot(page, path) {
  await page.screenshot({ path, scale: 'css' })
}
try {
  const context = await browser.newContext(options),
    page = await context.newPage()
  for (const [name, route] of [
    ['inicio', '/'],
    ['tiradas', '/tiradas'],
    ['escanear', '/escanear'],
  ]) {
    await page.goto(base + route)
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(1000)
    await screenshot(page, `${root}/despues/${name}-390.png`)
    if (name === 'inicio') {
      await page.getByRole('button', { name: 'Activar tema claro', exact: true }).click()
      await page.waitForTimeout(400)
      await screenshot(page, `${root}/despues/inicio-claro-390.png`)
      await page.getByRole('button', { name: 'Activar tema oscuro', exact: true }).click()
    }
  }
  await context.close()
  for (const reduced of [false, true]) {
    const dir = `${root}/${reduced ? 'reducido' : 'normal'}`
    await mkdir(dir, { recursive: true })
    const c = await browser.newContext({
        ...options,
        reducedMotion: reduced ? 'reduce' : 'no-preference',
      }),
      p = await c.newPage()
    await p.goto(base)
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(1000)
    const card = p.locator('.daily-card-wrap')
    await card.evaluate((el) => window.scrollBy(0, el.getBoundingClientRect().top - 160))
    const box = await card.boundingBox()
    const clip = box
    await card.screenshot({ path: `${dir}/antes.png`, scale: 'css' })
    await p.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
    await p.evaluate(() => {
      window.fases = document
        .getAnimations()
        .filter(
          (a) => a.effect?.target instanceof Element && a.effect.target.closest('.daily-card-wrap'),
        )
      for (const a of window.fases) a.pause()
    })
    const times = [0, 95, 260, 475, 650, 950, 1150],
      records = []
    for (let i = 0; i < times.length; i++) {
      const state = await p.evaluate((t) => {
        for (const a of window.fases) a.currentTime = t
        return {
          transform: getComputedStyle(document.querySelector('.card-flipper')).transform,
          front: getComputedStyle(document.querySelector('.card-front')).visibility,
          back: getComputedStyle(document.querySelector('.card-back')).visibility,
          running: document.getAnimations().filter((a) => a.playState === 'running').length,
        }
      }, times[i])
      await card.screenshot({ path: `${dir}/paso-${i}.png`, scale: 'css' })
      records.push({ file: `paso-${i}.png`, timeMs: times[i], ...state })
    }
    const { width, height } = await sharp(`${dir}/paso-0.png`).metadata()
    await sharp({
      create: { width: width * times.length, height, channels: 3, background: '#101f19' },
    })
      .composite(times.map((_, i) => ({ input: `${dir}/paso-${i}.png`, left: i * width, top: 0 })))
      .png()
      .toFile(`${dir}/filmstrip.png`)
    await writeFile(
      `${dir}/report.json`,
      JSON.stringify(
        {
          reducedMotion: reduced,
          viewport: options.viewport,
          region: '.daily-card-wrap',
          clip,
          durationMs: 950,
          method:
            'Playwright: transiciones y brillo pausados juntos en tiempos explícitos. Sustituye al capturador de la skill que no inicia Chromium por su sandbox.',
          records,
          limitations: [
            'Inspección de fases, no video de fluidez en tiempo real',
            'Sin Android/iPhone físicos',
          ],
        },
        null,
        2,
      ) + '\n',
    )
    await p.goto(base + '/tiradas')
    await p.locator('.spread-types button').filter({ hasText: 'Cruz Celta' }).click()
    await p.getByRole('button', { name: 'Barajar y comenzar', exact: true }).click()
    await expect(p.locator('.spread-grid > .spread-card')).toHaveCount(10)
    await p
      .locator('.spread-grid')
      .evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
    if (!reduced)
      await expect
        .poll(() =>
          p.evaluate(
            () =>
              document
                .getAnimations()
                .filter(
                  (a) =>
                    a.effect?.target instanceof Element && a.effect.target.matches('.spread-card'),
                ).length,
          ),
        )
        .toBeGreaterThan(0)
    await p.evaluate(() => {
      window.reparto = document
        .getAnimations()
        .filter(
          (a) => a.effect?.target instanceof Element && a.effect.target.matches('.spread-card'),
        )
      for (const a of window.reparto) a.pause()
    })
    const deal = []
    for (const [i, time] of [0, 120, 300, 650, 1000, 1450].entries()) {
      const values = await p.evaluate((t) => {
        for (const a of window.reparto) a.currentTime = t
        return window.reparto.map((a) => ({
          timing: a.effect.getTiming(),
          transform: getComputedStyle(a.effect.target).transform,
          opacity: getComputedStyle(a.effect.target).opacity,
        }))
      }, time)
      await screenshot(p, `${dir}/reparto-${i}.png`)
      if (!reduced && time === 300)
        await screenshot(p, `${root}/despues/reparto-intermedio-390.png`)
      deal.push({ file: `reparto-${i}.png`, timeMs: time, cards: values })
    }
    await writeFile(
      `${dir}/reparto.json`,
      JSON.stringify(
        {
          reducedMotion: reduced,
          viewport: options.viewport,
          method:
            'Cruz Celta real; animaciones de entrada pausadas al mismo tiempo de la secuencia.',
          records: deal,
        },
        null,
        2,
      ) + '\n',
    )
    await c.close()
  }
} finally {
  await browser.close()
}
console.log('Capturas 390 px, fases de volteo y reparto normal/reducido guardadas.')
