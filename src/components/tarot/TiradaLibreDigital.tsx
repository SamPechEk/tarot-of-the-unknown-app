import { useCallback, useEffect, useRef, useState } from 'react'
import { Layers, Undo2, Check } from 'lucide-react'
import { cartaPorId, type Carta, type Lectura } from '../../data/types'
import {
  sacarCartaLibre,
  deshacerCartaLibre,
  MAX_LIBRE,
  PISTA_LIBRE,
  LIMITE_LIBRE,
  type BarajaLibre,
} from '../../lib/baraja'
import { enfocar } from '../../lib/uiContract'
import { useAbandonoBorrador } from '../../lib/useAbandonoBorrador'
import { Badge, Button } from '../ui'
import ConfirmarAbandono from '../ui/ConfirmarAbandono'
import CartaVisual from './CartaVisual'

export default function TiradaLibreDigital({
  id,
  pregunta,
  invertidas,
  inicial,
  onCompletar,
  onCancelar,
  onFicha,
  continuacion,
}: {
  id: string
  pregunta: string
  invertidas: boolean
  inicial: BarajaLibre
  onCompletar: (lectura: Lectura) => void
  onCancelar: () => void
  onFicha: (c: Carta) => void
  continuacion?: Lectura
}) {
  const [baraja, setBaraja] = useState(inicial)
  const [reveladas, setReveladas] = useState<string[]>(
    continuacion?.cartas.map((c) => c.cartaId) || [],
  )
  const [busy, setBusy] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const cartaPendienteDeFoco = useRef<string | null>(null)
  const finalizando = useRef(false)
  const acciones = useRef<HTMLDivElement>(null)
  const abandono = useAbandonoBorrador(baraja.cartas.length > 0, onCancelar)
  const maximo = baraja.cartas.length >= MAX_LIBRE
  useEffect(() => () => clearTimeout(timer.current), [])
  const enfocarCarta = useCallback(
    (cartaId: string) => {
      requestAnimationFrame(() => {
        const destino = document.getElementById(`libre-${id}-${cartaId}`)
        enfocar(destino)
        destino?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      })
    },
    [id],
  )
  useEffect(() => {
    // La nueva carta debe estar montada antes de buscar su título.
    const cartaId = cartaPendienteDeFoco.current
    if (!cartaId) return
    cartaPendienteDeFoco.current = null
    enfocarCarta(cartaId)
  }, [baraja.cartas, enfocarCarta])
  useEffect(() => {
    if (continuacion) {
      requestAnimationFrame(() => {
        enfocar(acciones.current)
        acciones.current?.scrollIntoView({ block: 'center', behavior: 'instant' })
      })
      return
    }
    const ultima = inicial.cartas.at(-1)
    if (ultima) enfocarCarta(ultima.cartaId)
  }, [enfocarCarta, inicial, continuacion])
  function sacar() {
    if (busy || maximo) return
    setBusy(true)
    timer.current = setTimeout(
      () => {
        const siguiente = sacarCartaLibre(baraja, invertidas)
        cartaPendienteDeFoco.current = siguiente.cartas.at(-1)?.cartaId || null
        setBaraja(siguiente)
        setBusy(false)
      },
      matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500,
    )
  }
  function deshacer() {
    if (busy) return
    const ultima = baraja.cartas.at(-1)
    setBaraja(deshacerCartaLibre(baraja))
    if (ultima) setReveladas((prev) => prev.filter((id) => id !== ultima.cartaId))
    requestAnimationFrame(() => enfocar(acciones.current))
  }
  function terminar() {
    if (!baraja.cartas.length || busy || finalizando.current) return
    finalizando.current = true
    onCompletar({
      id,
      fechaISO: continuacion?.fechaISO || new Date().toISOString(),
      tipo: 'libre',
      origen: 'digital',
      pregunta,
      cartas: baraja.cartas,
      ia:
        continuacion && JSON.stringify(continuacion.cartas) === JSON.stringify(baraja.cartas)
          ? continuacion.ia
          : {},
    })
  }
  return (
    <section className="free-reading" aria-label="Tirada libre digital">
      <div className="section-divider">
        <span>UNA HISTORIA, CARTA A CARTA</span>
        <i />
      </div>
      <h2>
        Deja que el relato <em>se abra.</em>
      </h2>
      <p className="free-hint">{PISTA_LIBRE}</p>
      {pregunta && <p className="reading-question">«{pregunta}»</p>}
      <p className="free-count" role="status">
        {baraja.cartas.length} {baraja.cartas.length === 1 ? 'carta sacada' : 'cartas sacadas'} ·
        Máximo {MAX_LIBRE}
      </p>
      <div className="spread-grid spread-libre free-sequence">
        {baraja.cartas.map((c) => {
          const carta = cartaPorId(c.cartaId),
            abierta = reveladas.includes(c.cartaId)
          return (
            <article className="spread-card" key={c.cartaId}>
              <h3 className="spread-position" id={`libre-${id}-${c.cartaId}`} tabIndex={-1}>
                {c.posicion}
                {abierta ? ` · ${carta.nombre}` : ''}
              </h3>
              <CartaVisual
                carta={carta}
                revelada={abierta}
                invertida={c.orientacion === 'invertida'}
                onReveal={() => {
                  setReveladas((prev) => [...prev, c.cartaId])
                  enfocarCarta(c.cartaId)
                }}
                onSelect={() => onFicha(carta)}
              />
              <div className="spread-info">
                {abierta ? (
                  <>
                    <h3>{carta.nombre}</h3>
                    <Badge>{c.orientacion === 'invertida' ? 'Invertida' : 'Al derecho'}</Badge>
                    <Button variant="ghost" onClick={() => onFicha(carta)}>
                      Ver ficha
                    </Button>
                  </>
                ) : (
                  <p>Toca para revelar</p>
                )}
              </div>
            </article>
          )
        })}
      </div>
      {maximo && (
        <p className="free-limit" role="status">
          {LIMITE_LIBRE}
        </p>
      )}
      <div className="free-actions" ref={acciones} tabIndex={-1}>
        <Button onClick={sacar} busy={busy} disabled={maximo}>
          <Layers size={18} />
          {busy ? 'Barajando…' : 'Sacar una carta'}
        </Button>
        <Button variant="secondary" onClick={deshacer} disabled={busy || !baraja.cartas.length}>
          <Undo2 size={17} />
          Deshacer última carta
        </Button>
        <Button onClick={terminar} disabled={busy || !baraja.cartas.length}>
          <Check size={18} />
          Terminar lectura
        </Button>
        <Button variant="ghost" onClick={abandono.pedirSalida} disabled={busy}>
          Abandonar tirada
        </Button>
      </div>
      <p className="privacy-note">
        La lectura se guarda cuando eliges «Terminar lectura». Las cartas pendientes de revelar se
        descubren al terminar.
      </p>
      <ConfirmarAbandono
        accion={abandono.salida}
        onClose={abandono.cerrarSalida}
        ampliacion={!!continuacion}
      />
    </section>
  )
}
