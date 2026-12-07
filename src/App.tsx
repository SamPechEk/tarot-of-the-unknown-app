import { useEffect, useRef, useState } from 'react'
import type { Carta } from './data/types'
import AppShell, { Link } from './components/layout/AppShell'
import { EmptyState, ToastHost } from './components/ui'
import FichaCarta from './components/tarot/FichaCarta'
import InicioPage from './pages/InicioPage'
import GuiaPage from './pages/GuiaPage'
import TiradasPage from './pages/TiradasPage'
import EscanearPage from './pages/EscanearPage'
import HistorialPage from './pages/HistorialPage'
import AprendePage from './pages/AprendePage'
import CreditosPage from './pages/CreditosPage'
import ManualPage from './pages/ManualPage'
import { escucharNavegacion } from './lib/navegacion'
const titulos: Record<string, string> = {
  '/': 'Inicio',
  '/guia': 'Guía',
  '/tiradas': 'Tiradas',
  '/escanear': 'Escanear',
  '/historial': 'Historial',
  '/aprende': 'Aprende',
  '/creditos': 'Créditos',
  '/manual': 'Manual',
}
export default function App() {
  const [path, setPath] = useState(location.pathname.replace(/\/$/, '') || '/')
  const [carta, setCarta] = useState<Carta | null>(null)
  const primera = useRef(true)
  useEffect(() => {
    const cambio = () => {
      setPath(location.pathname.replace(/\/$/, '') || '/')
      setCarta(null)
    }
    return escucharNavegacion(cambio)
  }, [])
  useEffect(() => {
    document.title = `${titulos[path] || 'Página no encontrada'} · Tarot of the Unknown`
    if (primera.current) {
      primera.current = false
      return
    }
    document.getElementById('contenido')?.focus({ preventScroll: true })
  }, [path])
  const props = { onFicha: setCarta }
  return (
    <AppShell path={path}>
      {path === '/' ? (
        <InicioPage {...props} />
      ) : path === '/guia' ? (
        <GuiaPage {...props} />
      ) : path === '/tiradas' ? (
        <TiradasPage {...props} />
      ) : path === '/escanear' ? (
        <EscanearPage {...props} />
      ) : path === '/historial' ? (
        <HistorialPage {...props} />
      ) : path === '/aprende' ? (
        <AprendePage />
      ) : path === '/creditos' ? (
        <CreditosPage />
      ) : path === '/manual' ? (
        <ManualPage />
      ) : (
        <EmptyState
          title="Este sendero no aparece en el mapa"
          action={
            <Link to="/" className="button primary">
              Volver al inicio
            </Link>
          }
        >
          Puedes seguir explorando desde el inicio.
        </EmptyState>
      )}
      {carta && <FichaCarta carta={carta} onClose={() => setCarta(null)} />}
      <ToastHost />
    </AppShell>
  )
}
