import { useState } from 'react'
import { RotateCw } from 'lucide-react'
import type { Carta } from '../../data/types'
import { Badge, Button, Sheet } from '../ui'
import CartaVisual from './CartaVisual'
export default function FichaCarta({ carta, onClose }: { carta: Carta; onClose: () => void }) {
  const [invertida, setInvertida] = useState(false)
  return (
    <Sheet title={carta.nombre} onClose={onClose}>
      <div className="card-detail">
        <div className="detail-image">
          <CartaVisual carta={carta} invertida={invertida} />
          <Button variant="secondary" onClick={() => setInvertida(!invertida)}>
            <RotateCw size={17} /> Girar 180°
          </Button>
        </div>
        <div>
          <p className="eyebrow">
            {carta.numero} · {carta.palo}
          </p>
          <h3 className="display-title">{carta.nombre}</h3>
          {carta.personaje && <p className="character">{carta.personaje}</p>}
          {carta.elemento && <p className="muted">Elemento: {carta.elemento}</p>}
          <div className="keywords">
            {carta.palabras_clave.map((p) => (
              <Badge key={p}>{p}</Badge>
            ))}
          </div>
          <section className="meaning">
            <h4>Al derecho</h4>
            <p>{carta.al_derecho}</p>
          </section>
          <section className="meaning">
            <h4>Invertida</h4>
            <p>{carta.invertida}</p>
          </section>
        </div>
      </div>
    </Sheet>
  )
}
