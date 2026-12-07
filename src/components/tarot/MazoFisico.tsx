import { useEffect, useRef, useState } from 'react'
import { Camera, Check, Trash2, ArrowRight } from 'lucide-react'
import {
  cartaPorId,
  imagenCarta,
  type Carta,
  type CartaLectura,
  type Lectura,
  type Orientacion,
  type ProcedenciaCarta,
  type TipoTirada,
} from '../../data/types'
import { posiciones, posicionLibre, MAX_LIBRE, PISTA_LIBRE, LIMITE_LIBRE } from '../../lib/baraja'
import { avisar, enfocar } from '../../lib/uiContract'
import { useAbandonoBorrador } from '../../lib/useAbandonoBorrador'
import { Badge, Button, Sheet } from '../ui'
import IdentificadorCarta from '../scanner/IdentificadorCarta'
import ConfirmarAbandono from '../ui/ConfirmarAbandono'

export default function MazoFisico({
  id,
  tipo,
  pregunta,
  invertidas,
  onCompletar,
  onCancelar,
  continuacion,
}: {
  id: string
  tipo: TipoTirada
  pregunta: string
  invertidas: boolean
  onCompletar: (lectura: Lectura) => void
  onCancelar: () => void
  continuacion?: Lectura
}) {
  const esLibre = tipo === 'libre'
  const [cartas, setCartas] = useState<(CartaLectura | null)[]>(() =>
    continuacion ? [...continuacion.cartas] : esLibre ? [] : posiciones[tipo].map(() => null),
  )
  const nombres = esLibre ? cartas.map((_, i) => posicionLibre(i)) : posiciones[tipo]
  const nombrePosicion = (i: number) => (esLibre ? posicionLibre(i) : nombres[i])
  const [activa, setActiva] = useState<number | null>(
    continuacion && continuacion.cartas.length < MAX_LIBRE ? continuacion.cartas.length : null,
  )
  const cabecera = useRef<HTMLHeadingElement>(null)
  const paso = useRef<HTMLParagraphElement>(null)
  const [camaraEncendida, setCamaraEncendida] = useState(false)
  const finalizando = useRef(false)
  const identificadas = cartas.filter(Boolean).length
  const todas = esLibre ? identificadas >= 1 : identificadas === nombres.length
  const maximo = esLibre && cartas.length >= MAX_LIBRE
  const cartasUsadas: Record<string, string> = {}
  cartas.forEach((c, i) => {
    if (c && i !== activa)
      cartasUsadas[c.cartaId] = `Esa carta ya está en la posición ${i + 1}: ${nombres[i]}.`
  })
  const abandono = useAbandonoBorrador(identificadas > 0, onCancelar)
  useEffect(() => enfocar(cabecera.current), [])
  function enfocarPosicion(i: number) {
    requestAnimationFrame(() => enfocar(document.getElementById(`fisica-${id}-${i}`)))
  }
  function asignar(
    carta: Carta,
    orientacion: Orientacion,
    _pregunta: string,
    procedencia?: ProcedenciaCarta,
  ) {
    if (activa === null) return false
    if (esLibre && activa >= MAX_LIBRE) return false
    const repetida = cartas.findIndex((c, i) => i !== activa && c?.cartaId === carta.id)
    if (repetida !== -1) {
      avisar(
        `Esa carta ya está en la posición ${repetida + 1}: ${nombres[repetida]}.`,
        `duplicada-${carta.id}`,
      )
      return false
    }
    const indice = activa
    const asignada: CartaLectura = {
      cartaId: carta.id,
      orientacion: invertidas ? orientacion : 'derecho',
      posicion: nombrePosicion(indice),
      ...(procedencia ? { procedencia } : {}),
    }
    const nuevas =
      esLibre && indice === cartas.length
        ? [...cartas, asignada]
        : cartas.map((c, i) => (i === indice ? asignada : c))
    const siguiente = esLibre
      ? nuevas.length < MAX_LIBRE
        ? nuevas.length
        : -1
      : nuevas.findIndex((c) => c === null)
    setCartas(nuevas)
    avisar(
      `${carta.nombre} añadida como ${nombrePosicion(indice)}.`,
      `asignada-${id}-${indice}-${carta.id}`,
    )
    if (camaraEncendida && siguiente !== -1) {
      setActiva(siguiente)
      requestAnimationFrame(() => {
        enfocar(paso.current)
        paso.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
      })
    } else {
      setActiva(null)
      enfocarPosicion(!esLibre && siguiente !== -1 ? siguiente : indice)
    }
    return true
  }
  function terminar() {
    if (!todas || finalizando.current) return
    finalizando.current = true
    onCompletar({
      id,
      fechaISO: continuacion?.fechaISO || new Date().toISOString(),
      tipo,
      origen: 'fisico',
      pregunta,
      cartas: cartas.filter((c): c is CartaLectura => c !== null),
      ia:
        continuacion && JSON.stringify(continuacion.cartas) === JSON.stringify(cartas)
          ? continuacion.ia
          : {},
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
        {esLibre
          ? PISTA_LIBRE
          : 'Baraja tu mazo real y coloca las cartas en orden. Identifica una carta por posición y confirma su orientación.'}
      </p>
      {pregunta && <p className="reading-question">«{pregunta}»</p>}
      <div className="physical-progress" role="status">
        <span>
          {esLibre
            ? `${identificadas} ${identificadas === 1 ? 'carta' : 'cartas'} en tu secuencia · Máximo ${MAX_LIBRE}`
            : `${identificadas} de ${nombres.length} ${nombres.length === 1 ? 'carta identificada' : 'cartas identificadas'}`}
        </span>
        <progress
          max={esLibre ? MAX_LIBRE : nombres.length}
          value={identificadas}
          aria-label="Progreso de identificación"
        />
      </div>
      <ol className={`physical-slots ${esLibre ? 'physical-libre' : `physical-${nombres.length}`}`}>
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
                    {(!esLibre || i === cartas.length - 1) && (
                      <Button
                        variant="ghost"
                        aria-label={
                          esLibre ? 'Quitar última carta' : `Quitar carta de posición ${i + 1}`
                        }
                        onClick={() => {
                          setCartas((prev) =>
                            esLibre ? prev.slice(0, -1) : prev.map((c, j) => (j === i ? null : c)),
                          )
                          if (esLibre && i === 0)
                            requestAnimationFrame(() => enfocar(cabecera.current))
                          else enfocarPosicion(esLibre ? i - 1 : i)
                          avisar(`Carta quitada de la posición ${i + 1}.`)
                        }}
                      >
                        <Trash2 size={16} />
                        {esLibre ? 'Quitar última carta' : 'Quitar'}
                      </Button>
                    )}
                  </div>
                </>
              ) : (
                <button
                  className="empty-slot"
                  aria-label={`Identificar carta en posición ${i + 1}: ${nombres[i]}`}
                  onClick={() => setActiva(i)}
                >
                  <img src="/images/reverso-carta.jpg" alt="" loading="lazy" />
                  <Camera size={25} strokeWidth={1.2} />
                  <span>Carta pendiente</span>
                  <small>Escanear o elegir</small>
                </button>
              )}
            </article>
          </li>
        ))}
      </ol>
      {maximo && (
        <p className="free-limit" role="status">
          {LIMITE_LIBRE}
        </p>
      )}
      <div className="physical-actions">
        {todas && (
          <Button onClick={terminar}>
            <Check size={18} />
            Ver interpretación
          </Button>
        )}
        {(!todas || esLibre) && (
          <Button
            disabled={maximo}
            onClick={() => setActiva(esLibre ? cartas.length : cartas.findIndex((c) => c === null))}
          >
            <Camera size={18} />
            {esLibre ? 'Añadir carta' : 'Escanear carta'} <ArrowRight size={16} />
          </Button>
        )}
        <Button variant="ghost" onClick={abandono.pedirSalida}>
          Abandonar tirada
        </Button>
      </div>
      <p className="privacy-note">
        {esLibre
          ? 'La lectura se guarda cuando eliges «Ver interpretación». Puedes cerrar tu historia desde la primera carta.'
          : 'La lectura se guarda cuando completas las posiciones y eliges «Ver interpretación».'}
      </p>
      {activa !== null && (
        <Sheet title={`Identificar · ${nombrePosicion(activa)}`} onClose={() => setActiva(null)}>
          <p className="physical-step" ref={paso} tabIndex={-1}>
            {esLibre
              ? `${nombrePosicion(activa)} · Máximo ${MAX_LIBRE} cartas`
              : `Posición ${activa + 1} de ${nombres.length}`}
          </p>
          <IdentificadorCarta
            onCameraActive={setCamaraEncendida}
            cartasUsadas={cartasUsadas}
            permitirInvertidas={invertidas}
            conPregunta={false}
            textoConfirmar="Asignar a esta posición"
            onConfirmar={asignar}
          />
        </Sheet>
      )}
      <ConfirmarAbandono
        accion={abandono.salida}
        onClose={abandono.cerrarSalida}
        ampliacion={!!continuacion}
      />
    </section>
  )
}
