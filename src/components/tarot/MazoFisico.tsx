import { useEffect, useRef, useState } from 'react'
import { Camera, Check, Trash2, ArrowRight } from 'lucide-react'
import {
  cartaPorId,
  imagenCarta,
  type Carta,
  type CartaLectura,
  type Lectura,
  type Orientacion,
  type TipoTirada,
} from '../../data/types'
import { posiciones } from '../../lib/baraja'
import { avisar, enfocar } from '../../lib/uiContract'
import type { IntentoNavegacion } from '../../lib/navegacion'
import { Badge, Button, Sheet } from '../ui'
import IdentificadorCarta from '../scanner/IdentificadorCarta'

export default function MazoFisico({
  id,
  tipo,
  pregunta,
  invertidas,
  onCompletar,
  onCancelar,
}: {
  id: string
  tipo: TipoTirada
  pregunta: string
  invertidas: boolean
  onCompletar: (lectura: Lectura) => void
  onCancelar: () => void
}) {
  const nombres = posiciones[tipo]
  const [cartas, setCartas] = useState<(CartaLectura | null)[]>(() => nombres.map(() => null))
  const [activa, setActiva] = useState<number | null>(null)
  const [salida, setSalida] = useState<(() => void) | null>(null)
  const cabecera = useRef<HTMLHeadingElement>(null)
  const finalizando = useRef(false)
  const identificadas = cartas.filter(Boolean).length
  const todas = identificadas === nombres.length
  useEffect(() => enfocar(cabecera.current), [])
  useEffect(() => {
    if (!identificadas) return
    const alSalir = (event: Event) => {
      event.preventDefault()
      setSalida(() => (event as IntentoNavegacion).detail.continuar)
    }
    window.addEventListener('totu:antes-de-salir', alSalir)
    return () => window.removeEventListener('totu:antes-de-salir', alSalir)
  }, [identificadas])
  function enfocarPosicion(i: number) {
    requestAnimationFrame(() => enfocar(document.getElementById(`fisica-${id}-${i}`)))
  }
  function asignar(carta: Carta, orientacion: Orientacion) {
    if (activa === null) return false
    const repetida = cartas.findIndex((c, i) => i !== activa && c?.cartaId === carta.id)
    if (repetida !== -1) {
      avisar(
        `Esa carta ya está en la posición ${repetida + 1}: ${nombres[repetida]}.`,
        `duplicada-${carta.id}`,
      )
      return false
    }
    const indice = activa
    setCartas((prev) =>
      prev.map((c, i) =>
        i === indice
          ? {
              cartaId: carta.id,
              orientacion: invertidas ? orientacion : 'derecho',
              posicion: nombres[i],
            }
          : c,
      ),
    )
    setActiva(null)
    enfocarPosicion(indice)
    return true
  }
  function terminar() {
    if (!todas || finalizando.current) return
    finalizando.current = true
    onCompletar({
      id,
      fechaISO: new Date().toISOString(),
      tipo,
      origen: 'fisico',
      pregunta,
      cartas: cartas.filter((c): c is CartaLectura => c !== null),
      ia: {},
    })
  }
  return (
    <section className="physical-reading" aria-label="Tirada con mazo físico">
      <div className="section-divider">
        <span>LAS CARTAS DE TU MESA</span>
        <i />
      </div>
      <h2 ref={cabecera} tabIndex={-1}>
        Cada carta, <em>en su lugar.</em>
      </h2>
      <p className="physical-intro">
        Baraja tu mazo real y coloca las cartas en orden. Identifica una carta por posición y
        confirma su orientación.
      </p>
      {pregunta && <p className="reading-question">«{pregunta}»</p>}
      <div className="physical-progress" role="status">
        <span>
          {identificadas} de {nombres.length} cartas identificadas
        </span>
        <progress
          max={nombres.length}
          value={identificadas}
          aria-label="Progreso de identificación"
        />
      </div>
      <ol className={`physical-slots physical-${nombres.length}`}>
        {cartas.map((asignada, i) => (
          <li key={nombres[i]}>
            <article
              className={`physical-slot ${asignada ? 'filled' : ''}`}
              id={`fisica-${id}-${i}`}
              tabIndex={-1}
              aria-label={`Posición ${i + 1}: ${nombres[i]}`}
            >
              <h3>{nombres[i]}</h3>
              {asignada ? (
                <>
                  <img
                    src={imagenCarta(cartaPorId(asignada.cartaId))}
                    alt={`${cartaPorId(asignada.cartaId).nombre} (${asignada.orientacion === 'invertida' ? 'invertida' : 'al derecho'})`}
                    decoding="async"
                    style={{
                      transform:
                        asignada.orientacion === 'invertida' ? 'rotate(180deg)' : undefined,
                    }}
                  />
                  <h4 className="physical-card-name">{cartaPorId(asignada.cartaId).nombre}</h4>
                  <Badge>{asignada.orientacion === 'invertida' ? 'Invertida' : 'Al derecho'}</Badge>
                  <div className="physical-slot-actions">
                    <Button
                      variant="secondary"
                      aria-label={`Volver a escanear posición ${i + 1}`}
                      onClick={() => setActiva(i)}
                    >
                      <Camera size={16} />
                      Volver a escanear
                    </Button>
                    <Button
                      variant="ghost"
                      aria-label={`Quitar carta de posición ${i + 1}`}
                      onClick={() => {
                        setCartas((prev) => prev.map((c, j) => (j === i ? null : c)))
                        enfocarPosicion(i)
                        avisar(`Carta quitada de la posición ${i + 1}.`)
                      }}
                    >
                      <Trash2 size={16} />
                      Quitar
                    </Button>
                  </div>
                </>
              ) : (
                <button
                  className="empty-slot"
                  aria-label={`Identificar carta en posición ${i + 1}: ${nombres[i]}`}
                  onClick={() => setActiva(i)}
                >
                  <Camera size={25} strokeWidth={1.2} />
                  <span>Carta pendiente</span>
                  <small>Escanear o elegir</small>
                </button>
              )}
            </article>
          </li>
        ))}
      </ol>
      <div className="physical-actions">
        {todas ? (
          <Button onClick={terminar}>
            <Check size={18} />
            Ver interpretación
          </Button>
        ) : (
          <Button onClick={() => setActiva(cartas.findIndex((c) => c === null))}>
            <Camera size={18} />
            Escanear carta <ArrowRight size={16} />
          </Button>
        )}
        <Button
          variant="ghost"
          onClick={() => (identificadas ? setSalida(() => onCancelar) : onCancelar())}
        >
          Abandonar tirada
        </Button>
      </div>
      <p className="privacy-note">
        La lectura se guarda cuando completas las posiciones y eliges «Ver interpretación».
      </p>
      {activa !== null && (
        <Sheet title={`Identificar · ${nombres[activa]}`} onClose={() => setActiva(null)}>
          <p className="physical-step">
            Posición {activa + 1} de {nombres.length}
          </p>
          <IdentificadorCarta
            permitirInvertidas={invertidas}
            conPregunta={false}
            textoConfirmar="Asignar a esta posición"
            onConfirmar={asignar}
          />
        </Sheet>
      )}
      {salida && (
        <Sheet title="¿Abandonar esta tirada?" onClose={() => setSalida(null)} narrow>
          <p>
            Las cartas asignadas se descartarán. Esta tirada todavía no está guardada en el
            historial.
          </p>
          <div className="dialog-actions">
            <Button variant="secondary" onClick={() => setSalida(null)}>
              Seguir con mi tirada
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                const continuar = salida
                setSalida(null)
                continuar()
              }}
            >
              Descartar tirada
            </Button>
          </div>
        </Sheet>
      )}
    </section>
  )
}
