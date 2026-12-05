import type { PeticionIA } from '../data/types'
export function claveIA(p: PeticionIA): string {
  const normalizar = (s: string) =>
    s.normalize('NFC').toLocaleLowerCase('es').trim().replace(/\s+/g, ' ')
  return JSON.stringify([
    p.tipoTirada,
    p.modo,
    normalizar(p.pregunta || ''),
    p.cartas.map((c) => [normalizar(c.nombre), c.orientacion, normalizar(c.posicion)]),
  ])
}
