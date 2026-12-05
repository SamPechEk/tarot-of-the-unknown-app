import { useEffect, useRef, useState } from 'react'
import { Layers, ArrowDown, Shuffle } from 'lucide-react'
import { type Carta, type Lectura, type TipoTirada } from '../data/types'
import { barajar, iniciarBarajaLibre, sacarCartaLibre, type BarajaLibre } from '../lib/baraja'
import { leer, guardar } from '../lib/storage'
import { enfocar } from '../lib/uiContract'
import { Button, Tabs } from '../components/ui'
import LecturaView from '../components/tarot/LecturaView'
import MazoFisico from '../components/tarot/MazoFisico'
import TiradaLibreDigital from '../components/tarot/TiradaLibreDigital'
const tipos = [
  { tipo: 'dia', titulo: 'Carta del día', n: '01', texto: 'Una pausa. Un mensaje principal.' },
  {
    tipo: 'tres_cartas',
    titulo: 'Pasado · Presente · Futuro',
    n: '03',
    texto: 'El camino que te trajo hasta aquí.',
  },
  { tipo: 'cruz_celta', titulo: 'Cruz Celta', n: '10', texto: 'Una mirada amplia a tu momento.' },
  {
    tipo: 'libre',
    titulo: 'Tirada libre',
    n: '↝',
    texto: 'Pregunta y ve sacando cartas, una por una, hasta que sientas que tienes tu respuesta',
  },
] as const
export default function TiradasPage({ onFicha }: { onFicha: (c: Carta) => void }) {
  const [tipo, setTipo] = useState<TipoTirada>('tres_cartas')
  const [modo, setModo] = useState<'digital' | 'fisico'>(() =>
    leer<string>('modo-tirada', 'digital') === 'fisico' ? 'fisico' : 'digital',
  )
  const [fisica, setFisica] = useState<{
    id: string
    tipo: TipoTirada
    pregunta: string
    invertidas: boolean
  } | null>(null)
  const [pregunta, setPregunta] = useState('')
  const [libreDigital, setLibreDigital] = useState<{
    id: string
    pregunta: string
    invertidas: boolean
    inicial: BarajaLibre
  } | null>(null)
  const [invertidas, setInvertidas] = useState(() => leer<boolean>('invertidas', false) === true)
  const [busy, setBusy] = useState(false)
  const [ampliando, setAmpliando] = useState(false)
  const [lectura, setLectura] = useState<Lectura | null>(null)
  const resultado = useRef<HTMLHeadingElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const bloqueado = busy || fisica !== null || libreDigital !== null || ampliando
  useEffect(() => () => clearTimeout(timer.current), [])
  function tirar() {
    if (busy) return
    if (modo === 'fisico') {
      setLectura(null)
      setFisica({ id: crypto.randomUUID(), tipo, pregunta: pregunta.trim(), invertidas })
      return
    }
    setBusy(true)
    timer.current = setTimeout(
      () => {
        if (tipo === 'libre') {
          setLectura(null)
          setLibreDigital({
            id: crypto.randomUUID(),
            pregunta: pregunta.trim(),
            invertidas,
            inicial: sacarCartaLibre(iniciarBarajaLibre(), invertidas),
          })
        } else
          setLectura({
            id: crypto.randomUUID(),
            fechaISO: new Date().toISOString(),
            tipo,
            origen: 'digital',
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
      <div className="spread-mode">
        <Tabs
          label="Origen de las cartas"
          value={modo}
          disabled={bloqueado}
          options={[
            { value: 'digital', label: 'Barajar en la app' },
            { value: 'fisico', label: 'Usar mi mazo físico' },
          ]}
          onChange={(value) => {
            setModo(value)
            guardar('modo-tirada', value)
            setLectura(null)
          }}
        />
      </div>
      <section className={`spread-setup ${busy ? 'shuffling' : ''}`}>
        <div className="spread-types" role="group" aria-label="Tipo de tirada">
          {tipos.map((t) => (
            <button
              type="button"
              className={tipo === t.tipo ? 'selected' : ''}
              aria-pressed={tipo === t.tipo}
              disabled={bloqueado}
              key={t.tipo}
              onClick={() => setTipo(t.tipo)}
            >
              <span className="type-number">
                {t.n}
                <small>
                  {t.tipo === 'libre' ? 'A TU RITMO' : t.n === '01' ? 'CARTA' : 'CARTAS'}
                </small>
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
              disabled={bloqueado}
            />
            <small>{pregunta.length}/300</small>
          </label>
          <div className="spread-form-bottom">
            <label className="switch-label">
              <input
                type="checkbox"
                role="switch"
                checked={invertidas}
                disabled={bloqueado}
                onChange={(e) => {
                  setInvertidas(e.target.checked)
                  guardar('invertidas', e.target.checked)
                }}
              />
              <span className="switch-track" />
              <span>
                Incluir cartas invertidas
                <small>
                  {modo === 'fisico'
                    ? 'Tú indicas cómo está cada carta en la mesa'
                    : 'Un 30 % de probabilidad por carta'}
                </small>
              </span>
            </label>
            <Button
              onClick={tirar}
              busy={busy}
              disabled={fisica !== null || libreDigital !== null || ampliando}
            >
              <Shuffle size={18} />
              {modo === 'fisico'
                ? 'Preparar mi tirada'
                : busy
                  ? 'Barajando…'
                  : libreDigital || ampliando
                    ? 'Lectura en curso'
                    : tipo === 'libre'
                      ? 'Sacar una carta'
                      : lectura
                        ? 'Volver a barajar'
                        : 'Barajar y comenzar'}
            </Button>
          </div>
        </div>
      </section>
      {libreDigital ? (
        <TiradaLibreDigital
          key={libreDigital.id}
          {...libreDigital}
          onCancelar={() => setLibreDigital(null)}
          onFicha={onFicha}
          onCompletar={(nueva) => {
            setLibreDigital(null)
            setLectura(nueva)
          }}
        />
      ) : fisica ? (
        <MazoFisico
          key={fisica.id}
          {...fisica}
          onCancelar={() => setFisica(null)}
          onCompletar={(nueva) => {
            setFisica(null)
            setLectura(nueva)
          }}
        />
      ) : lectura ? (
        <section className="spread-results">
          <div className="section-divider">
            <span>Las cartas sobre la mesa</span>
            <ArrowDown size={16} />
          </div>
          <h2 ref={resultado} tabIndex={-1} className="results-title">
            {lectura.origen === 'fisico' ? (
              <>
                Las cartas de <em>tu mazo.</em>
              </>
            ) : lectura.tipo === 'libre' ? (
              <>
                Tu historia, <em>carta a carta.</em>
              </>
            ) : (
              <>
                Descúbrelas <em>a tu ritmo.</em>
              </>
            )}
          </h2>
          <LecturaView
            key={lectura.id}
            lectura={lectura}
            bocaAbajo={lectura.origen !== 'fisico' && lectura.tipo !== 'libre'}
            guardarAlCompletar
            onEditingChange={setAmpliando}
            onFicha={onFicha}
          />
        </section>
      ) : (
        <div className="ritual-note">
          <Layers size={22} strokeWidth={1.2} />
          <p>
            No hay prisa por conocer la respuesta.
            <br />
            <span>
              {tipo === 'libre'
                ? 'En la tirada libre, tú decides cuándo terminar y guardar.'
                : 'Tus lecturas se guardan cuando revelas todas las cartas.'}
            </span>
          </p>
        </div>
      )}
    </>
  )
}
