import { cartaPorId, type CartaLectura } from '../data/types'
export function significado(c: CartaLectura) {
  const carta = cartaPorId(c.cartaId)
  return c.orientacion === 'invertida' ? carta.invertida : carta.al_derecho
}
export function conjunta(seleccion: CartaLectura[]) {
  const elementos = seleccion.reduce<Record<string, number>>((acc, c) => {
    const e = cartaPorId(c.cartaId).elemento || 'Arcanos Mayores'
    acc[e] = (acc[e] || 0) + 1
    return acc
  }, {})
  const mayores = elementos['Arcanos Mayores'] || 0
  return {
    elementos,
    resumen: `${mayores} Arcanos Mayores y ${seleccion.length - mayores} Arcanos Menores. ${seleccion.filter((c) => c.orientacion === 'invertida').length} cartas invertidas.`,
    recorrido: seleccion.map((c) => ({
      posicion: c.posicion,
      palabras: cartaPorId(c.cartaId).palabras_clave.join(' · '),
    })),
  }
}
export const ambitos: Record<string, string> = {
  bastos: 'acción',
  copas: 'emoción',
  hachas: 'claridad mental',
  oros: 'práctica material',
  'arcanos-mayores': 'arquetipo',
}
