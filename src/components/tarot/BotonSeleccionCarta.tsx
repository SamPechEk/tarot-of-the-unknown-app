import { useId, type ReactNode } from 'react'
import { avisar } from '../../lib/uiContract'
import { Badge } from '../ui'

export default function BotonSeleccionCarta({
  cartaId,
  usada,
  onSelect,
  className,
  label,
  children,
}: {
  cartaId: string
  usada?: string
  onSelect: () => void
  className?: string
  label?: string
  children: ReactNode
}) {
  const descripcion = useId()
  return (
    <button
      type="button"
      className={className}
      aria-label={label && usada ? `${label} Ya en la tirada ${usada}` : label}
      aria-disabled={usada ? true : undefined}
      aria-describedby={usada ? descripcion : undefined}
      onClick={() => {
        // aria-disabled mantiene el control explorable y permite explicar el bloqueo al tocarlo.
        if (usada) avisar(usada, `duplicada-${cartaId}`)
        else onSelect()
      }}
    >
      {children}{' '}
      {usada && (
        <span className="used-card-note" id={descripcion}>
          <Badge>Ya en la tirada</Badge> <span>{usada}</span>
        </span>
      )}
    </button>
  )
}
