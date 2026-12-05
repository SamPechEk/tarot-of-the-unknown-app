import { Leaf, Sprout } from 'lucide-react'
import { imagenCarta, type Carta } from '../../data/types'

export default function CartaVisual({
  carta,
  revelada = true,
  invertida = false,
  onReveal,
  onSelect,
  className = '',
}: {
  carta: Carta
  revelada?: boolean
  invertida?: boolean
  onReveal?: () => void
  onSelect?: () => void
  className?: string
}) {
  const contenido = (
    <span className={`card-flipper ${revelada ? 'revealed' : ''}`}>
      <span className="card-back" aria-hidden="true">
        <span className="back-corner one">
          <Leaf />
        </span>
        <span className="back-corner two">
          <Leaf />
        </span>
        <span className="back-corner three">
          <Leaf />
        </span>
        <span className="back-corner four">
          <Leaf />
        </span>
        <span className="back-emblem">
          <Sprout size={58} strokeWidth={0.8} />
        </span>
        <span className="back-name">
          Tarot of
          <br />
          <i>the Unknown</i>
        </span>
        <span className="back-star">✦</span>
      </span>
      <span className="card-front" aria-hidden={!revelada}>
        <img
          src={imagenCarta(carta)}
          alt={`${carta.nombre}${carta.personaje ? ` — ${carta.personaje}` : ''} (${invertida ? 'invertida' : 'al derecho'})`}
          decoding="async"
          loading="lazy"
          style={{ transform: invertida ? 'rotate(180deg)' : undefined }}
        />
      </span>
    </span>
  )
  return onReveal && !revelada ? (
    <button
      type="button"
      className={`tarot-card ${className}`}
      onClick={onReveal}
      aria-label="Revelar carta"
    >
      {contenido}
    </button>
  ) : onSelect ? (
    <button
      type="button"
      className={`tarot-card ${className}`}
      onClick={onSelect}
      aria-label={`Ver ficha de ${carta.nombre}`}
    >
      {contenido}
    </button>
  ) : (
    <div className={`tarot-card ${className}`}>{contenido}</div>
  )
}
