import { cartas, cartaPorId, type Carta, type CartaLectura, type TipoTirada } from '../data/types'

export const MAX_LIBRE = 10
export const posicionLibre = (indice: number) => `Carta ${indice + 1}`
export const PISTA_LIBRE =
  'Saca cartas hasta que sientas que tienes tu respuesta. Puedes parar cuando quieras'
export const LIMITE_LIBRE = 'Has sacado las 10 cartas: es momento de cerrar la lectura'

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
  libre: [],
}
function mezclar(azar = Math.random) {
  const copia = [...cartas]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}
export function barajar(tipo: TipoTirada, invertidas: boolean, azar = Math.random): CartaLectura[] {
  const copia = mezclar(azar)
  return posiciones[tipo].map((posicion, i) => ({
    cartaId: copia[i].id,
    posicion,
    orientacion: invertidas && azar() < 0.3 ? 'invertida' : 'derecho',
  }))
}
export type BarajaLibre = { restantes: Carta[]; cartas: CartaLectura[] }
export function iniciarBarajaLibre(azar = Math.random): BarajaLibre {
  return { restantes: mezclar(azar), cartas: [] }
}
export function reanudarBarajaLibre(seleccion: CartaLectura[], azar = Math.random): BarajaLibre {
  const usadas = new Set(seleccion.map((c) => c.cartaId))
  return { cartas: [...seleccion], restantes: mezclar(azar).filter((c) => !usadas.has(c.id)) }
}
export function sacarCartaLibre(
  estado: BarajaLibre,
  invertidas: boolean,
  azar = Math.random,
): BarajaLibre {
  if (estado.cartas.length >= MAX_LIBRE || !estado.restantes.length) return estado
  const [carta, ...restantes] = estado.restantes
  return {
    restantes,
    cartas: [
      ...estado.cartas,
      {
        cartaId: carta.id,
        orientacion: invertidas && azar() < 0.3 ? 'invertida' : 'derecho',
        posicion: posicionLibre(estado.cartas.length),
      },
    ],
  }
}
export function deshacerCartaLibre(estado: BarajaLibre): BarajaLibre {
  const ultima = estado.cartas.at(-1)
  return ultima
    ? {
        restantes: [cartaPorId(ultima.cartaId), ...estado.restantes],
        cartas: estado.cartas.slice(0, -1),
      }
    : estado
}
