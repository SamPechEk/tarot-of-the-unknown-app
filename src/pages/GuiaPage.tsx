import type { Carta } from '../data/types'
import GaleriaCartas from '../components/tarot/GaleriaCartas'
export default function GuiaPage({ onFicha }: { onFicha: (c: Carta) => void }) {
  return (
    <>
      <header className="page-heading">
        <p className="eyebrow">EL BOSQUE, CARTA A CARTA</p>
        <h1>
          La guía de <em>lo Desconocido.</em>
        </h1>
        <p>78 cartas, sus personajes y los significados que las acompañan.</p>
      </header>
      <GaleriaCartas onSelect={onFicha} />
    </>
  )
}
