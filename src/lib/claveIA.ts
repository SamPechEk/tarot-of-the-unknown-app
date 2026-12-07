import type { PeticionIA } from '../data/types'
export const VERSION_LECTURA_IA = 6
export function claveIA(p: PeticionIA): string {
  const normalizar = (s: string) =>
    s.normalize('NFC').toLocaleLowerCase('es').trim().replace(/\s+/g, ' ')
  return JSON.stringify([
    VERSION_LECTURA_IA,
    p.tipoTirada,
    p.modo,
    normalizar(p.pregunta || ''),
    p.cartas.map((c) => [normalizar(c.nombre), c.orientacion, normalizar(c.posicion)]),
    ...(p.formato === 'compartir' ? ['compartir-v2', p.textoOrigen?.trim() || ''] : []),
  ])
}
