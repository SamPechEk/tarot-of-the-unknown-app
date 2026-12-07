import datos from '../src/data/cartas.json' with { type: 'json' }
import type { PeticionIA, Carta } from '../src/data/types.ts'
import { posiciones, posicionLibre, MAX_LIBRE } from '../src/lib/baraja.ts'

// Importar el JSON permite que Netlify lo empaquete; no depende de archivos en disco.
export const mazo: Carta[] = datos.cartas
export function validarPeticion(raw: unknown): raw is PeticionIA {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false
  const p = raw as PeticionIA
  if (
    Object.keys(p).some(
      (k) => !['tipoTirada', 'modo', 'pregunta', 'cartas', 'formato', 'textoOrigen'].includes(k),
    )
  )
    return false
  if (p.formato !== undefined && p.formato !== 'compartir') return false
  if (
    p.textoOrigen !== undefined &&
    (p.formato !== 'compartir' || typeof p.textoOrigen !== 'string' || p.textoOrigen.length > 6000)
  )
    return false
  if (
    !['dia', 'tres_cartas', 'cruz_celta', 'escaneo', 'libre'].includes(p.tipoTirada) ||
    !['clasica', 'sombra', 'consejo', 'libre'].includes(p.modo)
  )
    return false
  if (p.pregunta !== undefined && (typeof p.pregunta !== 'string' || p.pregunta.length > 300))
    return false
  if (!Array.isArray(p.cartas)) return false
  if (
    p.tipoTirada === 'libre'
      ? p.cartas.length < 1 || p.cartas.length > MAX_LIBRE
      : p.cartas.length !== posiciones[p.tipoTirada].length
  )
    return false
  if (new Set(p.cartas.map((c) => c?.nombre)).size !== p.cartas.length) return false
  return p.cartas.every(
    (c, i) =>
      c &&
      typeof c === 'object' &&
      !Array.isArray(c) &&
      Object.keys(c).every((k) => ['nombre', 'orientacion', 'posicion'].includes(k)) &&
      mazo.some((m) => m.nombre === c.nombre) &&
      ['derecho', 'invertida'].includes(c.orientacion) &&
      c.posicion === (p.tipoTirada === 'libre' ? posicionLibre(i) : posiciones[p.tipoTirada][i]),
  )
}
