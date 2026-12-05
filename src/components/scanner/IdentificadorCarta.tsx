import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Upload, Info, ScanLine, Check, ArrowLeft, LoaderCircle, RotateCcw } from 'lucide-react'
import { type Carta, type Orientacion } from '../../data/types'
import { confianza, type Candidata, type Firma } from '../../lib/scannerAlgorithm'
import type { Region } from '../../lib/scannerImagen'
import { recordarCorreccion, referenciasPersonales } from '../../lib/scannerPersonal'
import { enfocar } from '../../lib/uiContract'
import { Badge, Button, Tabs } from '../ui'
import GaleriaCartas from '../tarot/GaleriaCartas'
import CartaVisual from '../tarot/CartaVisual'
import CamaraScanner from './CamaraScanner'
import CandidatasScanner from './CandidatasScanner'
type Analisis = { candidatas?: Candidata[]; firma?: Firma; opuesta?: Firma; error?: string }
export default function IdentificadorCarta({
  onConfirmar,
  permitirInvertidas = true,
  conPregunta = true,
  textoConfirmar = 'Confirmar e interpretar',
  resultado,
  onReiniciar,
  cartasUsadas,
  onCameraActive,
}: {
  onConfirmar: (carta: Carta, orientacion: Orientacion, pregunta: string) => boolean | void
  permitirInvertidas?: boolean
  conPregunta?: boolean
  textoConfirmar?: string
  resultado?: ReactNode
  onReiniciar?: () => void
  cartasUsadas?: Readonly<Record<string, string>>
  onCameraActive?: (activa: boolean) => void
}) {
  const [modo, setModo] = useState<'foto' | 'manual'>('foto'),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('')
  const [candidatas, setCandidatas] = useState<Candidata[]>([]),
    [analizada, setAnalizada] = useState(false),
    [reinicio, setReinicio] = useState(0)
  const [elegida, setElegida] = useState<Carta | null>(null),
    [orientacion, setOrientacion] = useState<Orientacion>('derecho'),
    [pregunta, setPregunta] = useState('')
  const worker = useRef<Worker | null>(null),
    timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const resultadoRef = useRef<HTMLDivElement>(null),
    camaraRef = useRef<HTMLDivElement>(null),
    confirmRef = useRef<HTMLElement>(null),
    fileRef = useRef<HTMLInputElement>(null)
  const ultimo = useRef<Analisis | null>(null)
  useEffect(
    () => () => {
      worker.current?.terminate()
      clearTimeout(timeout.current)
    },
    [],
  )
  useEffect(() => {
    const destino = elegida ? confirmRef.current : analizada ? resultadoRef.current : null
    if (destino) {
      enfocar(destino)
      destino.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'start',
      })
    }
  }, [analizada, elegida])
  function analizar(blob: Blob, encuadre?: Region) {
    if (busy) return
    setError('')
    setElegida(null)
    setCandidatas([])
    setAnalizada(false)
    ultimo.current = null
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
      w.onmessage = (e: MessageEvent<Analisis>) => {
        finalizar()
        if (e.data.error) setError(e.data.error)
        else {
          ultimo.current = e.data
          setCandidatas(e.data.candidatas || [])
          setAnalizada(true)
        }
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
      w.postMessage({ foto: blob, encuadre, personales: referenciasPersonales() })
    } catch {
      setBusy(false)
      setError('Este navegador no admite el análisis local. Usa la selección manual.')
    }
  }
  function seleccionar(carta: Carta, o: Orientacion = 'derecho') {
    setElegida(carta)
    setOrientacion(permitirInvertidas ? o : 'derecho')
  }
  function confirmar() {
    if (!elegida) return
    const o = permitirInvertidas ? orientacion : 'derecho'
    if (onConfirmar(elegida, o, pregunta) === false) return
    const a = ultimo.current
    if (a?.firma && a.opuesta && a.candidatas?.[0]?.cartaId !== elegida.id)
      recordarCorreccion(elegida.id, o, a.firma, a.opuesta)
    ultimo.current = null
    setElegida(null)
    setCandidatas([])
    setAnalizada(false)
    setReinicio((n) => n + 1)
  }
  function retomar() {
    setElegida(null)
    setCandidatas([])
    setAnalizada(false)
    setError('')
    setReinicio((n) => n + 1)
    requestAnimationFrame(() => {
      const visor = camaraRef.current?.querySelector<HTMLDivElement>('.camera-viewport') || null
      enfocar(visor)
      visor?.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'center',
      })
    })
  }
  function cambiar(v: 'foto' | 'manual') {
    worker.current?.terminate()
    clearTimeout(timeout.current)
    setBusy(false)
    setModo(v)
    onReiniciar?.()
    setElegida(null)
    setError('')
    if (v === 'foto') retomar()
  }
  const fiabilidad = confianza(candidatas),
    mostrarFoto = modo === 'foto' && !resultado && !elegida && !analizada
  return (
    <>
      <Tabs
        label="Modo de identificación"
        value={modo}
        options={[
          { value: 'foto', label: 'Escanear con foto' },
          { value: 'manual', label: 'Selección manual' },
        ]}
        onChange={cambiar}
      />
      <p className="scanner-notice">
        <Info size={19} />
        <span>
          La identificación automática es una sugerencia basada en la imagen. Confirma siempre tu
          carta antes de interpretarla.
        </span>
      </p>
      {resultado}
      <div className="scan-layout" hidden={!mostrarFoto} ref={camaraRef}>
        <CamaraScanner
          onCapture={analizar}
          disabled={busy}
          visible={mostrarFoto}
          habilitada={modo === 'foto' && !resultado}
          reinicio={reinicio}
          onActiveChange={onCameraActive}
        />
        <div className="upload-panel">
          <ScanLine size={36} strokeWidth={1} />
          <p className="eyebrow">DESDE TU GALERÍA</p>
          <h2>
            También puedes
            <br />
            <em>subir una foto.</em>
          </h2>
          <p>
            Una sola carta, de frente y ocupando el centro de la imagen, dará un mejor resultado.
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
            {busy ? 'Analizando tu carta…' : 'Subir foto'}
          </Button>
          <p className="privacy-note">
            JPG, PNG o WebP · Hasta 20 MB
            <br />
            Análisis local, también sin conexión.
          </p>
          <button className="text-link" onClick={() => cambiar('manual')}>
            Prefiero elegir mi carta <ArrowLeft size={16} />
          </button>
        </div>
      </div>
      {busy && (
        <p className="analysis-status" role="status">
          <LoaderCircle className="spin" size={18} />
          Analizando tu carta…
        </p>
      )}
      {error && (
        <p className="inline-error" role="status">
          {error}
        </p>
      )}
      {modo === 'foto' && analizada && !elegida && !resultado && (
        <div ref={resultadoRef} className="scanner-results" tabIndex={-1}>
          {fiabilidad.baja ? (
            <section className="scanner-uncertain">
              <h2>No logré identificarla con seguridad</h2>
              <p>
                No logré identificarla, probemos de nuevo. Llena el encuadre, evita reflejos y busca
                más luz.
              </p>
              <Button onClick={retomar}>
                <RotateCcw size={17} />
                Volver a escanear
              </Button>
            </section>
          ) : (
            <>
              {fiabilidad.ambigua && (
                <p className="scanner-ambiguity" role="status">
                  Estas dos se parecen mucho, revisa cuál es
                </p>
              )}
              <CandidatasScanner
                candidatas={candidatas}
                onSelect={seleccionar}
                cartasUsadas={cartasUsadas}
              />
              <Button variant="secondary" onClick={retomar}>
                <RotateCcw size={17} />
                Ninguna es mi carta
              </Button>
            </>
          )}
          <Button variant="ghost" onClick={() => cambiar('manual')}>
            Prefiero elegir mi carta
          </Button>
        </div>
      )}
      {modo === 'manual' && !elegida && !resultado && (
        <GaleriaCartas onSelect={seleccionar} compact cartasUsadas={cartasUsadas} />
      )}
      {elegida && !resultado && (
        <section className="scanner-confirm" ref={confirmRef} tabIndex={-1}>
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
