import { useEffect, useState } from 'react'
import type { IntentoNavegacion } from './navegacion'

export function useAbandonoBorrador(tieneCartas: boolean, cancelar: () => void) {
  const [salida, setSalida] = useState<(() => void) | null>(null)
  useEffect(() => {
    if (!tieneCartas) return
    const alSalir = (event: Event) => {
      event.preventDefault()
      setSalida(() => (event as IntentoNavegacion).detail.continuar)
    }
    window.addEventListener('totu:antes-de-salir', alSalir)
    return () => window.removeEventListener('totu:antes-de-salir', alSalir)
  }, [tieneCartas])
  return {
    salida,
    cerrarSalida: () => setSalida(null),
    pedirSalida: () => (tieneCartas ? setSalida(() => cancelar) : cancelar()),
  }
}
