import { useState } from 'react'
import { Sparkles, ArrowDown, Leaf } from 'lucide-react'
import { cartaPorId, type Lectura, type Modo } from '../../data/types'
import { significado, conjunta, ambitos } from '../../lib/interpretacion'
import { interpretarIA } from '../../lib/iaClient'
import { guardarLectura, historial } from '../../lib/storage'
import { Badge, Button, Tabs } from '../ui'

const enfoques = [
  { value: 'clasica', label: 'Clásica' },
  { value: 'sombra', label: 'Sombra' },
  { value: 'consejo', label: 'Consejo' },
] as const
export default function PanelInterpretacion({
  lectura,
  onBusyChange,
  onActualizar,
}: {
  lectura: Lectura
  onBusyChange?: (busy: boolean) => void
  onActualizar?: (lectura: Lectura) => void
}) {
  const [modo, setModo] = useState<'clasica' | 'sombra' | 'consejo'>('clasica')
  const [enfoqueIA, setEnfoqueIA] = useState<Modo>('clasica')
  const [respuestas, setRespuestas] = useState(lectura.ia || {})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const lecturaConjunta = conjunta(lectura.cartas)
  async function consultar() {
    if (busy) return
    setBusy(true)
    onBusyChange?.(true)
    setError('')
    try {
      const respuesta = await interpretarIA({
        tipoTirada: lectura.tipo,
        modo: enfoqueIA,
        pregunta: lectura.pregunta,
        cartas: lectura.cartas.map((c) => ({
          nombre: cartaPorId(c.cartaId).nombre,
          orientacion: c.orientacion,
          posicion: c.posicion,
        })),
      })
      const nuevas = { ...respuestas, [enfoqueIA]: respuesta }
      setRespuestas(nuevas)
      onActualizar?.({ ...lectura, ia: nuevas })
      const ultima = historial().find((l) => l.id === lectura.id)
      if (!ultima || JSON.stringify(ultima.cartas) === JSON.stringify(lectura.cartas))
        guardarLectura({ ...lectura, ia: nuevas })
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
      onBusyChange?.(false)
    }
  }
  return (
    <section className="interpretation">
      <div className="section-divider">
        <span>
          <Leaf size={16} /> Tu lectura
        </span>
        <i />
      </div>
      <h2>
        Un momento para <em>reflexionar.</em>
      </h2>
      <p className="muted reading-origin">Textos de la guía · Disponible sin conexión</p>
      <Tabs label="Enfoque de interpretación" value={modo} options={enfoques} onChange={setModo} />
      <div className="meaning-list">
        {lectura.cartas.map((c, i) => {
          const carta = cartaPorId(c.cartaId)
          return (
            <article className="reading-meaning" key={c.cartaId}>
              <span className="meaning-number">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <p className="eyebrow">{c.posicion}</p>
                <h3>
                  {carta.nombre} {c.orientacion === 'invertida' && <Badge>Invertida</Badge>}
                </h3>
                <p className="reading-meta">
                  {[carta.personaje, carta.palo, carta.elemento].filter(Boolean).join(' · ')}
                </p>
                <div className="keywords">
                  {carta.palabras_clave.map((p) => (
                    <Badge key={p}>{p}</Badge>
                  ))}
                </div>
                {modo === 'clasica' && <p>{significado(c)}</p>}
                {modo === 'sombra' && (
                  <>
                    <h4>Observa el contraste</h4>
                    <blockquote>
                      <strong>Al derecho</strong>
                      <p>{carta.al_derecho}</p>
                      <strong>Invertida</strong>
                      <p>{carta.invertida}</p>
                    </blockquote>
                    <p className="reflection">
                      ¿Qué aspecto de «{carta.palabras_clave.join('», «')}» podrías estar evitando,
                      reprimiendo o bloqueando en «{c.posicion}»?
                    </p>
                  </>
                )}
                {modo === 'consejo' && (
                  <>
                    <p>{significado(c)}</p>
                    <p className="reflection">
                      En «{c.posicion}», observa el ámbito de {ambitos[carta.palo_id]}. Elige una de
                      estas palabras: {carta.palabras_clave.join(' · ')}. ¿Qué acción pequeña y
                      concreta puedes anotar hoy a partir de ella?
                    </p>
                  </>
                )}
              </div>
            </article>
          )
        })}
      </div>
      {(lectura.cartas.length > 1 || lectura.tipo === 'libre') && (
        <section className="joint-reading">
          <p className="eyebrow">LAS CARTAS EN CONJUNTO</p>
          <h3>{lectura.tipo === 'libre' ? 'La historia de tu lectura' : 'El hilo de tu tirada'}</h3>
          <p>{lecturaConjunta.resumen}</p>
          <div className="keywords">
            {Object.entries(lecturaConjunta.elementos).map(([e, n]) => (
              <Badge key={e}>
                {e}: {n}
              </Badge>
            ))}
          </div>
          <p className="muted">
            {lectura.tipo === 'libre'
              ? 'La primera carta abre el relato y la última lo cierra. Lee en orden las palabras de cada carta y observa cómo se desarrolla tu historia:'
              : 'Observa cómo se conectan estas palabras desde el inicio hasta el desenlace:'}
          </p>
          <ol className="keyword-path">
            {lecturaConjunta.recorrido.map((c, i) => (
              <li key={c.posicion}>
                <small>{c.posicion}</small>
                <p>{c.palabras}</p>
                {i < lectura.cartas.length - 1 && <ArrowDown size={14} aria-hidden="true" />}
              </li>
            ))}
          </ol>
          {lectura.tipo === 'libre' && lectura.cartas.length > 1 && (
            <p className="reflection">
              Del comienzo al cierre, ¿cómo se relacionan «{lecturaConjunta.recorrido[0].palabras}»
              y «{lecturaConjunta.recorrido.at(-1)!.palabras}» con tu pregunta?
            </p>
          )}
        </section>
      )}
      <section className="ai-panel">
        <div className="ai-heading">
          <Sparkles size={23} strokeWidth={1.4} />
          <div>
            <p className="eyebrow">UNA MIRADA ADICIONAL</p>
            <h3>Interpretación por IA</h3>
          </div>
          <Badge>Opcional</Badge>
        </div>
        <p className="muted">
          Explora otra perspectiva con Gemini. Requiere conexión y configuración del servidor.
        </p>
        <label className="field-label">
          Enfoque
          <select
            value={enfoqueIA}
            onChange={(e) => setEnfoqueIA(e.target.value as Modo)}
            disabled={busy}
          >
            <option value="clasica">Clásica</option>
            <option value="sombra">Sombra</option>
            <option value="consejo">Consejo</option>
            <option value="libre">Lectura libre</option>
          </select>
        </label>
        <Button variant="secondary" busy={busy} onClick={consultar}>
          <Sparkles size={17} />
          {busy ? 'Consultando IA…' : 'Interpretar con IA'}
        </Button>
        {error && (
          <p className="inline-error" role="status">
            {error}
          </p>
        )}
        {respuestas[enfoqueIA] && (
          <div className="ai-result" aria-live="polite">
            <div className="keywords">
              <Badge>Generada por IA</Badge>
              <span className="muted">
                {respuestas[enfoqueIA]!.cached ? 'Desde caché · ' : ''}
                {respuestas[enfoqueIA]!.modelo}
              </span>
            </div>
            <p>{respuestas[enfoqueIA]!.texto}</p>
          </div>
        )}
        <p className="privacy-note">
          Al consultar se envían tu pregunta, las cartas y sus posiciones al servidor y a Gemini. Tu
          guía offline sigue disponible.
        </p>
      </section>
    </section>
  )
}
