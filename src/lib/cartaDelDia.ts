import { cartas } from '../data/types'

export function fechaLocal(fecha = new Date()): string {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`
}
export function cartaDelDia(fecha = new Date()) {
  // Días civiles consecutivos producen cartas distintas, sin depender de la zona UTC.
  const dia = Math.floor(
    Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) / 86400000,
  )
  return cartas[(((dia * 17 + 23) % cartas.length) + cartas.length) % cartas.length]
}
