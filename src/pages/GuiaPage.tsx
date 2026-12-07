import type { Carta } from '../data/types'
import GaleriaCartas from '../components/tarot/GaleriaCartas'
import { Link } from '../components/layout/AppShell'
import { ArrowRight } from 'lucide-react'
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
      <div className="reference-entry">
        <p>¿Palabras clave rápidas?</p>
        <Link to="/aprende#referencia-rapida" className="text-link">
          Consulta las tarjetas de referencia del mazo en Aprende <ArrowRight size={17} />
        </Link>
      </div>
    </>
  )
}
