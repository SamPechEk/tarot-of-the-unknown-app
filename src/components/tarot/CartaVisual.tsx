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
        <img src="/images/reverso-carta.jpg" alt="" />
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
  return onReveal ? (
    <button
      type="button"
      className={`tarot-card ${className}`}
      onClick={revelada ? onSelect : onReveal}
      disabled={revelada && !onSelect}
      aria-label={
        revelada ? (onSelect ? `Ver ficha de ${carta.nombre}` : carta.nombre) : 'Revelar carta'
      }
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
