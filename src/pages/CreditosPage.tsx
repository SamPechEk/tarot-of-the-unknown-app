export default function CreditosPage() {
  return (
    <>
      <header className="page-heading">
        <p className="eyebrow">LAS PERSONAS DETRÁS DEL VIAJE</p>
        <h1>
          Créditos y <em>atribuciones.</em>
        </h1>
        <p>Las fuentes que hacen posible este pequeño refugio.</p>
      </header>
      <div className="credits-list">
        <section>
          <h2>El mazo</h2>
          <p>
            <em>Tarot of the Unknown</em>, de <strong>Chris Smith (Quarter Press)</strong>.
          </p>
          <a
            href="https://quarterpress.com/"
            target="_blank"
            rel="noreferrer"
            className="text-link"
          >
            Quarter Press
          </a>
          <p>
            Guía oficial: <em>Completely Traversing the Unknown</em>, Christopher Smith, Quarter
            Press, 2024. ISBN 9781952730122.
          </p>
          <div className="credits-deck-extras">
            <div>
              <h3>Gracias a la comunidad</h3>
              <TarjetaImagen
                titulo="Agradecimiento a la comunidad"
                src="/images/extras/extras-gracias.jpg"
              />
            </div>
            <div>
              <h3>Chris Smith, el artista</h3>
              <TarjetaImagen
                titulo="Sobre el artista: Chris Smith"
                src="/images/extras/extras-artista.jpg"
              />
              <a
                href="https://www.quarterpress.com"
                target="_blank"
                rel="noreferrer"
                className="text-link"
              >
                Sitio de Chris Smith en Quarter Press
              </a>
            </div>
          </div>
        </section>
        <section>
          <h2>Inspiración</h2>
          <p>
            La serie <em>Over the Garden Wall</em> (Cartoon Network), cuyos personajes y mundo
            ilustran las cartas.
          </p>
        </section>
        <section>
          <h2>Imágenes y significados base</h2>
          <p>
            <strong>Elvi Tarot</strong>: las 78 imágenes y la guía de significados en la que se basó
            la guía en español de esta app.
          </p>
          <a
            className="text-link"
            href="https://elvitarot.com/blog/tarot-of-the-unknown-card-meanings"
            target="_blank"
            rel="noreferrer"
          >
            Guía de significados de Elvi Tarot
          </a>
          <a
            className="text-link"
            href="https://elvitarot.com/decks/tarot/tarot-of-the-unknown"
            target="_blank"
            rel="noreferrer"
          >
            El mazo en Elvi Tarot
          </a>
        </section>
        <section>
          <h2>Estructura de los significados</h2>
          <p>
            Tradición <strong>Rider-Waite-Smith</strong>, de A. E. Waite y Pamela Colman Smith
            (1909), en la que se apoya este mazo.
          </p>
        </section>
        <section>
          <h2>La app</h2>
          <p>
            Hecha por{' '}
            <a href="https://github.com/SamPechEk" target="_blank" rel="noreferrer">
              Samuel Pech Ek
            </a>
            .
          </p>
        </section>
      </div>
      <p className="attribution">
        App no oficial, sin afiliación con Quarter Press, Cartoon Network ni Elvi Tarot. Las
        imágenes y los significados pertenecen a sus autores.
      </p>
    </>
  )
}
import TarjetaImagen from '../components/tarot/TarjetaImagen'
