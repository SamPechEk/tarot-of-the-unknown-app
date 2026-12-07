import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Upload, Info, ScanLine, Check, ArrowLeft, LoaderCircle, RotateCcw } from 'lucide-react'
import {
  cartaPorId,
  imagenCarta,
  type Carta,
  type Orientacion,
  type ProcedenciaCarta,
  type RespuestaIdentificar,
} from '../../data/types'
import { identificarFotoIA } from '../../lib/identificarClient'
import { confianza, type Candidata, type Firma } from '../../lib/scannerAlgorithm'
import type { Region } from '../../lib/scannerImagen'
import { recordarCorreccion, referenciasPersonales } from '../../lib/scannerPersonal'
import { enfocar, avisar } from '../../lib/uiContract'
import { Badge, Button, Tabs } from '../ui'
import GaleriaCartas from '../tarot/GaleriaCartas'
import CartaVisual from '../tarot/CartaVisual'
import CamaraScanner from './CamaraScanner'
import CandidatasScanner from './CandidatasScanner'
import BotonSeleccionCarta from '../tarot/BotonSeleccionCarta'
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
  onConfirmar: (
    carta: Carta,
    orientacion: Orientacion,
    pregunta: string,
    procedencia?: ProcedenciaCarta,
  ) => boolean | void
  permitirInvertidas?: boolean
  conPregunta?: boolean
  textoConfirmar?: string
  resultado?: ReactNode
  onReiniciar?: () => void
  cartasUsadas?: Readonly<Record<string, string>>
  onCameraActive?: (activa: boolean) => void
}) {
  const [modo, setModo] = useState<'foto' | 'manual' | 'ia'>('foto'),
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
  const errorRef = useRef<HTMLParagraphElement>(null)
  const peticionIA = useRef<AbortController | null>(null)
  const [identificacionIA, setIdentificacionIA] = useState<RespuestaIdentificar | null>(null)
  const [procedencia, setProcedencia] = useState<ProcedenciaCarta | undefined>()
  useEffect(
    () => () => {
      worker.current?.terminate()
      clearTimeout(timeout.current)
      peticionIA.current?.abort()
    },
    [],
  )
  useEffect(() => {
    if (error && modo === 'ia') {
      enfocar(errorRef.current)
      errorRef.current?.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'center',
      })
    }
  }, [error, modo])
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
    if (busy || peticionIA.current) return
    setError('')
    setElegida(null)
    setCandidatas([])
    setAnalizada(false)
    ultimo.current = null
    setIdentificacionIA(null)
    setProcedencia(undefined)
    if (blob.size > 20 * 1024 * 1024) {
      setError('La foto es muy grande. Elige una imagen de hasta 20 MB.')
      return
    }
    setBusy(true)
    if (modo === 'ia') {
      const controller = new AbortController()
      peticionIA.current = controller
      identificarFotoIA(blob, controller.signal, encuadre)
        .then((d) => {
          if (peticionIA.current !== controller || controller.signal.aborted) return
          setIdentificacionIA(d)
          setAnalizada(true)
        })
        .catch((e) => {
          if (peticionIA.current === controller && !controller.signal.aborted)
            setError((e as Error).message)
        })
        .finally(() => {
          if (peticionIA.current === controller) {
            peticionIA.current = null
            setBusy(false)
          }
        })
      return
    }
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
    setProcedencia(undefined)
    setElegida(carta)
    setOrientacion(permitirInvertidas ? o : 'derecho')
  }
  function confirmar() {
    if (!elegida) return
    if (cartasUsadas?.[elegida.id]) {
      avisar(cartasUsadas[elegida.id], `duplicada-${elegida.id}`)
      return
    }
    const o = permitirInvertidas ? orientacion : 'derecho'
    if (onConfirmar(elegida, o, pregunta, procedencia) === false) return
    const a = ultimo.current
    if (a?.firma && a.opuesta && a.candidatas?.[0]?.cartaId !== elegida.id)
      recordarCorreccion(elegida.id, o, a.firma, a.opuesta)
    ultimo.current = null
    setElegida(null)
    setCandidatas([])
    setAnalizada(false)
    setIdentificacionIA(null)
    setProcedencia(undefined)
    setReinicio((n) => n + 1)
  }
  function retomar() {
    setElegida(null)
    setCandidatas([])
    setAnalizada(false)
    setError('')
    setIdentificacionIA(null)
    setProcedencia(undefined)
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
  function cambiar(v: 'foto' | 'manual' | 'ia') {
    peticionIA.current?.abort()
    peticionIA.current = null
    worker.current?.terminate()
    clearTimeout(timeout.current)
    setBusy(false)
    setModo(v)
    onReiniciar?.()
    setElegida(null)
    setError('')
    retomar()
  }
  const fiabilidad = confianza(candidatas),
    mostrarFoto = modo !== 'manual' && !resultado && !elegida && !analizada
  return (
    <>
      <div className="identification-modes">
        <Tabs
          label="Modo de identificación"
          value={modo}
          options={[
            { value: 'foto', label: 'Escanear con foto' },
            { value: 'manual', label: 'Selección manual' },
            { value: 'ia', label: 'Otro mazo (IA)' },
          ]}
          onChange={cambiar}
        />
      </div>
      {modo === 'ia' && (
        <p className="scanner-ai-privacy">
          La foto se envía a Gemini solo para identificar la carta y no se guarda.
        </p>
      )}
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
          analisisRemoto={modo === 'ia'}
          onCapture={analizar}
          disabled={busy}
          visible={mostrarFoto}
          habilitada={modo !== 'manual' && !resultado}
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
            {modo === 'ia'
              ? 'Se envía un JPEG reducido a Gemini · Requiere conexión.'
              : 'Análisis local, también sin conexión.'}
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
      {busy && modo === 'ia' && (
        <Button
          variant="ghost"
          onClick={() => {
            peticionIA.current?.abort()
            peticionIA.current = null
            setBusy(false)
            retomar()
          }}
        >
          Cancelar análisis
        </Button>
      )}
      {error && (
        <p className="inline-error" role="status" ref={errorRef} tabIndex={-1}>
          {error}
        </p>
      )}
      {modo === 'ia' && error && (
        <div className="dialog-actions">
          <Button variant="secondary" onClick={() => cambiar('foto')}>
            Usar foto local
          </Button>
          <Button variant="ghost" onClick={() => cambiar('manual')}>
            Elegir manualmente
          </Button>
        </div>
      )}
      {modo === 'ia' && analizada && !elegida && !resultado && (
        <div ref={resultadoRef} className="scanner-results scanner-ai-results" tabIndex={-1}>
          {identificacionIA?.identificada ? (
            <>
              <h2>Tu carta equivalente</h2>
              <p>
                Esta es su equivalente en Tarot of the Unknown. Revisa el nombre antes de confirmar.
              </p>
              <div className="candidates-grid">
                <BotonSeleccionCarta
                  cartaId={identificacionIA.cartaId}
                  usada={cartasUsadas?.[identificacionIA.cartaId]}
                  onSelect={() => {
                    seleccionar(cartaPorId(identificacionIA.cartaId), identificacionIA.orientacion)
                    setProcedencia('otro_mazo_ia')
                  }}
                >
                  <img
                    src={imagenCarta(cartaPorId(identificacionIA.cartaId))}
                    alt={cartaPorId(identificacionIA.cartaId).nombre}
                  />
                  <strong>{cartaPorId(identificacionIA.cartaId).nombre}</strong>
                  <span>{identificacionIA.confianza} % de confianza orientativa · IA</span>
                </BotonSeleccionCarta>
              </div>
              <Button variant="secondary" onClick={retomar}>
                Ninguna es mi carta
              </Button>
            </>
          ) : (
            <section className="scanner-uncertain">
              <h2>No logré identificarla con seguridad</h2>
              <p>
                No logré identificarla con seguridad, prueba con más luz o elige la carta
                manualmente.
              </p>
              <Button onClick={retomar}>Volver a escanear</Button>
            </section>
          )}
          <Button variant="secondary" onClick={() => cambiar('foto')}>
            Usar foto local
          </Button>
          <Button variant="ghost" onClick={() => cambiar('manual')}>
            Prefiero elegir mi carta
          </Button>
        </div>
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
            {procedencia === 'otro_mazo_ia' && (
              <p className="scanner-equivalent">
                Equivalente en Tarot of the Unknown · Otro mazo identificado por IA.
              </p>
            )}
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
