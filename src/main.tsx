import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import './mobile.css'
import { prepararMazoOffline } from './lib/offlineDeck'
import { registerSW } from 'virtual:pwa-register'

registerSW({ immediate: true })
const limpiarMazoOffline = prepararMazoOffline()
if (import.meta.hot) import.meta.hot.dispose(limpiarMazoOffline)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
