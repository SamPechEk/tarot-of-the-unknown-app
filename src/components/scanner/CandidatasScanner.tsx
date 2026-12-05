import { cartaPorId, imagenCarta, type Carta } from '../../data/types'
import type { Candidata } from '../../lib/scannerAlgorithm'
import BotonSeleccionCarta from '../tarot/BotonSeleccionCarta'
export default function CandidatasScanner({
  candidatas,
  onSelect,
  cartasUsadas,
}: {
  candidatas: Candidata[]
  onSelect: (c: Carta, orientacion: 'derecho' | 'invertida') => void
  cartasUsadas?: Readonly<Record<string, string>>
}) {
  return (
    <section className="scanner-candidates">
      <p className="eyebrow">ESTAS SON LAS COINCIDENCIAS MÁS CERCANAS</p>
      <h2>¿Reconoces tu carta?</h2>
      <p className="muted">El porcentaje indica parecido visual, no certeza de identificación.</p>
      <div className="candidates-grid">
        {candidatas.map((c) => {
          const carta = cartaPorId(c.cartaId)
          return (
            <BotonSeleccionCarta
              key={c.cartaId}
              cartaId={c.cartaId}
              usada={cartasUsadas?.[c.cartaId]}
              onSelect={() => onSelect(carta, c.orientacion)}
            >
              <img
                src={imagenCarta(carta)}
                alt={`${carta.nombre} (al derecho)`}
                loading="lazy"
                decoding="async"
              />
              <strong>{carta.nombre}</strong>
              <span>{c.parecido} % de parecido</span>
            </BotonSeleccionCarta>
          )
        })}
      </div>
    </section>
  )
}
