import { useState } from 'react'
import { type Carta, type Lectura } from '../data/types'
import { Button } from '../components/ui'
import LecturaView from '../components/tarot/LecturaView'
import IdentificadorCarta from '../components/scanner/IdentificadorCarta'

export default function EscanearPage({ onFicha }: { onFicha: (c: Carta) => void }) {
  const [lectura, setLectura] = useState<Lectura | null>(null)
  return (
    <>
      <header className="page-heading">
        <p className="eyebrow">TU MAZO TAMBIÉN TIENE UN LUGAR AQUÍ</p>
        <h1>
          Una carta. <em>Otra perspectiva.</em>
        </h1>
        <p>Reconoce una carta de tu mazo y abre su interpretación.</p>
      </header>
      <IdentificadorCarta
        onConfirmar={(carta, orientacion, pregunta, procedencia) => {
          setLectura({
            id: crypto.randomUUID(),
            fechaISO: new Date().toISOString(),
            tipo: 'escaneo',
            pregunta: pregunta.trim(),
            cartas: [
              {
                cartaId: carta.id,
                orientacion,
                posicion: 'Carta confirmada',
                ...(procedencia ? { procedencia } : {}),
              },
            ],
            ia: {},
          })
        }}
        onReiniciar={() => setLectura(null)}
        resultado={
          lectura && (
            <div tabIndex={-1}>
              <div className="history-toolbar">
                <h2>Tu carta confirmada</h2>
                <Button variant="ghost" onClick={() => setLectura(null)}>
                  Identificar otra carta
                </Button>
              </div>
              <LecturaView
                key={lectura.id}
                lectura={lectura}
                guardarAlCompletar
                onFicha={onFicha}
              />
            </div>
          )
        }
      />
    </>
  )
}
