import { cartas, type Lectura } from '../data/types'
import { avisar } from './uiContract'

const prefix = 'totu:v1:'
export function leer<T>(clave: string, defecto: T): T {
  try {
    const valor = localStorage.getItem(prefix + clave)
    return valor ? (JSON.parse(valor) as T) : defecto
  } catch {
    return defecto
  }
}
export function guardar(clave: string, valor: unknown): boolean {
  try {
    localStorage.setItem(prefix + clave, JSON.stringify(valor))
    window.dispatchEvent(new Event('totu:storage'))
    return true
  } catch {
    avisar('No se pudo guardar en este dispositivo. Revisa el espacio disponible.', 'storage')
    return false
  }
}
export function historial(): Lectura[] {
  const raw = leer<unknown>('historial', [])
  if (!Array.isArray(raw)) return []
  return raw
    .filter(
      (l): l is Lectura =>
        l &&
        typeof l.id === 'string' &&
        typeof l.fechaISO === 'string' &&
        Number.isFinite(Date.parse(l.fechaISO)) &&
        typeof l.pregunta === 'string' &&
        ['dia', 'tres_cartas', 'cruz_celta', 'escaneo'].includes(l.tipo) &&
        Array.isArray(l.cartas) &&
        l.cartas.length > 0 &&
        l.cartas.every(
          (c: Record<string, unknown>) =>
            cartas.some((ref) => ref.id === c.cartaId) &&
            ['derecho', 'invertida'].includes(c.orientacion as string) &&
            typeof c.posicion === 'string',
        ),
    )
    .map((l) => ({ ...l, origen: l.origen === 'fisico' ? 'fisico' : 'digital', ia: l.ia || {} }))
}
export function guardarLectura(lectura: Lectura): boolean {
  const actual = historial()
  const previa = actual.find((l) => l.id === lectura.id)
  return guardar(
    'historial',
    [
      { ...lectura, ia: { ...previa?.ia, ...lectura.ia } },
      ...actual.filter((l) => l.id !== lectura.id),
    ].sort((a, b) => b.fechaISO.localeCompare(a.fechaISO)),
  )
}
