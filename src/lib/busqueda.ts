import { cartas } from '../data/types'
export const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es')
    .trim()
export const categorias = [
  ['todas', 'Todas', 78],
  ['arcanos-mayores', 'Arcanos Mayores', 22],
  ['bastos', 'Bastos', 14],
  ['copas', 'Copas', 14],
  ['hachas', 'Hachas', 14],
  ['oros', 'Oros', 14],
] as const
export function buscarCartas(busqueda: string, categoria = 'todas') {
  const q = normalizar(busqueda)
  return cartas.filter(
    (c) =>
      (categoria === 'todas' || c.palo_id === categoria) &&
      normalizar([c.nombre, c.personaje, ...c.palabras_clave].join(' ')).includes(q),
  )
}
