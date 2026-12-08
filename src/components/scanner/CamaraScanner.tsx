import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Camera, CameraOff, Circle, RotateCcw, Check } from 'lucide-react'
import { Button } from '../ui'
import { leer, guardar } from '../../lib/storage'
import { calidad, diferencia, type Region } from '../../lib/scannerImagen'
import { enfocar } from '../../lib/uiContract'

type Foto = { blob: Blob; url: string; mala: boolean }
export default function CamaraScanner({
  onCapture,
  disabled,
  visible = true,
  habilitada = true,
  reinicio = 0,
  onActiveChange,
  analisisRemoto = false,
}: {
  onCapture: (blob: Blob, encuadre: Region) => void
  disabled: boolean
  visible?: boolean
  habilitada?: boolean
  reinicio?: number
  onActiveChange?: (activa: boolean) => void
  analisisRemoto?: boolean
}) {
  const video = useRef<HTMLVideoElement>(null),
    marco = useRef<HTMLDivElement>(null),
    visor = useRef<HTMLDivElement>(null)
  const acciones = useRef<HTMLDivElement>(null)
  const stream = useRef<MediaStream | null>(null),
    activo = useRef(true),
    capturando = useRef(false)
  const callbackActivo = useRef(onActiveChange)
  useEffect(() => {
    callbackActivo.current = onActiveChange
  }, [onActiveChange])
  const [encendida, setEncendida] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('')
  const [foto, setFoto] = useState<Foto | null>(null),
    [flash, setFlash] = useState(false)
  const [auto, setAuto] = useState(() => leer<boolean>('captura-automatica', true) !== false)
  const [progreso, setProgreso] = useState(0),
    [mensaje, setMensaje] = useState('Alinea la carta dentro del marco')
  const ultimo = useRef<Float32Array | null>(null),
    estableDesde = useRef<number | null>(null)
  function detener() {
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    setEncendida(false)
    callbackActivo.current?.(false)
    setProgreso(0)
  }
  useEffect(() => {
    activo.current = true
    return () => {
      activo.current = false
      stream.current?.getTracks().forEach((t) => t.stop())
      stream.current = null
      callbackActivo.current?.(false)
    }
  }, [])
  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect -- Sincroniza el estado visible al apagar el stream externo.
    if (!habilitada) detener()
  }, [habilitada])
  useEffect(
    () => () => {
      if (foto) URL.revokeObjectURL(foto.url)
    },
    [foto],
  )
  useEffect(() => {
    // eslint-disable-next-line react/set-state-in-effect -- La nueva posición descarta la captura previa, conservando el stream.
    setFoto(null)
    setProgreso(0)
    ultimo.current = null
    estableDesde.current = null
  }, [reinicio])
  useEffect(() => {
    if (!flash) return
    const t = setTimeout(() => setFlash(false), 160)
    return () => clearTimeout(t)
  }, [flash])
  async function iniciar() {
    if (busy || stream.current) return
    setError('')
    setBusy(true)
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('sin-camara')
      const nuevo = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      if (!activo.current) {
        nuevo.getTracks().forEach((t) => t.stop())
        return
      }
      stream.current = nuevo
      if (video.current) {
        video.current.srcObject = nuevo
        await video.current.play()
      }
      setEncendida(true)
      callbackActivo.current?.(true)
      requestAnimationFrame(() => {
        enfocar(visor.current)
        visor.current?.scrollIntoView({
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          block: 'center',
        })
      })
    } catch {
      detener()
      if (activo.current)
        setError(
          'No pudimos acceder a la cámara. Puedes subir una foto desde tu galería o usar la selección manual.',
        )
    } finally {
      if (activo.current) setBusy(false)
    }
  }
  function zona(): Region | null {
    const v = video.current,
      f = marco.current
    if (!v?.videoWidth || !v.clientWidth || !f) return null
    const vb = v.getBoundingClientRect(),
      fb = f.getBoundingClientRect()
    const escala = Math.max(vb.width / v.videoWidth, vb.height / v.videoHeight)
    const corteX = (v.videoWidth * escala - vb.width) / 2,
      corteY = (v.videoHeight * escala - vb.height) / 2
    return {
      x: (fb.x - vb.x + corteX) / escala,
      y: (fb.y - vb.y + corteY) / escala,
      ancho: fb.width / escala,
      alto: fb.height / escala,
    }
  }
  function muestrear() {
    const v = video.current,
      z = zona()
    if (!v || !z) return null
    const c = document.createElement('canvas')
    c.width = 48
    c.height = 84
    const ctx = c.getContext('2d', { willReadFrequently: true })
    if (!ctx) return null
    ctx.drawImage(v, z.x, z.y, z.ancho, z.alto, 0, 0, 48, 84)
    return calidad({ datos: ctx.getImageData(0, 0, 48, 84).data, ancho: 48, alto: 84 })
  }
  function capturar(automatica = false) {
    if (capturando.current || disabled || foto) return
    const v = video.current,
      z = zona()
    if (!v || !z) return
    capturando.current = true
    setBusy(true)
    setError('')
    setProgreso(automatica ? 1 : 0)
    setMensaje(automatica ? 'Carta detectada, capturando…' : 'Capturando…')
    try {
      const q = muestrear(),
        c = document.createElement('canvas')
      c.width = 720
      c.height = 1260
      const ctx = c.getContext('2d')
      if (!ctx) throw new Error('canvas')
      ctx.drawImage(v, z.x, z.y, z.ancho, z.alto, 0, 0, 720, 1260)
      setFlash(true)
      try {
        navigator.vibrate?.(30)
      } catch {
        /* La vibración opcional nunca impide tomar la foto. */
      }
      c.toBlob(
        (blob) => {
          capturando.current = false
          if (!activo.current) return
          setBusy(false)
          if (blob) {
            setFoto({ blob, url: URL.createObjectURL(blob), mala: !q?.adecuada })
            setMensaje('Foto tomada. Revisa tu carta.')
            requestAnimationFrame(() =>
              enfocar(acciones.current?.querySelector<HTMLButtonElement>('button') || null),
            )
          } else setError('No se pudo tomar la foto. Prueba de nuevo.')
        },
        'image/jpeg',
        0.92,
      )
    } catch {
      capturando.current = false
      setBusy(false)
      setError(
        'Aún no pudimos tomar la foto. Espera a que aparezca la imagen y vuelve a intentarlo.',
      )
    }
  }
  const capturarAutomatico = useEffectEvent(() => capturar(true))
  useEffect(() => {
    ultimo.current = null
    estableDesde.current = null
    if (!auto || !encendida || !visible || disabled || foto) return
    const t = setInterval(() => {
      try {
        if (document.visibilityState === 'hidden') {
          ultimo.current = null
          estableDesde.current = null
          setProgreso(0)
          return
        }
        const q = muestrear()
        if (!q) return
        const estable = q.adecuada && (!ultimo.current || diferencia(q.gris, ultimo.current) < 3.2)
        ultimo.current = q.gris
        if (!estable) {
          estableDesde.current = null
          setProgreso(0)
          setMensaje(
            q.adecuada ? 'Alinea la carta dentro del marco' : 'Llena el marco y busca buena luz',
          )
          return
        }
        if (estableDesde.current === null) estableDesde.current = performance.now()
        const valor = Math.min(1, (performance.now() - estableDesde.current) / 1000)
        setProgreso(valor)
        setMensaje('Mantén la carta quieta…')
        if (valor >= 1) {
          clearInterval(t)
          capturarAutomatico()
        }
      } catch {
        estableDesde.current = null
        setProgreso(0)
      }
    }, 200)
    return () => clearInterval(t)
  }, [auto, encendida, visible, disabled, foto])
  function retomar() {
    setFoto(null)
    setProgreso(0)
    setError('')
    setMensaje('Alinea la carta dentro del marco')
    ultimo.current = null
    estableDesde.current = null
    requestAnimationFrame(() => {
      enfocar(visor.current)
      visor.current?.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
        block: 'center',
      })
    })
  }
  return (
    <div className="camera-block" hidden={!visible}>
      <div
        ref={visor}
        tabIndex={-1}
        className={`camera-viewport ${encendida ? 'on' : ''} ${flash ? 'camera-flash' : ''}`}
      >
        <video ref={video} muted playsInline aria-label="Vista de la cámara trasera" />
        {foto ? (
          <img className="camera-preview" src={foto.url} alt="Foto tomada de tu carta" />
        ) : (
          <>
            <div
              ref={marco}
              className="camera-frame"
              role="img"
              aria-label="Guía de encuadre de la carta"
            >
              <i />
              <i />
              <i />
              <i />
              {!encendida && <Camera size={35} strokeWidth={1} />}
            </div>
            {!encendida && (
              <div className="camera-instruction">
                <h3>Encuentra tu carta</h3>
                <p>
                  Colócala centrada, con buena luz
                  <br />y sin reflejos.
                </p>
              </div>
            )}
            {encendida && (
              <span className="camera-live">
                {auto ? mensaje : 'Alinea la carta dentro del marco'}
              </span>
            )}
          </>
        )}
      </div>
      <p className="sr-only" role="status">
        {mensaje}
      </p>
      <label className="switch-label auto-capture-switch">
        <input
          type="checkbox"
          role="switch"
          checked={auto}
          onChange={(e) => {
            setAuto(e.target.checked)
            setProgreso(0)
            guardar('captura-automatica', e.target.checked)
          }}
        />
        <span className="switch-track" />
        <span>
          Captura automática<small>Puedes apagarla y tomar la foto tú</small>
        </span>
      </label>
      {encendida && auto && !foto && (
        <div className="capture-progress">
          <svg className="capture-ring" viewBox="0 0 44 44" aria-hidden="true">
            <circle cx="22" cy="22" r="18" opacity="0.2" />
            <circle
              cx="22"
              cy="22"
              r="18"
              strokeDasharray={113.1}
              strokeDashoffset={113.1 * (1 - progreso)}
            />
          </svg>
          <progress max={1} value={progreso} aria-label="Estabilidad de la carta" />
          <span>{progreso > 0 ? 'Mantén la carta quieta…' : 'Alinea la carta para empezar'}</span>
        </div>
      )}
      {foto?.mala && (
        <p className="inline-error" role="status">
          Se ve oscura o borrosa, intenta con más luz
        </p>
      )}
      <div className="camera-actions" ref={acciones}>
        {foto ? (
          <>
            <Button
              onClick={() => onCapture(foto.blob, { x: 0, y: 0, ancho: 1, alto: 1 })}
              busy={disabled}
            >
              {disabled
                ? 'Analizando tu carta…'
                : foto.mala
                  ? 'Analizarla de todos modos'
                  : 'Usar esta foto'}
              <Check size={17} />
            </Button>
            <Button variant="secondary" onClick={retomar} disabled={disabled}>
              <RotateCcw size={17} />
              Volver a tomar
            </Button>
          </>
        ) : encendida ? (
          <>
            <Button onClick={() => capturar()} busy={busy} disabled={disabled}>
              <Circle size={19} />
              {busy ? 'Capturando…' : 'Capturar foto'}
            </Button>
            <Button variant="ghost" onClick={detener}>
              <CameraOff size={17} />
              Apagar cámara
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={iniciar} busy={busy} disabled={disabled}>
            <Camera size={18} />
            {busy ? 'Activando cámara…' : 'Activar cámara'}
          </Button>
        )}
      </div>
      <p className="privacy-note">
        {analisisRemoto
          ? 'La cámara se usa para reconocer tu carta. Solo al usar la foto se envía a Gemini para identificarla.'
          : 'La cámara se usa únicamente para reconocer tu carta. La imagen se analiza en este dispositivo y no se envía a ningún servidor.'}
      </p>
      {error && (
        <p role="status" className="inline-error">
          {error}
        </p>
      )}
    </div>
  )
}
