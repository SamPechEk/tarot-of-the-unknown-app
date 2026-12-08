import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
import { enfoquesInterpretacion, descripcionesModo } from '../../data/types'
const cartas = JSON.parse(readFileSync('src/data/cartas.json', 'utf8')).cartas as {
  id: string
  al_derecho: string
  invertida: string
  palabras_clave: string[]
}[]
for (const width of [360, 430])
  for (const conPregunta of [true, false])
    test(`cuatro enfoques, descripciones, caché y ${conPregunta ? 'pregunta' : 'lectura abierta'} en ${width}px`, async ({
      page,
    }, info) => {
      test.setTimeout(90000)
      await page.setViewportSize({ width, height: 900 })
      if (width === 430)
        await page.addInitScript(() => localStorage.setItem('totu:v1:tema', '"light"'))
      const llamadas: string[] = []
      await page.route('**/api/interpretar', async (route) => {
        const p = route.request().postDataJSON()
        llamadas.push(p.modo)
        expect(p.pregunta).toBe(conPregunta ? '¿Qué necesito entender sobre mi trabajo?' : '')
        expect(p.cartas).toHaveLength(3)
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            texto: `Respuesta simulada de ${p.modo}, para comprobar presentación y caché.`,
            modelo: 'simulado',
            cached: false,
          }),
        })
      })
      await page.goto('/tiradas')
      const pregunta = conPregunta ? '¿Qué necesito entender sobre mi trabajo?' : ''
      await page.getByRole('textbox', { name: /Tu pregunta/ }).fill(pregunta)
      await page.getByRole('switch', { name: /Incluir cartas invertidas/ }).setChecked(!conPregunta)
      await page.evaluate(() => {
        Math.random = () => 0.1
      })
      await page.getByRole('button', { name: 'Barajar y comenzar', exact: true }).click()
      await page.getByRole('button', { name: 'Revelar todas', exact: true }).click()
      const panel = page.locator('.interpretation'),
        grupo = panel.getByRole('group', { name: 'Enfoque de interpretación' }),
        selector = panel.getByRole('combobox', { name: 'Enfoque', exact: true })
      await expect(panel.locator('.interpretation-question')).toHaveText(
        conPregunta ? `Tu pregunta: ${pregunta}` : 'Lectura abierta',
      )
      await expect(grupo.getByRole('button')).toHaveCount(4)
      await expect(selector.locator('option')).toHaveText(
        enfoquesInterpretacion.map((e) => e.label),
      )
      const lectura = await page.evaluate(
        () => JSON.parse(localStorage.getItem('totu:v1:historial') || '[]')[0],
      )
      for (const { value, label } of enfoquesInterpretacion) {
        await grupo.getByRole('button', { name: label, exact: true }).click()
        await expect(panel.locator('.offline-mode-description')).toHaveText(
          descripcionesModo[value],
        )
        await expect(grupo).toHaveAccessibleDescription(descripcionesModo[value])
        await selector.selectOption(value)
        await expect(panel.locator('.ai-mode-description')).toHaveText(descripcionesModo[value])
        await expect(selector).toHaveAccessibleDescription(descripcionesModo[value])
        if (value === 'libre')
          for (const [i, c] of lectura.cartas.entries()) {
            const original = cartas.find((ref) => ref.id === c.cartaId)!
            const bloque = panel.locator('.reading-meaning').nth(i)
            await expect(bloque).toContainText(
              c.orientacion === 'invertida' ? original.invertida : original.al_derecho,
            )
            await expect(bloque).toContainText(`¿Qué te dice esta carta a ti, en «${c.posicion}»?`)
            for (const palabra of original.palabras_clave)
              await expect(bloque.locator('.keywords')).toContainText(palabra)
          }
        await panel.getByRole('button', { name: 'Interpretar con IA', exact: true }).click()
        await expect(panel.locator('.ai-result')).toContainText(`Respuesta simulada de ${value}`)
        await panel.getByRole('button', { name: 'Interpretar con IA', exact: true }).click()
        await expect(panel.locator('.ai-result')).toContainText('Desde caché')
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true,
        )
      }
      expect(llamadas).toEqual(['clasica', 'sombra', 'consejo', 'libre'])
      await selector.selectOption('consejo')
      await expect(panel.locator('.offline-mode-description')).toHaveText(descripcionesModo.libre)
      await expect(panel.locator('.ai-mode-description')).toHaveText(descripcionesModo.consejo)
      expect(
        (
          await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
        ).violations.map((v) => v.id),
      ).toEqual([])
      expect(
        await panel.locator('button').evaluateAll((els) =>
          els
            .filter((el) => {
              const r = el.getBoundingClientRect()
              return r.width < 44 || r.height < 44
            })
            .map((el) => el.textContent),
        ),
      ).toEqual([])
      await page.screenshot({
        path: `test-results/enfoques-${width}-${conPregunta ? 'pregunta' : 'abierta'}.png`,
        fullPage: true,
        animations: 'disabled',
      })
      await info.attach('Cuatro enfoques', {
        path: `test-results/enfoques-${width}-${conPregunta ? 'pregunta' : 'abierta'}.png`,
        contentType: 'image/png',
      })
      await page.locator('.bottom-nav').getByRole('link', { name: 'Historial' }).click()
      await page.reload()
      await page.locator('.history-open').click()
      const reabierto = page.getByRole('dialog').locator('.interpretation')
      await expect(reabierto.locator('.interpretation-question')).toHaveText(
        conPregunta ? `Tu pregunta: ${pregunta}` : 'Lectura abierta',
      )
      await reabierto.getByRole('combobox', { name: 'Enfoque', exact: true }).selectOption('libre')
      await expect(reabierto.locator('.ai-result')).toContainText('Respuesta simulada de libre')
      expect(llamadas).toHaveLength(4)
      expect(
        await page.evaluate(() =>
          JSON.stringify(localStorage).includes(['GEMINI', 'API', 'KEY'].join('_')),
        ),
      ).toBe(false)
    })
