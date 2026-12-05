import { useEffect, useRef, useState } from 'react'
import { Camera, CameraOff, Circle } from 'lucide-react'
import { Button } from '../ui'
export default function CamaraScanner({
  onCapture,
  disabled,
}: {
  onCapture: (blob: Blob) => void
  disabled: boolean
}) {
  const video = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const activo = useRef(true)
  const [encendida, setEncendida] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  function detener() {
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    setEncendida(false)
  }
  useEffect(() => {
    activo.current = true
    return () => {
      activo.current = false
      stream.current?.getTracks().forEach((t) => t.stop())
      stream.current = null
    }
  }, [])
  async function iniciar() {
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
    } catch {
      if (activo.current)
        setError(
          'No pudimos acceder a la cámara. Puedes subir una foto desde tu galería o usar la selección manual.',
        )
    } finally {
      if (activo.current) setBusy(false)
    }
  }
  function capturar() {
    const v = video.current
    if (!v?.videoWidth) return
    const canvas = document.createElement('canvas')
    // El marco representa el 80 % de la altura visible; compensa el object-fit cover.
    const viewRatio = v.clientWidth / v.clientHeight
    let vw = v.videoWidth,
      vh = v.videoHeight
    if (vw / vh > viewRatio) vw = vh * viewRatio
    else vh = vw / viewRatio
    const sh = vh * 0.8,
      sw = sh * (72 / 126)
    canvas.width = 720
    canvas.height = 1260
    canvas
      .getContext('2d')
      ?.drawImage(v, (v.videoWidth - sw) / 2, (v.videoHeight - sh) / 2, sw, sh, 0, 0, 720, 1260)
    canvas.toBlob(
      (blob) => {
        if (blob) {
          detener()
          onCapture(blob)
        }
      },
      'image/jpeg',
      0.9,
    )
  }
  return (
    <div className="camera-block">
      <div className={`camera-viewport ${encendida ? 'on' : ''}`}>
        <video ref={video} muted playsInline aria-label="Vista de la cámara trasera" />
        <div className="camera-frame" aria-hidden="true">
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
        {encendida && <span className="camera-live">Alinea la carta dentro del marco</span>}
      </div>
      <p className="privacy-note">
        La cámara se usa únicamente para reconocer tu carta. La imagen se analiza en este
        dispositivo y no se envía a ningún servidor.
      </p>
      <div className="camera-actions">
        {encendida ? (
          <>
            <Button onClick={capturar} disabled={disabled}>
              <Circle size={19} /> Capturar carta
            </Button>
            <Button variant="ghost" onClick={detener}>
              <CameraOff size={17} /> Apagar cámara
            </Button>
          </>
        ) : (
          <Button variant="secondary" onClick={iniciar} busy={busy} disabled={disabled}>
            <Camera size={18} />
            {busy ? 'Activando cámara…' : 'Activar cámara'}
          </Button>
        )}
      </div>
      {error && (
        <p role="status" className="inline-error">
          {error}
        </p>
      )}
    </div>
  )
}
