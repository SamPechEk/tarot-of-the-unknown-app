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
  const menores = seleccion.length - mayores
  const invertidas = seleccion.filter((c) => c.orientacion === 'invertida').length
  return {
    elementos,
    resumen: `${mayores} ${mayores === 1 ? 'Arcano Mayor' : 'Arcanos Mayores'} y ${menores} ${menores === 1 ? 'Arcano Menor' : 'Arcanos Menores'}. ${invertidas} ${invertidas === 1 ? 'carta invertida' : 'cartas invertidas'}.`,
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
