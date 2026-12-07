import { ArrowRight, BookOpen } from 'lucide-react'
import { lecciones } from '../data/aprende'
import { Link } from '../components/layout/AppShell'
export default function AprendePage() {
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
