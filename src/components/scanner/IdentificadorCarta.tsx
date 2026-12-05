import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Upload, Info, ScanLine, Check, ArrowLeft, LoaderCircle } from 'lucide-react'
import { type Carta, type Orientacion } from '../../data/types'
import type { Candidata } from '../../lib/scannerAlgorithm'
import { enfocar } from '../../lib/uiContract'
import { Badge, Button, Tabs } from '../ui'
import GaleriaCartas from '../tarot/GaleriaCartas'
import CartaVisual from '../tarot/CartaVisual'
import CamaraScanner from './CamaraScanner'
import CandidatasScanner from './CandidatasScanner'
export default function IdentificadorCarta({
  onConfirmar,
  permitirInvertidas = true,
  conPregunta = true,
  textoConfirmar = 'Confirmar e interpretar',
  resultado,
  onReiniciar,
  cartasUsadas,
}: {
  onConfirmar: (carta: Carta, orientacion: Orientacion, pregunta: string) => boolean | void
  permitirInvertidas?: boolean
  conPregunta?: boolean
  textoConfirmar?: string
  resultado?: ReactNode
  onReiniciar?: () => void
  cartasUsadas?: Readonly<Record<string, string>>
}) {
  const [modo, setModo] = useState<'foto' | 'manual'>('foto')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [candidatas, setCandidatas] = useState<Candidata[]>([])
  const [elegida, setElegida] = useState<Carta | null>(null)
  const [orientacion, setOrientacion] = useState<Orientacion>('derecho')
  const [pregunta, setPregunta] = useState('')
  const worker = useRef<Worker | null>(null)
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const resultRef = useRef<HTMLDivElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  useEffect(
    () => () => {
      worker.current?.terminate()
      clearTimeout(timeout.current)
    },
    [],
  )
  useEffect(() => {
    if (candidatas.length || elegida) enfocar(resultRef.current)
  }, [candidatas, elegida])
  function analizar(blob: Blob) {
    if (busy) return
    setError('')
    setElegida(null)
    setCandidatas([])
    if (blob.size > 20 * 1024 * 1024) {
      setError('La foto es muy grande. Elige una imagen de hasta 20 MB.')
      return
    }
    setBusy(true)
    worker.current?.terminate()
    clearTimeout(timeout.current)
    try {
      const w = new Worker(new URL('../../lib/scanner.worker.ts', import.meta.url), {
        type: 'module',
      })
      worker.current = w
      const finalizar = () => {
        setBusy(false)
        w.terminate()
        clearTimeout(timeout.current)
      }
      w.onmessage = (e: MessageEvent<{ candidatas?: Candidata[]; error?: string }>) => {
        finalizar()
        if (e.data.error) setError(e.data.error)
        else setCandidatas(e.data.candidatas || [])
      }
      w.onerror = () => {
        finalizar()
        setError('No se pudo analizar la foto. Puedes seleccionar tu carta manualmente.')
      }
      timeout.current = setTimeout(() => {
        finalizar()
        setError(
          'La foto tardó demasiado en procesarse. Prueba otra imagen o usa la selección manual.',
        )
      }, 20000)
      w.postMessage(blob)
    } catch {
      setBusy(false)
      setError('Este navegador no admite el análisis local. Usa la selección manual.')
    }
  }
  function seleccionar(carta: Carta, orientacion: Orientacion = 'derecho') {
    setElegida(carta)
    setOrientacion(permitirInvertidas ? orientacion : 'derecho')
  }
  function confirmar() {
    if (!elegida) return
    if (onConfirmar(elegida, permitirInvertidas ? orientacion : 'derecho', pregunta) === false)
      return
    setElegida(null)
    setCandidatas([])
  }

  return (
    <>
      <Tabs
        label="Modo de identificación"
        value={modo}
        options={[
          { value: 'foto', label: 'Escanear con foto' },
          { value: 'manual', label: 'Selección manual' },
        ]}
        onChange={(v) => {
          worker.current?.terminate()
          clearTimeout(timeout.current)
          setBusy(false)
          setModo(v)
          onReiniciar?.()
          setElegida(null)
          setError('')
        }}
      />
      <p className="scanner-notice">
        <Info size={19} />
        <span>
          La identificación automática es una sugerencia basada en la imagen. Confirma siempre tu
          carta antes de interpretarla.
        </span>
      </p>
      {resultado}
      {!elegida &&
        !resultado &&
        (modo === 'foto' ? (
          <>
            <div className="scan-layout">
              <CamaraScanner onCapture={analizar} disabled={busy} />
              <div className="upload-panel">
                <ScanLine size={36} strokeWidth={1} />
                <p className="eyebrow">DESDE TU GALERÍA</p>
                <h2>
                  También puedes
                  <br />
                  <em>subir una foto.</em>
                </h2>
                <p>
                  Una sola carta, de frente y ocupando el centro de la imagen, dará un mejor
                  resultado.
                </p>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  aria-label="Subir foto de una carta"
                  className="sr-only"
                  disabled={busy}
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) analizar(f)
                    e.target.value = ''
                  }}
                />
                <Button variant="secondary" onClick={() => fileRef.current?.click()} busy={busy}>
                  <Upload size={18} />
                  {busy ? 'Analizando foto…' : 'Subir foto'}
                </Button>
                <p className="privacy-note">
                  JPG, PNG o WebP · Hasta 20 MB
                  <br />
                  Análisis local, también sin conexión.
                </p>
                <button className="text-link" onClick={() => setModo('manual')}>
                  Prefiero elegir mi carta <ArrowLeft size={16} />
                </button>
              </div>
            </div>
            {busy && (
              <p className="analysis-status" role="status">
                <LoaderCircle className="spin" size={18} /> Buscando entre las 78 cartas…
              </p>
            )}
            {error && (
              <p className="inline-error" role="status">
                {error}
              </p>
            )}
            <div ref={resultRef} tabIndex={-1}>
              {candidatas.length > 0 && (
                <>
                  <CandidatasScanner
                    candidatas={candidatas}
                    onSelect={seleccionar}
                    cartasUsadas={cartasUsadas}
                  />
                  <Button variant="ghost" onClick={() => setModo('manual')}>
                    Ninguna coincide · Elegir manualmente
                  </Button>
                </>
              )}
            </div>
          </>
        ) : (
          <GaleriaCartas onSelect={seleccionar} compact cartasUsadas={cartasUsadas} />
        ))}
      {elegida && !resultado && (
        <section className="scanner-confirm" ref={resultRef} tabIndex={-1}>
          <div>
            <CartaVisual carta={elegida} invertida={orientacion === 'invertida'} />
          </div>
          <div>
            <Badge>Confirmación necesaria</Badge>
            <h2>¿Es esta tu carta?</h2>
            <h3>{elegida.nombre}</h3>
            <p className="character">{elegida.personaje || elegida.palo}</p>
            {permitirInvertidas ? (
              <Tabs
                label="Orientación de la carta"
                value={orientacion}
                options={[
                  { value: 'derecho', label: 'Al derecho' },
                  { value: 'invertida', label: 'Invertida' },
                ]}
                onChange={setOrientacion}
              />
            ) : (
              <p className="orientation-fixed">
                Al derecho · Las cartas invertidas están desactivadas para esta tirada.
              </p>
            )}
            {conPregunta && (
              <label className="field-label">
                Tu pregunta (opcional)
                <textarea
                  maxLength={300}
                  rows={2}
                  value={pregunta}
                  placeholder="¿Qué te gustaría explorar?"
                  onChange={(e) => setPregunta(e.target.value)}
                />
              </label>
            )}
            <Button onClick={confirmar}>
              <Check size={18} />
              {textoConfirmar}
            </Button>
            <Button variant="ghost" onClick={() => setElegida(null)}>
              Elegir otra carta
            </Button>
          </div>
        </section>
      )}
    </>
  )
}
