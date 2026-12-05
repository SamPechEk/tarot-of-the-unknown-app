import { readdir, readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
const patrones = [
  'GEMINI_API_KEY',
  'VITE_GEMINI',
  'AIza',
  'TOTU_PRUEBA_SECRETO_NO_CLIENTE_2026',
  process.env.GEMINI_API_KEY,
].filter(Boolean) as string[]
async function recorrer(dir: string): Promise<string[]> {
  const entradas = await readdir(dir, { withFileTypes: true })
  return (
    await Promise.all(
      entradas.map((e) =>
        e.isDirectory() ? recorrer(resolve(dir, e.name)) : [resolve(dir, e.name)],
      ),
    )
  ).flat()
}
for (const ruta of [...(await recorrer('dist')), ...(await recorrer('src'))]) {
  if (!/\.(js|css|html|json|ts|tsx|map|webmanifest)$/.test(ruta)) continue
  const texto = await readFile(ruta, 'utf8')
  if (patrones.some((p) => texto.includes(p)))
    throw new Error(`Auditoría de secreto fallida en ${ruta}; no se muestra el valor.`)
}
console.log(
  'Auditoría de secreto correcta: sin nombres de clave, patrones ni valores de prueba en src/ y dist/.',
)
