import { Button, Sheet } from './index'
export default function ConfirmarAbandono({
  accion,
  onClose,
  ampliacion = false,
}: {
  accion: (() => void) | null
  onClose: () => void
  ampliacion?: boolean
}) {
  return (
    accion && (
      <Sheet title="¿Abandonar esta tirada?" onClose={onClose} narrow>
        <p>
          {ampliacion
            ? 'Los cambios se descartarán. Tu lectura anterior seguirá guardada en el historial.'
            : 'Las cartas asignadas se descartarán. Esta tirada todavía no está guardada en el historial.'}
        </p>
        <div className="dialog-actions">
          <Button variant="secondary" onClick={onClose}>
            Seguir con mi tirada
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              onClose()
              accion()
            }}
          >
            Descartar tirada
          </Button>
        </div>
      </Sheet>
    )
  )
}
