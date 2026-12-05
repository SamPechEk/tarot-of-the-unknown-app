import { cartas, type Orientacion } from '../data/types'
import type { Firma, Referencia } from './scannerAlgorithm'
const clave = 'totu:v1:scanner-personales'
type Personal = Referencia & { fecha: number }
function valida(f: Firma | undefined) {
  return (
    f &&
    f.hash?.length === 64 &&
    f.histograma?.length === 64 &&
    f.detalle?.length === 256 &&
    f.bandas?.length === 3 &&
    [...f.hash, ...f.histograma, ...f.detalle, ...f.bandas.flat()].every(
      (v) => Number.isFinite(v) && v >= 0 && v <= 31,
    ) &&
    f.bandas.flat().length === 512
  )
}
export function referenciasPersonales(): Personal[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(clave) || '[]')
    if (!Array.isArray(raw)) return []
    const conteo = new Map<string, number>()
    return raw
      .filter((r): r is Personal => {
        if (
          !r ||
          !cartas.some((c) => c.id === r.cartaId) ||
          !valida(r.derecho) ||
          !valida(r.invertida) ||
          !Number.isFinite(r.fecha) ||
          (conteo.get(r.cartaId) || 0) >= 3
        )
          return false
        conteo.set(r.cartaId, (conteo.get(r.cartaId) || 0) + 1)
        return true
      })
      .map((r) => ({ ...r, personal: true }))
  } catch {
    return []
  }
}
export function recordarCorreccion(
  cartaId: string,
  orientacion: Orientacion,
  firma: Firma,
  opuesta: Firma,
) {
  if (!valida(firma) || !valida(opuesta) || !cartas.some((c) => c.id === cartaId)) return false
  const actual = referenciasPersonales(),
    propias = actual.filter((r) => r.cartaId === cartaId).slice(0, 2)
  const nueva: Personal = {
    cartaId,
    personal: true,
    fecha: Date.now(),
    derecho: orientacion === 'derecho' ? firma : opuesta,
    invertida: orientacion === 'invertida' ? firma : opuesta,
  }
  try {
    localStorage.setItem(
      clave,
      JSON.stringify([nueva, ...propias, ...actual.filter((r) => r.cartaId !== cartaId)]),
    )
    return true
  } catch {
    return false
  }
}
