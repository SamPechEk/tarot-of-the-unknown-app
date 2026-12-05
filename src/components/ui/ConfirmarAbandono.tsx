import { Button, Sheet } from './index'
export default function ConfirmarAbandono({
  accion,
  onClose,
}: {
  accion: (() => void) | null
  onClose: () => void
}) {
  return (
    accion && (
      <Sheet title="¿Abandonar esta tirada?" onClose={onClose} narrow>
        <p>
          Las cartas asignadas se descartarán. Esta tirada todavía no está guardada en el historial.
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
