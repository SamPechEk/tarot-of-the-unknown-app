// Utilidad explícita: sólo escribe nuevos splash; nunca iconos ni imágenes del mazo.
import sharp from 'sharp'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
const sizes = [
  [320, 568, 2],
  [375, 667, 2],
  [414, 736, 3],
  [375, 812, 3],
  [414, 896, 2],
  [414, 896, 3],
  [390, 844, 3],
  [428, 926, 3],
  [393, 852, 3],
  [430, 932, 3],
  [402, 874, 3],
  [440, 956, 3],
]
await mkdir('public/splash', { recursive: true })
const links = []
for (const [w, h, d] of sizes)
  for (const orientation of ['portrait', 'landscape']) {
    const width = (orientation === 'portrait' ? w : h) * d,
      height = (orientation === 'portrait' ? h : w) * d
    const cover = await sharp('public/images/portada-caja.jpg')
      .resize({
        height: Math.round(height * 0.38),
        width: Math.round(width * 0.34),
        fit: 'inside',
        withoutEnlargement: true,
      })
      .png()
      .toBuffer()
    const filename = `ios-${w}x${h}-${d}x-${orientation}.png`
    await sharp({ create: { width, height, channels: 3, background: '#101f19' } })
      .composite([{ input: cover, gravity: 'centre' }])
      .png({ compressionLevel: 9, palette: true })
      .toFile('public/splash/' + filename)
    links.push(
      `<link rel="apple-touch-startup-image" href="/splash/${filename}" media="(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${d}) and (orientation: ${orientation})" />`,
    )
  }
let html = await readFile('index.html', 'utf8')
html = html.replace(/\s*<!-- ios-splash:start -->[\s\S]*?<!-- ios-splash:end -->/, '')
html = html.replace(
  '</head>',
  `<!-- ios-splash:start -->\n${links.join('\n')}\n<!-- ios-splash:end -->\n</head>`,
)
await writeFile('index.html', html)
console.log(`${links.length} splash añadidos sin modificar assets existentes.`)
