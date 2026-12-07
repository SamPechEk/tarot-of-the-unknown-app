import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Download, Share2 } from 'lucide-react'
import { enfoquesInterpretacion, type Lectura, type Modo } from '../../data/types'
import { historial } from '../../lib/storage'
import {
  generarImagenLectura,
  lecturaCompleta,
  mismaLectura,
  modosConRespuesta,
} from '../../lib/lecturaImagen'
import { enfocar } from '../../lib/uiContract'
import { interpretarParaCompartir } from '../../lib/compartirIA'
import { Button, Sheet } from '../ui'
import './compartir.css'

function escucharHistorial(actualizar: () => void) {
  window.addEventListener('totu:storage', actualizar)
  window.addEventListener('storage', actualizar)
  return () => {
    window.removeEventListener('totu:storage', actualizar)
    window.removeEventListener('storage', actualizar)
  }
}
function registroHistorial() {
  try {
    return localStorage.getItem('totu:v1:historial')
  } catch {
    return null
  }
}
export default function CompartirLectura({ lectura }: { lectura: Lectura }) {
  const [abierta, setAbierta] = useState(false)
  const registro = useSyncExternalStore(escucharHistorial, registroHistorial, () => null)
  const guardada = useMemo(
    () => (registro ? historial().find((l) => mismaLectura(l, lectura)) : undefined),
    [lectura, registro],
  )
  if (!guardada || !lecturaCompleta(guardada)) return null
  return (
    <div className="share-reading">
      <Button variant="secondary" onClick={() => setAbierta(true)}>
        <Share2 size={18} /> Compartir lectura
      </Button>
      <p className="privacy-note">
        Al preparar la imagen, Gemini recibe esta lectura para crear una interpretación corta.
      </p>
      {abierta && (
        <Sheet title="Comparte tu lectura" onClose={() => setAbierta(false)}>
          <VistaPrevia
            key={JSON.stringify(guardada)}
            lectura={guardada}
            onClose={() => setAbierta(false)}
          />
        </Sheet>
      )}
    </div>
  )
}

function VistaPrevia({ lectura, onClose }: { lectura: Lectura; onClose: () => void }) {
  const modos = modosConRespuesta(lectura)
  const [modo, setModo] = useState<Modo | undefined>(modos[0])
  const [intento, setIntento] = useState(0),
    [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [aviso, setAviso] = useState('')
  const [consultando, setConsultando] = useState(true)
  const [salida, setSalida] = useState<{ archivo: File; url: string; descripcion: string } | null>(
    null,
  )
  const [puedeCompartir, setPuedeCompartir] = useState(false),
    [compartiendo, setCompartiendo] = useState(false)
  const resultado = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let activa = true,
      url = ''
    async function preparar() {
      let corta = ''
      setConsultando(true)
      setAviso('')
      try {
        corta = (await interpretarParaCompartir(lectura, modo)).texto
      } catch {
        if (activa)
          setAviso(
            'La interpretación corta no está disponible. Puedes compartir la imagen sin ella.',
          )
      }
      if (!activa) return
      setConsultando(false)
      return generarImagenLectura(lectura, corta)
    }
    preparar()
      .then((imagen) => {
        if (!activa || !imagen) return
        const { blob, descripcion } = imagen
        const archivo = new File(
          [blob],
          `tarot-${lectura.tipo}-${lectura.fechaISO.slice(0, 10)}.png`,
          { type: 'image/png' },
        )
        url = URL.createObjectURL(blob)
        let disponible = false
        try {
          disponible =
            typeof navigator.share === 'function' &&
            typeof navigator.canShare === 'function' &&
            navigator.canShare({ files: [archivo] })
        } catch {
          /* La descarga queda disponible. */
        }
        setPuedeCompartir(disponible)
        setSalida({ archivo, url, descripcion })
      })
      .catch(() => {
        if (activa) setError('No pudimos preparar tu imagen. Puedes intentarlo otra vez.')
      })
    return () => {
      activa = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [lectura, modo, intento])
  useEffect(() => {
    if (salida || error) enfocar(resultado.current)
  }, [salida, error])
  async function compartir() {
    if (!salida || compartiendo) return
    setCompartiendo(true)
    setError('')
    setMensaje('')
    try {
      await navigator.share({ files: [salida.archivo], title: 'Tarot of the Unknown' })
      setMensaje('Imagen compartida.')
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError')) {
        setPuedeCompartir(false)
        setError(
          'No pudimos abrir las opciones para compartir. Descarga la imagen y envíala desde tu galería.',
        )
      }
    } finally {
      setCompartiendo(false)
    }
  }
  function descargar() {
    if (!salida) return
    setError('')
    const url = URL.createObjectURL(salida.archivo),
      a = document.createElement('a')
    a.href = url
    a.download = salida.archivo.name
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMensaje('Descarga iniciada.')
  }
  return (
    <div className="share-preview">
      <p className="share-intro">Una imagen de tu lectura, lista para llevarla contigo.</p>
      {modos.length > 1 && (
        <label className="field-label">
          Interpretación para resumir
          <select
            value={modo}
            disabled={compartiendo}
            onChange={(e) => {
              setSalida(null)
              setError('')
              setMensaje('')
              setModo(e.target.value as Modo)
            }}
          >
            {modos.map((m) => (
              <option key={m} value={m}>
                {enfoquesInterpretacion.find((e) => e.value === m)!.label}
              </option>
            ))}
          </select>
        </label>
      )}
      <div ref={resultado} tabIndex={-1} className="share-result" aria-busy={!salida && !error}>
        {salida ? (
          <img
            className="share-image"
            src={salida.url}
            alt={salida.descripcion}
            width="1080"
            height="1350"
          />
        ) : (
          !error && (
            <p className="share-loading" role="status">
              {consultando ? 'Preparando tu interpretación corta…' : 'Preparando tu imagen…'}
            </p>
          )
        )}
        {error && (
          <p className="inline-error" role="status">
            {error}
          </p>
        )}
      </div>
      {aviso && (
        <p className="share-fallback" role="status">
          {aviso}
        </p>
      )}
      {salida && !puedeCompartir && (
        <p className="share-fallback">
          En este navegador puedes descargar la imagen y compartirla desde tu galería.
        </p>
      )}
      <p className="privacy-note">
        Para crear la interpretación corta se envían tus cartas, tu pregunta si la hay y la
        interpretación elegida, si existe, a Gemini. La imagen se crea aquí y no se sube. Solo se
        envía a la app que tú elijas al compartir.
      </p>
      <div className="share-actions">
        {mensaje && (
          <p className="share-status" role="status">
            {mensaje}
          </p>
        )}
        {salida && puedeCompartir && (
          <Button onClick={compartir} busy={compartiendo}>
            <Share2 size={18} />
            {compartiendo ? 'Abriendo opciones…' : 'Compartir'}
          </Button>
        )}
        {salida && (
          <Button
            onClick={descargar}
            variant={puedeCompartir ? 'secondary' : 'primary'}
            disabled={compartiendo}
          >
            <Download size={18} />
            Descargar imagen
          </Button>
        )}
        {!salida && error && (
          <Button
            onClick={() => {
              setError('')
              setIntento((i) => i + 1)
            }}
          >
            Intentar de nuevo
          </Button>
        )}
        <Button variant="ghost" onClick={onClose}>
          Volver a mi lectura
        </Button>
      </div>
    </div>
  )
}
