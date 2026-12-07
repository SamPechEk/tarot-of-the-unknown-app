import { useEffect, useState } from 'react'
import { ArrowRight, Trash2 } from 'lucide-react'
import {
  cartaPorId,
  imagenCarta,
  tituloLectura,
  usaOtroMazoIA,
  type Carta,
  type Lectura,
} from '../data/types'
import { guardar, historial } from '../lib/storage'
import { avisar } from '../lib/uiContract'
import { Badge, Button, EmptyState, Sheet } from '../components/ui'
import { Link } from '../components/layout/AppShell'
import LecturaView from '../components/tarot/LecturaView'
export default function HistorialPage({ onFicha }: { onFicha: (c: Carta) => void }) {
  const [lecturas, setLecturas] = useState(historial)
  const [abierta, setAbierta] = useState<Lectura | null>(null)
  const [eliminar, setEliminar] = useState<string | null>(null)
  useEffect(() => {
    const actualizar = () => setLecturas(historial())
    window.addEventListener('totu:storage', actualizar)
    window.addEventListener('storage', actualizar)
    return () => {
      window.removeEventListener('totu:storage', actualizar)
      window.removeEventListener('storage', actualizar)
    }
  }, [])
  function borrar() {
    const id = eliminar
    if (guardar('historial', id === 'todas' ? [] : historial().filter((l) => l.id !== id))) {
      setAbierta(null)
      setEliminar(null)
      avisar(id === 'todas' ? 'El historial se ha vaciado.' : 'Lectura eliminada.', `borrar-${id}`)
    }
  }
  return (
    <>
      <header className="page-heading">
        <p className="eyebrow">LAS HUELLAS DEL CAMINO</p>
        <h1>
          Tu pequeño <em>diario.</em>
        </h1>
        <p>Las cartas cambian. Lo que descubres se queda contigo.</p>
      </header>
      {lecturas.length > 0 ? (
        <>
          <div className="history-toolbar">
            <span>
              {lecturas.length} {lecturas.length === 1 ? 'lectura guardada' : 'lecturas guardadas'}
            </span>
            <Button variant="ghost" onClick={() => setEliminar('todas')}>
              <Trash2 size={16} />
              Vaciar historial
            </Button>
          </div>
          <div className="history-list">
            {lecturas.map((l) => (
              <article className="history-card" key={l.id}>
                <button
                  className="history-open"
                  onClick={() => setAbierta(l)}
                  aria-label={`Reabrir ${tituloLectura(l)} del ${new Date(l.fechaISO).toLocaleDateString('es-MX')}`}
                >
                  <div className="history-thumbs">
                    {l.cartas.slice(0, 3).map((c) => (
                      <img
                        key={c.cartaId}
                        src={imagenCarta(cartaPorId(c.cartaId))}
                        alt={`${cartaPorId(c.cartaId).nombre} (${c.orientacion === 'invertida' ? 'invertida' : 'al derecho'})`}
                        style={{
                          transform: c.orientacion === 'invertida' ? 'rotate(180deg)' : undefined,
                        }}
                        loading="lazy"
                        decoding="async"
                      />
                    ))}
                  </div>
                  <div className="history-copy">
                    <time dateTime={l.fechaISO}>
                      {new Date(l.fechaISO).toLocaleString('es-MX', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </time>
                    <h2>{tituloLectura(l)}</h2>
                    {l.origen === 'fisico' && <Badge>Mazo físico</Badge>}
                    {usaOtroMazoIA(l) && <Badge>Otro mazo · IA</Badge>}
                    <p>
                      {l.pregunta || l.cartas.map((c) => cartaPorId(c.cartaId).nombre).join(' · ')}
                    </p>
                    <span>
                      Volver a la lectura <ArrowRight size={14} />
                    </span>
                  </div>
                </button>
                <Button
                  variant="ghost"
                  aria-label={`Eliminar lectura del ${new Date(l.fechaISO).toLocaleString('es-MX')}`}
                  onClick={() => setEliminar(l.id)}
                >
                  <Trash2 size={19} />
                </Button>
              </article>
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          title="Todo camino deja una huella"
          action={
            <Link to="/tiradas" className="button primary">
              Hacer mi primera tirada <ArrowRight size={17} />
            </Link>
          }
        >
          Tus lecturas completadas aparecerán aquí, guardadas en este dispositivo.
        </EmptyState>
      )}
      {abierta && (
        <Sheet
          title={tituloLectura(lecturas.find((l) => l.id === abierta.id) || abierta)}
          onClose={() => setAbierta(null)}
        >
          <p className="muted">{new Date(abierta.fechaISO).toLocaleString('es-MX')}</p>
          {abierta.origen === 'fisico' && (
            <div className="keywords">
              <Badge>Mazo físico</Badge>
            </div>
          )}
          {usaOtroMazoIA(abierta) && (
            <div className="keywords">
              <Badge>Otro mazo · IA</Badge>
            </div>
          )}
          <LecturaView lectura={abierta} onFicha={onFicha} />
        </Sheet>
      )}
      {eliminar && (
        <Sheet
          title={eliminar === 'todas' ? '¿Vaciar tu diario?' : '¿Eliminar esta lectura?'}
          onClose={() => setEliminar(null)}
          narrow
        >
          <p>
            Esta acción elimina{' '}
            {eliminar === 'todas' ? 'todas las lecturas guardadas' : 'la lectura'} de este
            dispositivo y no se puede deshacer.
          </p>
          <div className="dialog-actions">
            <Button variant="secondary" onClick={() => setEliminar(null)}>
              Conservar
            </Button>
            <Button variant="danger" onClick={borrar}>
              Eliminar
            </Button>
          </div>
        </Sheet>
      )}
    </>
  )
}
