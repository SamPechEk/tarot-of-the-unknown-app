import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Camera, Layers, BookOpen, Leaf } from 'lucide-react'
import { cartaDelDia, fechaLocal } from '../lib/cartaDelDia'
import { leer, guardar } from '../lib/storage'
import { enfocar } from '../lib/uiContract'
import { cartas, imagenCarta, type Carta } from '../data/types'
import CartaVisual from '../components/tarot/CartaVisual'
import { Badge, Button } from '../components/ui'
import { Link } from '../components/layout/AppShell'
export default function InicioPage({ onFicha }: { onFicha: (c: Carta) => void }) {
  const [fecha, setFecha] = useState(() => new Date())
  const [revelada, setRevelada] = useState(() => leer('dia-revelado', '') === fechaLocal())
  const resultado = useRef<HTMLDivElement>(null)
  const dia = fechaLocal(fecha)
  const carta = cartaDelDia(fecha)
  useEffect(() => {
    guardar('carta-del-dia', { fecha: dia, cartaId: carta.id, revelada })
  }, [dia, carta.id, revelada])
  useEffect(() => {
    const comprobar = () => {
      const ahora = new Date()
      if (fechaLocal(ahora) !== dia) {
        setFecha(ahora)
        setRevelada(leer('dia-revelado', '') === fechaLocal(ahora))
      }
    }
    const timer = setInterval(comprobar, 1000)
    window.addEventListener('focus', comprobar)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', comprobar)
    }
  }, [dia])
  function revelar() {
    setRevelada(true)
    guardar('dia-revelado', dia)
    requestAnimationFrame(() => enfocar(resultado.current))
  }
  return (
    <>
      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="little-line" /> TU PAUSA EN LO DESCONOCIDO
          </p>
          <h1>
            Entre los árboles,
            <br />
            una nueva <em>mirada.</em>
          </h1>
          <p className="hero-intro">
            Baja el ritmo. Escucha lo que aparece.
            <br />
            Un pequeño ritual para encontrarte contigo.
          </p>
          <div className="daily-label">
            <Leaf size={18} strokeWidth={1.4} />
            <span>Tu carta del día</span>
            <span className="small-dot">·</span>
            <time dateTime={dia}>
              {fecha.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}
            </time>
          </div>
          <div ref={resultado} tabIndex={-1} className="daily-reading" aria-live="polite">
            {revelada ? (
              <>
                <div className="daily-name">
                  <h2>{carta.nombre}</h2>
                  <span>{carta.numero}</span>
                </div>
                <p className="character">
                  {carta.personaje || `${carta.palo} · ${carta.elemento}`}
                </p>
                <div className="keywords">
                  {carta.palabras_clave.map((p) => (
                    <Badge key={p}>{p}</Badge>
                  ))}
                </div>
                <p className="daily-meaning">{carta.al_derecho}</p>
                <Button onClick={() => onFicha(carta)}>
                  Ver ficha completa <ArrowRight size={17} />
                </Button>
              </>
            ) : (
              <>
                <h2>Una carta, un momento para ti.</h2>
                <p className="daily-meaning">
                  Tu carta te espera al otro lado. Tócala para descubrir el mensaje de hoy.
                </p>
                <Button onClick={revelar}>
                  Descubrir mi carta <ArrowRight size={17} />
                </Button>
                <span className="daily-stable">
                  La misma carta te acompaña durante todo el día.
                </span>
              </>
            )}
          </div>
        </div>
        <div className="daily-stage">
          <span className="stage-orbit orbit-one" />
          <span className="stage-orbit orbit-two" />
          <span className="stage-spark spark-one">✦</span>
          <span className="stage-spark spark-two">✧</span>
          <div className="daily-card-wrap">
            <CartaVisual carta={carta} revelada={revelada} onReveal={revelar} />
          </div>
          <p className="card-caption">
            {revelada ? `${carta.palo} · Al derecho` : 'Toca la carta y deja que el viaje comience'}
          </p>
          <span className="stage-number">
            {revelada ? carta.numero : '78'}
            <small>{revelada ? 'TU COMPAÑERA DE HOY' : 'CAMINOS POR DESCUBRIR'}</small>
          </span>
        </div>
      </section>
      <div className="section-divider">
        <span>Elige tu siguiente paso</span>
        <i />
      </div>
      <section className="quick-links" aria-label="Explorar el tarot">
        <Link to="/tiradas" className="quick-card">
          <span className="quick-icon">
            <Layers size={22} strokeWidth={1.3} />
          </span>
          <div>
            <h2>Deja hablar a las cartas</h2>
            <p>Una pregunta. Nuevos caminos.</p>
            <span>
              Hacer una tirada <ArrowRight size={15} />
            </span>
          </div>
        </Link>
        <Link to="/escanear" className="quick-card">
          <span className="quick-icon">
            <Camera size={22} strokeWidth={1.3} />
          </span>
          <div>
            <h2>Del papel a la reflexión</h2>
            <p>Acerca tu mazo a este pequeño bosque.</p>
            <span>
              Escanear una carta <ArrowRight size={15} />
            </span>
          </div>
        </Link>
      </section>
      <section className="collection-preview">
        <div>
          <p className="eyebrow">EL MAZO DE CHRIS SMITH</p>
          <h2>
            78 historias.
            <br />
            <em>Un mismo bosque.</em>
          </h2>
          <p>Personajes y símbolos de Over the Garden Wall, carta a carta.</p>
          <Link to="/guia" className="text-link">
            Explorar la guía <BookOpen size={17} />
          </Link>
        </div>
        <div className="collection-media">
          <figure className="collection-box">
            <img
              src="/images/portada-caja.jpg"
              alt="Portada de la caja de Tarot of the Unknown"
              width="369"
              height="608"
              loading="lazy"
              decoding="async"
            />
            <figcaption>La caja del mazo físico</figcaption>
          </figure>
          <div className="preview-fan" aria-hidden="true">
            {[cartas[0], cartas[2], cartas[1]].map((c) => (
              <img key={c.id} src={imagenCarta(c)} alt="" loading="lazy" decoding="async" />
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
