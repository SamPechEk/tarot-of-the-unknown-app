import { cartas, type CartaLectura, type TipoTirada } from '../data/types'

export const posiciones: Record<TipoTirada, string[]> = {
  dia: ['Mensaje principal'],
  tres_cartas: ['1. Pasado', '2. Presente', '3. Futuro'],
  cruz_celta: [
    '1. Situación presente',
    '2. Desafío o cruce',
    '3. Base inconsciente',
    '4. Pasado reciente',
    '5. Corona o meta',
    '6. Futuro próximo',
    '7. Tu postura',
    '8. Entorno e influencias',
    '9. Esperanzas y temores',
    '10. Desenlace',
  ],
  escaneo: ['Carta confirmada'],
}
export function barajar(tipo: TipoTirada, invertidas: boolean, azar = Math.random): CartaLectura[] {
  const copia = [...cartas]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return posiciones[tipo].map((posicion, i) => ({
    cartaId: copia[i].id,
    posicion,
    orientacion: invertidas && azar() < 0.3 ? 'invertida' : 'derecho',
  }))
}
