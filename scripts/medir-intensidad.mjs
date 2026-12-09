import { chromium, expect } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
const b = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] })
const results = []
try {
  for (const dpr of [2, 3])
    for (const reduced of [false, true]) {
      const c = await b.newContext({
        viewport: { width: 430, height: 900 },
        reducedMotion: reduced ? 'reduce' : 'no-preference',
        deviceScaleFactor: dpr,
        isMobile: true,
        hasTouch: true,
      })
      const p = await c.newPage()
      await p.goto(process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:4173')
      await p.evaluate(() => document.fonts.ready)
      await expect
        .poll(
          () => p.evaluate(async () => (await (await caches.open('totu-cartas-v1')).keys()).length),
          { timeout: 45000 },
        )
        .toBe(78)
      const cd = await c.newCDPSession(p)
      await cd.send('Emulation.setCPUThrottlingRate', { rate: 4 })
      await p.waitForTimeout(1500)
      const data = await p.evaluate(
        () =>
          new Promise((resolve) => {
            let last = 0
            const d = []
            function run(t) {
              if (last) d.push(t - last)
              last = t
              if (d.length < 240) requestAnimationFrame(run)
              else {
                const s = [...d].sort((a, b) => a - b)
                const mean = d.reduce((a, b) => a + b) / d.length
                resolve({
                  frames: d.length,
                  meanMs: mean,
                  p95Ms: s[Math.floor(s.length * 0.95)],
                  maxMs: Math.max(...d),
                  framesOver34Ms: d.filter((ms) => ms > 34).length,
                  fps: 1000 / mean,
                  density: Number(
                    document.querySelector('.forest-atmosphere canvas').dataset.density,
                  ),
                  forestPlanes: document.querySelectorAll('.forest-layer').length,
                  canvasWidth: document.querySelector('canvas').width,
                })
              }
            }
            requestAnimationFrame(run)
          }),
      )
      const storage = await p.evaluate(async () => {
        const values = []
        for (const name of await caches.keys()) {
          let bytes = 0
          const ca = await caches.open(name)
          const keys = await ca.keys()
          for (const k of keys) bytes += (await (await ca.match(k)).blob()).size
          values.push({ name, entries: keys.length, bytes })
        }
        return { caches: values, estimate: await navigator.storage.estimate() }
      })
      expect(storage.caches.find((cache) => cache.name === 'totu-cartas-v1').entries).toBe(78)
      results.push({ reduced, width: 430, height: 900, DPR: dpr, cpuSlowdown: 4, ...data, storage })
      await c.close()
    }
} finally {
  await b.close()
}
await writeFile(
  'docs/efectos/intensidad/rendimiento-despues.json',
  JSON.stringify(
    {
      method:
        'Chromium headless, host sin otras suites; 240 intervalos RAF con CPU 4x. No certifica GPU, Android físico ni batería.',
      results,
    },
    null,
    2,
  ) + '\n',
)
console.log(JSON.stringify(results))
