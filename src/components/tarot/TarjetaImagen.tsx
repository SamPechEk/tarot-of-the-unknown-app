import { useRef, useState } from 'react'
import { Maximize2, Minimize2 } from 'lucide-react'
import { Button, Sheet } from '../ui'
import { enfocar } from '../../lib/uiContract'
import './tarjetasMazo.css'

export default function TarjetaImagen({ titulo, src }: { titulo: string; src: string }) {
  const [abierta, setAbierta] = useState(false)
  return (
    <>
      <button
        type="button"
        className="extra-image-card"
        aria-label={`Ampliar ${titulo} Toca para ampliar`}
        onClick={() => setAbierta(true)}
      >
        <img src={src} alt="" width="440" height="745" loading="lazy" decoding="async" />
        <span className="extra-card-title">{titulo}</span>{' '}
        <span className="extra-card-hint">
          Toca para ampliar <Maximize2 size={14} aria-hidden="true" />
        </span>
      </button>
      {abierta && <VisorImagen titulo={titulo} src={src} onClose={() => setAbierta(false)} />}
    </>
  )
}

function VisorImagen({
  titulo,
  src,
  onClose,
}: {
  titulo: string
  src: string
  onClose: () => void
}) {
  const [ampliada, setAmpliada] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(false)
  const [intento, setIntento] = useState(0)
  const zona = useRef<HTMLDivElement>(null)
  return (
    <Sheet title={titulo} onClose={onClose} className="image-viewer">
      <div className="image-viewer-toolbar">
        <p>Foto del mazo físico · Texto original en inglés.</p>
        <Button
          variant="secondary"
          disabled={cargando || error}
          onClick={() => {
            setAmpliada(!ampliada)
            requestAnimationFrame(() => {
              zona.current?.scrollTo(0, 0)
              enfocar(zona.current)
            })
          }}
        >
          {ampliada ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          {ampliada ? 'Ver imagen completa' : 'Ampliar imagen'}
        </Button>
      </div>
      <p className="image-viewer-help" aria-live="polite">
        {ampliada
          ? 'Desliza la imagen para recorrerla.'
          : 'La tarjeta se muestra completa, sin recortar.'}
      </p>
      <div
        ref={zona}
        tabIndex={0}
        role="region"
        aria-label={`Imagen de ${titulo}`}
        className={`image-viewer-stage ${ampliada ? 'is-zoomed' : ''}`}
        aria-busy={cargando}
      >
        {cargando && <p role="status">Cargando imagen…</p>}
        {error ? (
          <div className="image-viewer-error">
            <p role="status">No pudimos abrir esta imagen. Puedes intentarlo otra vez.</p>
            <Button
              onClick={() => {
                setCargando(true)
                setError(false)
                setIntento((i) => i + 1)
              }}
            >
              Reintentar
            </Button>
          </div>
        ) : (
          <img
            key={intento}
            src={src}
            alt={`${titulo}, tarjeta del mazo físico con texto en inglés`}
            onLoad={() => setCargando(false)}
            onError={() => {
              setCargando(false)
              setError(true)
            }}
          />
        )}
      </div>
    </Sheet>
  )
}
