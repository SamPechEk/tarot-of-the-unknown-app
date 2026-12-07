import { useEffect, useRef } from 'react'
import { ArrowRight, BookOpen } from 'lucide-react'
import { lecciones } from '../data/aprende'
import { Link } from '../components/layout/AppShell'
import TarjetaImagen from '../components/tarot/TarjetaImagen'
import { enfocar } from '../lib/uiContract'
const referencias = [
  ['arcanos-mayores-1', 'Arcanos Mayores (0–X)'],
  ['arcanos-mayores-2', 'Arcanos Mayores (XI–XXI)'],
  ['copas', 'Copas'],
  ['hachas', 'Hachas'],
  ['pentaculos', 'Pentáculos'],
  ['bastos', 'Bastos'],
] as const
export default function AprendePage() {
  const referencia = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    if (location.hash !== '#referencia-rapida') return
    const frame = requestAnimationFrame(() => {
      referencia.current?.scrollIntoView({ block: 'start' })
      enfocar(referencia.current)
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <>
      <header className="page-heading">
        <p className="eyebrow">NO NECESITAS SABER EL CAMINO</p>
        <h1>
          Aprende a <em>mirar.</em>
        </h1>
        <p>Unos primeros pasos para acercarte a las cartas con curiosidad.</p>
      </header>
      <div className="learn-layout">
        <aside className="learn-aside">
          <BookOpen size={40} strokeWidth={1} />
          <h2>
            El viaje empieza
            <br />
            con una pregunta.
          </h2>
          <p>
            Ve a tu ritmo. Puedes volver a esta guía siempre que lo necesites, incluso sin conexión.
          </p>
          <Link to="/tiradas" className="text-link">
            Mi primera tirada <ArrowRight size={17} />
          </Link>
          <Link to="/manual" className="text-link">
            Manual de la app <ArrowRight size={17} />
          </Link>
        </aside>
        <div className="lessons">
          {lecciones.map((l, i) => (
            <details key={l.titulo} open={i === 0}>
              <summary>
                <span>0{i + 1}</span>
                <h2>{l.titulo}</h2>
                <b aria-hidden="true">+</b>
              </summary>
              <p>{l.texto}</p>
            </details>
          ))}
        </div>
      </div>
      <section className="quick-reference" aria-labelledby="referencia-rapida">
        <p className="eyebrow">LAS TARJETAS QUE ACOMPAÑAN AL MAZO</p>
        <h2 ref={referencia} id="referencia-rapida" tabIndex={-1}>
          Referencia rápida del mazo
        </h2>
        <p>
          Estas son las seis tarjetas de palabras clave que trae el mazo físico. Puedes consultarlas
          mientras aprendes. Conservan su texto original en inglés; toca una tarjeta para verla
          completa y ampliarla.
        </p>
        <div className="reference-gallery">
          {referencias.map(([archivo, titulo]) => (
            <TarjetaImagen
              key={archivo}
              titulo={titulo}
              src={`/images/extras/extras-${archivo}.jpg`}
            />
          ))}
        </div>
      </section>
      <p className="attribution">
        <Link to="/creditos" className="text-link">
          Créditos y atribuciones <ArrowRight size={17} />
        </Link>
        <br />
        Tarot of the Unknown · Chris Smith / Quarter Press.
        <br />
        Inspirado en Over the Garden Wall. Proyecto personal sin afiliación.
      </p>
    </>
  )
}
