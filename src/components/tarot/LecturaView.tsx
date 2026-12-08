import { useEffect, useRef, useState } from 'react'
import { Eye } from 'lucide-react'
import { cartaPorId, type Carta, type Lectura } from '../../data/types'
import { guardarLectura, leer } from '../../lib/storage'
import { avisar, enfocar } from '../../lib/uiContract'
import { Badge, Button } from '../ui'
import CartaVisual from './CartaVisual'
import PanelInterpretacion from './PanelInterpretacion'
import MazoFisico from './MazoFisico'
import TiradaLibreDigital from './TiradaLibreDigital'
import CompartirLectura from './CompartirLectura'
import { MAX_LIBRE, LIMITE_LIBRE, reanudarBarajaLibre, type BarajaLibre } from '../../lib/baraja'
type Props = {
  lectura: Lectura
  bocaAbajo?: boolean
  guardarAlCompletar?: boolean
  onFicha: (c: Carta) => void
  onEditingChange?: (editando: boolean) => void
}
export default function LecturaView(props: Props) {
  const [actual, setActual] = useState(props.lectura)
  const [editor, setEditor] = useState(false)
  const [revision, setRevision] = useState(0)
  const [iaOcupada, setIaOcupada] = useState(false)
  const [baraja, setBaraja] = useState<BarajaLibre | null>(null)
  const invertidas = leer<boolean>('invertidas', false) === true
  function editar(valor: boolean) {
    setEditor(valor)
    props.onEditingChange?.(valor)
  }
  function completar(nueva: Lectura) {
    setActual(nueva)
    editar(false)
    setRevision((r) => r + 1)
  }
  if (editor)
    return actual.origen === 'fisico' ? (
      <MazoFisico
        id={actual.id}
        tipo="libre"
        pregunta={actual.pregunta}
        invertidas={invertidas}
        continuacion={actual}
        onCancelar={() => editar(false)}
        onCompletar={completar}
      />
    ) : (
      <TiradaLibreDigital
        id={actual.id}
        pregunta={actual.pregunta}
        invertidas={invertidas}
        inicial={baraja!}
        continuacion={actual}
        onCancelar={() => editar(false)}
        onCompletar={completar}
        onFicha={props.onFicha}
      />
    )
  return (
    <>
      <LecturaContenido
        {...props}
        lectura={actual}
        key={revision}
        guardarAlCompletar={revision > 0 || props.guardarAlCompletar}
        onIaBusy={setIaOcupada}
        onActualizar={setActual}
      />
      {actual.tipo === 'libre' && (
        <div className="extend-reading">
          <Button
            disabled={actual.cartas.length >= MAX_LIBRE || iaOcupada}
            onClick={() => {
              setBaraja(reanudarBarajaLibre(actual.cartas))
              editar(true)
            }}
          >
            Añadir otra carta
          </Button>
          {actual.cartas.length >= MAX_LIBRE && (
            <p className="free-limit" role="status">
              {LIMITE_LIBRE}
            </p>
          )}
        </div>
      )}
    </>
  )
}
function LecturaContenido({
  lectura,
  bocaAbajo = false,
  guardarAlCompletar = false,
  onFicha,
  onIaBusy,
  onActualizar,
}: Props & { onIaBusy: (busy: boolean) => void; onActualizar: (lectura: Lectura) => void }) {
  const [reveladas, setReveladas] = useState<string[]>(
    bocaAbajo ? [] : lectura.cartas.map((c) => c.cartaId),
  )
  const todas = reveladas.length === lectura.cartas.length
  const guardada = useRef(false)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (todas && !guardada.current && guardarAlCompletar) {
      guardada.current = true
      if (guardarLectura(lectura))
        avisar('Tu lectura se guardó en el historial.', `guardada-${lectura.id}`)
      enfocar(panel.current)
      if (lectura.tipo === 'libre')
        panel.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
    }
  }, [todas, guardarAlCompletar, lectura])
  function revelar(id: string) {
    setReveladas((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }
  return (
    <div className="reading-view">
      {lectura.pregunta && <p className="reading-question">«{lectura.pregunta}»</p>}
      {lectura.tipo === 'cruz_celta' && (
        <section className="celtic-section">
          <h3>El mapa de tu Cruz Celta</h3>
          <p className="muted">Toca una posición para ir a su carta.</p>
          <div className="celtic-diagram" role="group" aria-label="Posiciones de la Cruz Celta">
            {lectura.cartas.map((c, i) => (
              <button
                type="button"
                className={`celtic-pos pos-${i + 1}`}
                key={c.cartaId}
                aria-label={`${i + 1}. ${c.posicion}`}
                onClick={() => {
                  const destino = document.getElementById(`pos-${lectura.id}-${i}`)
                  destino?.scrollIntoView({
                    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                      ? 'instant'
                      : 'smooth',
                    block: 'center',
                  })
                  enfocar(destino)
                }}
              >
                <span>{i + 1}</span>
              </button>
            ))}
          </div>
        </section>
      )}
      <div
        className={`spread-grid ${lectura.tipo === 'libre' && lectura.cartas.length > 1 ? 'spread-libre' : `spread-${lectura.cartas.length}`}`}
      >
        {lectura.cartas.map((c, i) => {
          const carta = cartaPorId(c.cartaId),
            abierta = reveladas.includes(c.cartaId)
          return (
            <article
              className="spread-card"
              id={`pos-${lectura.id}-${i}`}
              tabIndex={-1}
              key={c.cartaId}
            >
              <p className="spread-position">{c.posicion}</p>
              <CartaVisual
                carta={carta}
                revelada={abierta}
                invertida={c.orientacion === 'invertida'}
                onReveal={() => revelar(c.cartaId)}
              />
              <div className="spread-info">
                {abierta ? (
                  <>
                    <h3>{carta.nombre}</h3>
                    <span className="orientation">
                      {c.orientacion === 'invertida' ? <Badge>Invertida</Badge> : 'Al derecho'}
                    </span>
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
      {!todas && (
        <div className="reveal-all">
          <Button
            variant="secondary"
            onClick={() => setReveladas(lectura.cartas.map((c) => c.cartaId))}
          >
            <Eye size={18} /> Revelar todas
          </Button>
          <p className="muted">
            {reveladas.length} de {lectura.cartas.length}{' '}
            {lectura.cartas.length === 1 ? 'carta descubierta' : 'cartas descubiertas'}
          </p>
        </div>
      )}
      {todas && (
        <div ref={panel} tabIndex={-1}>
          <div className="reading-status" data-reading-toast />
          <CompartirLectura lectura={lectura} />
          <PanelInterpretacion
            lectura={lectura}
            onBusyChange={onIaBusy}
            onActualizar={onActualizar}
          />
        </div>
      )}
    </div>
  )
}
