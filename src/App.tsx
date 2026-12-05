import datos from './data/cartas.json'

type Carta = {
  id: string
  numero: string
  nombre: string
  personaje: string
  palo: string
  palo_id: string
  elemento: string | null
  imagen: string
  palabras_clave: string[]
  al_derecho: string
  invertida: string
}

const cartas = (datos as { cartas: Carta[] }).cartas

// Pantalla inicial del scaffold: rejilla con las 78 cartas desde cartas.json.
// Las imágenes aparecen tras correr `npm run download-images` (ver README).
// La app completa (guía, tiradas, escáner e interpretación por IA) se construye
// con Codex a partir del prompt maestro.
export default function App() {
  return (
    <div className="min-h-screen bg-bosque text-crema">
      <header className="mx-auto max-w-6xl px-4 pt-10 pb-6 text-center">
        <p className="text-xs tracking-[0.3em] uppercase text-ambar">
          Over the Garden Wall · Quarter Press
        </p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl">Tarot of the Unknown</h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-crema/70">
          Guía en español de las 78 cartas del mazo de Chris Smith, con tiradas, escáner de
          cartas e interpretación por IA. La app completa se construye con Codex.
        </p>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-16">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {cartas.map((carta) => (
            <article
              key={carta.id}
              className="rounded-lg border border-ambar/30 bg-bosque-claro/60 p-3"
            >
              <img
                src={`/cartas/${carta.id}.jpg`}
                alt={carta.nombre}
                loading="lazy"
                className="aspect-[5/9] w-full rounded object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
              <h2 className="mt-2 font-display text-base">
                {carta.numero} · {carta.nombre}
              </h2>
              {carta.personaje && (
                <p className="text-xs italic text-ambar/90">«{carta.personaje}»</p>
              )}
              <p className="mt-1 text-xs text-crema/70">{carta.palabras_clave.join(' · ')}</p>
            </article>
          ))}
        </div>
      </main>
      <footer className="border-t border-ambar/20 py-6 text-center text-xs text-crema/60">
        Hecho por{' '}
        <a
          href="https://github.com/SamPechEk"
          target="_blank"
          rel="noreferrer"
          className="text-ambar underline underline-offset-2"
        >
          Samuel Pech Ek
        </a>
      </footer>
    </div>
  )
}
