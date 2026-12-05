import { useEffect, useRef, useState } from 'react'
import { Layers, ArrowDown, Shuffle } from 'lucide-react'
import { type Carta, type Lectura, type TipoTirada } from '../data/types'
import { barajar } from '../lib/baraja'
import { leer, guardar } from '../lib/storage'
import { enfocar } from '../lib/uiContract'
import { Button } from '../components/ui'
import LecturaView from '../components/tarot/LecturaView'
const tipos = [
  { tipo: 'dia', titulo: 'Carta del día', n: '01', texto: 'Una pausa. Un mensaje principal.' },
  {
    tipo: 'tres_cartas',
    titulo: 'Pasado · Presente · Futuro',
    n: '03',
    texto: 'El camino que te trajo hasta aquí.',
  },
  { tipo: 'cruz_celta', titulo: 'Cruz Celta', n: '10', texto: 'Una mirada amplia a tu momento.' },
] as const
export default function TiradasPage({ onFicha }: { onFicha: (c: Carta) => void }) {
  const [tipo, setTipo] = useState<TipoTirada>('tres_cartas')
  const [pregunta, setPregunta] = useState('')
  const [invertidas, setInvertidas] = useState(() => leer<boolean>('invertidas', false) === true)
  const [busy, setBusy] = useState(false)
  const [lectura, setLectura] = useState<Lectura | null>(null)
  const resultado = useRef<HTMLHeadingElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  function tirar() {
    if (busy) return
    setBusy(true)
    timer.current = setTimeout(
      () => {
        setLectura({
          id: crypto.randomUUID(),
          fechaISO: new Date().toISOString(),
          tipo,
          pregunta: pregunta.trim(),
          cartas: barajar(tipo, invertidas),
          ia: {},
        })
        setBusy(false)
        requestAnimationFrame(() => {
          enfocar(resultado.current)
          resultado.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
        })
      },
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 750,
    )
  }
  return (
    <>
      <header className="page-heading">
        <p className="eyebrow">ABRE UN ESPACIO PARA TI</p>
        <h1>
          ¿Qué te trae <em>al bosque?</em>
        </h1>
        <p>Elige una tirada, respira y deja que las cartas encuentren su lugar.</p>
      </header>
      <section className={`spread-setup ${busy ? 'shuffling' : ''}`}>
        <div className="spread-types" role="group" aria-label="Tipo de tirada">
          {tipos.map((t) => (
            <button
              type="button"
              className={tipo === t.tipo ? 'selected' : ''}
              aria-pressed={tipo === t.tipo}
              disabled={busy}
              key={t.tipo}
              onClick={() => setTipo(t.tipo)}
            >
              <span className="type-number">
                {t.n}
                <small>{t.n === '01' ? 'CARTA' : 'CARTAS'}</small>
              </span>
              <strong>{t.titulo}</strong>
              <span>{t.texto}</span>
              <i />
            </button>
          ))}
        </div>
        <div className="spread-form">
          <label className="field-label">
            Tu pregunta <span className="muted">(opcional)</span>
            <textarea
              placeholder="¿Qué me gustaría comprender hoy?"
              maxLength={300}
              rows={2}
              value={pregunta}
              onChange={(e) => setPregunta(e.target.value)}
              disabled={busy}
            />
            <small>{pregunta.length}/300</small>
          </label>
          <div className="spread-form-bottom">
            <label className="switch-label">
              <input
                type="checkbox"
                role="switch"
                checked={invertidas}
                disabled={busy}
                onChange={(e) => {
                  setInvertidas(e.target.checked)
                  guardar('invertidas', e.target.checked)
                }}
              />
              <span className="switch-track" />
              <span>
                Incluir cartas invertidas<small>Un 30 % de probabilidad por carta</small>
              </span>
            </label>
            <Button onClick={tirar} busy={busy}>
              <Shuffle size={18} />
              {busy ? 'Barajando…' : lectura ? 'Volver a barajar' : 'Barajar y comenzar'}
            </Button>
          </div>
        </div>
      </section>
      {lectura ? (
        <section className="spread-results">
          <div className="section-divider">
            <span>Las cartas sobre la mesa</span>
            <ArrowDown size={16} />
          </div>
          <h2 ref={resultado} tabIndex={-1} className="results-title">
            Descúbrelas <em>a tu ritmo.</em>
          </h2>
          <LecturaView
            key={lectura.id}
            lectura={lectura}
            bocaAbajo
            guardarAlCompletar
            onFicha={onFicha}
          />
        </section>
      ) : (
        <div className="ritual-note">
          <Layers size={22} strokeWidth={1.2} />
          <p>
            No hay prisa por conocer la respuesta.
            <br />
            <span>Tus lecturas se guardan cuando revelas todas las cartas.</span>
          </p>
        </div>
      )}
    </>
  )
}
