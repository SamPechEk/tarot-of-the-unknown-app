// Límite compartido por servidor y dispositivo; nunca se reutiliza el cierre anterior.
export function limitarTextoCompartir(texto: string): string {
  const limpio = texto
    .replace(/[*_#`]/gu, '')
    .replace(/\s+/gu, ' ')
    .trim()
  const palabras = limpio.split(' ').filter(Boolean)
  let corto = palabras.slice(0, 60).join(' ')
  let recortado = palabras.length > 60
  if (Array.from(corto).length > 300) {
    corto = Array.from(corto).slice(0, 299).join('')
    const espacio = corto.lastIndexOf(' ')
    if (espacio > 200) corto = corto.slice(0, espacio)
    recortado = true
  }
  return recortado ? corto.replace(/[\s,;:.!?…]+$/u, '') + '…' : corto
}
