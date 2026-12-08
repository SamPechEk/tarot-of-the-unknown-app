import { useState } from 'react'
import { Search, ArrowUpRight } from 'lucide-react'
import { imagenCarta, type Carta } from '../../data/types'
import { buscarCartas, categorias } from '../../lib/busqueda'
import { Button, EmptyState } from '../ui'
import BotonSeleccionCarta from './BotonSeleccionCarta'
export default function GaleriaCartas({
  onSelect,
  compact = false,
  cartasUsadas,
}: {
  onSelect: (c: Carta) => void
  compact?: boolean
  cartasUsadas?: Readonly<Record<string, string>>
}) {
  const [busqueda, setBusqueda] = useState('')
  const [categoria, setCategoria] = useState('todas')
  const resultado = buscarCartas(busqueda, categoria)
  return (
    <div className={compact ? 'gallery compact' : 'gallery'}>
      <label className="search-box">
        <Search size={20} aria-hidden="true" />
        <span className="sr-only">Buscar cartas por nombre, personaje o palabra clave</span>
        <input
          type="search"
          placeholder="Busca una carta, un personaje, una palabra…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />
      </label>
      <div className="filter-chips" role="group" aria-label="Filtrar por palo">
        {categorias.map(([id, label, count]) => (
          <button
            type="button"
            key={id}
            aria-pressed={id === categoria}
            onClick={() => setCategoria(id)}
          >
            {label} <span>{count}</span>
          </button>
        ))}
      </div>
      <p className="result-count" role="status">
        {resultado.length} {resultado.length === 1 ? 'carta encontrada' : 'cartas encontradas'}
        <span>Un bosque de posibilidades</span>
      </p>
      {resultado.length ? (
        <div className="cards-grid">
          {resultado.map((c) => (
            <BotonSeleccionCarta
              className="gallery-card"
              key={c.id}
              cartaId={c.id}
              usada={cartasUsadas?.[c.id]}
              onSelect={() => onSelect(c)}
              label={`Ver ${c.numero} · ${c.palo === 'Arcanos Mayores' ? 'Arcano Mayor' : c.palo} ${c.nombre}${c.personaje ? ` ${c.personaje}` : ''}`}
            >
              <span className="gallery-image">
                <img
                  src={imagenCarta(c)}
                  alt={`${c.nombre}${c.personaje ? ` — ${c.personaje}` : ''} (al derecho)`}
                  loading="lazy"
                  decoding="async"
                />
                <span className="card-open">
                  <ArrowUpRight size={18} />
                </span>
              </span>
              <span className="gallery-meta">
                {c.numero} · {c.palo === 'Arcanos Mayores' ? 'Arcano Mayor' : c.palo}
              </span>{' '}
              <strong>{c.nombre}</strong>{' '}
              {c.personaje && <span className="gallery-character">{c.personaje}</span>}
            </BotonSeleccionCarta>
          ))}
        </div>
      ) : (
        <EmptyState
          title="Aquí no hay cartas todavía"
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setBusqueda('')
                setCategoria('todas')
              }}
            >
              Limpiar búsqueda
            </Button>
          }
        >
          Prueba con otro nombre, personaje o palabra clave.
        </EmptyState>
      )}
    </div>
  )
}
