import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react'
import { LoaderCircle, X, Leaf } from 'lucide-react'
import { enfocar } from '../../lib/uiContract'
import { createPortal } from 'react-dom'

export function Button({
  children,
  variant = 'primary',
  busy = false,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  busy?: boolean
}) {
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || busy}
      aria-busy={busy || undefined}
      className={`button ${variant} ${className}`}
    >
      {busy && <LoaderCircle size={17} className="spin" aria-hidden="true" />}
      {children}
    </button>
  )
}
export const Badge = ({ children }: { children: ReactNode }) => (
  <span className="badge">{children}</span>
)
export function Tabs<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled = false,
  descriptionId,
}: {
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (v: T) => void
  disabled?: boolean
  descriptionId?: string
}) {
  return (
    <div className="tabs" role="group" aria-label={label} aria-describedby={descriptionId}>
      {options.map((o) => (
        <button
          type="button"
          disabled={disabled}
          key={o.value}
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
export function Sheet({
  title,
  children,
  onClose,
  narrow = false,
  className = '',
}: {
  title: string
  children: ReactNode
  onClose: () => void
  narrow?: boolean
  className?: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const previo = document.activeElement as HTMLElement | null
    const dialog = ref.current!
    dialog.showModal()
    document.body.classList.add('modal-open')
    window.dispatchEvent(new Event('totu:modal'))
    return () => {
      dialog.close()
      document.body.classList.toggle('modal-open', Boolean(document.querySelector('dialog[open]')))
      enfocar(previo)
      window.dispatchEvent(new Event('totu:modal'))
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className={`sheet ${narrow ? 'narrow' : ''} ${className}`}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="sheet-inner">
        <header className="sheet-header">
          <h2 id={titleId}>{title}</h2>
          <Button variant="ghost" aria-label="Cerrar" onClick={onClose}>
            <X size={22} />
          </Button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
export function EmptyState({
  title,
  children,
  action,
}: {
  title: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="empty-state">
      <Leaf size={38} strokeWidth={1} aria-hidden="true" />
      <h2>{title}</h2>
      <p>{children}</p>
      {action}
    </div>
  )
}
export function ToastHost() {
  const [contenedor, setContenedor] = useState<HTMLElement>(document.body)
  const [toast, setToast] = useState<{ mensaje: string; id: string } | null>(null)
  const last = useRef({ id: '', time: 0 })
  useEffect(() => {
    const modal = () => {
      const abiertos = document.querySelectorAll<HTMLDialogElement>('dialog[open]')
      const raiz = abiertos[abiertos.length - 1] || document.body
      setContenedor(raiz.querySelector<HTMLElement>('[data-reading-toast]') || raiz)
    }
    window.addEventListener('totu:modal', modal)
    const escuchar = (e: Event) => {
      const detail = (e as CustomEvent<{ mensaje: string; id: string }>).detail
      if (last.current.id === detail.id && Date.now() - last.current.time < 1500) return
      last.current = { id: detail.id, time: Date.now() }
      modal()
      setToast(detail)
    }
    window.addEventListener('totu:aviso', escuchar)
    return () => {
      window.removeEventListener('totu:aviso', escuchar)
      window.removeEventListener('totu:modal', modal)
    }
  }, [])
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 6000)
      return () => clearTimeout(timer)
    }
  }, [toast])
  return createPortal(
    <div className="toast-host" role="status" aria-live="polite" aria-atomic="true">
      {toast && (
        <div className="toast">
          <span>{toast.mensaje}</span>
          <button aria-label="Cerrar aviso" onClick={() => setToast(null)}>
            <X size={18} />
          </button>
        </div>
      )}
    </div>,
    contenedor,
  )
}
