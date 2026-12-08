import {
  BookOpen,
  Camera,
  Home,
  Layers,
  History,
  Moon,
  Sun,
  Sprout,
  ArrowUpRight,
} from 'lucide-react'
import type { MouseEvent, ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { leer, guardar } from '../../lib/storage'
import BosqueVisual from '../effects/BosqueVisual'
import { navegar } from '../../lib/navegacion'

export function Link({
  to,
  children,
  className = '',
  ...props
}: {
  to: string
  children: ReactNode
  className?: string
  'aria-label'?: string
  'aria-current'?: 'page'
}) {
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault()
      navegar(to)
    }
  }
  return (
    <a {...props} href={to} onClick={click} className={className}>
      {children}
    </a>
  )
}
const destinos = [
  { path: '/', label: 'Inicio', Icon: Home },
  { path: '/tiradas', label: 'Tiradas', Icon: Layers },
  { path: '/escanear', label: 'Escanear', Icon: Camera },
  { path: '/guia', label: 'Guía', Icon: BookOpen },
  { path: '/historial', label: 'Historial', Icon: History },
]
export default function AppShell({ path, children }: { path: string; children: ReactNode }) {
  const [tema, setTema] = useState<'dark' | 'light'>(() =>
    leer<string>('tema', 'dark') === 'light' ? 'light' : 'dark',
  )
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    document.documentElement.dataset.theme = tema
    guardar('tema', tema)
  }, [tema])
  useEffect(() => {
    const estado = () => setOnline(navigator.onLine)
    window.addEventListener('online', estado)
    window.addEventListener('offline', estado)
    return () => {
      window.removeEventListener('online', estado)
      window.removeEventListener('offline', estado)
    }
  }, [])
  return (
    <>
      <BosqueVisual path={path} />
      <a href="#contenido" className="skip-link">
        Saltar al contenido
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <span className="brand-symbol">
              <Sprout size={26} strokeWidth={1.4} />
            </span>
            <span>
              Tarot of <i>the</i> Unknown<small>UN VIAJE HACIA DENTRO</small>
            </span>
          </Link>
          <div className="top-actions">
            <Link to="/aprende" className={`learn-link ${path === '/aprende' ? 'selected' : ''}`}>
              <BookOpen size={17} />
              <span>Aprende</span>
            </Link>
            <button
              className="icon-button theme-button"
              aria-label={tema === 'dark' ? 'Activar tema claro' : 'Activar tema oscuro'}
              onClick={() => setTema(tema === 'dark' ? 'light' : 'dark')}
            >
              {tema === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>
      </header>
      <main id="contenido" tabIndex={-1} className="main-content">
        {!online && (
          <p className="offline-note">
            <span className="status-dot" /> Estás sin conexión. Tu guía y tus lecturas siguen aquí.
          </p>
        )}
        {children}
      </main>
      <footer className="footer">
        <span className="footer-ornament">❦</span>
        <p>Un pequeño refugio en lo Desconocido.</p>
        <span>
          Hecho por{' '}
          <a href="https://github.com/SamPechEk" target="_blank" rel="noreferrer">
            Samuel Pech Ek
            <ArrowUpRight size={12} />
          </a>
        </span>
        <div className="footer-links">
          <Link to="/creditos" className="footer-credits">
            Créditos y atribuciones
          </Link>
          <Link to="/manual" className="footer-manual">
            Manual
          </Link>
        </div>
      </footer>
      <nav className="bottom-nav" aria-label="Navegación principal">
        <div>
          {destinos.map(({ path: ruta, label, Icon }) => (
            <Link
              key={ruta}
              to={ruta}
              className={path === ruta ? 'active' : ''}
              aria-label={label}
              aria-current={path === ruta ? 'page' : undefined}
            >
              <Icon size={21} strokeWidth={1.5} />
              <span>{label}</span>
              {path === ruta && <i />}
            </Link>
          ))}
        </div>
      </nav>
    </>
  )
}
