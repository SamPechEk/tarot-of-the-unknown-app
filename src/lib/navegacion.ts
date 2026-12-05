export type IntentoNavegacion = CustomEvent<{ continuar: () => void }>
function permitir(continuar: () => void) {
  return window.dispatchEvent(
    new CustomEvent('totu:antes-de-salir', { cancelable: true, detail: { continuar } }),
  )
}
export function navegar(ruta: string) {
  if (location.pathname === ruta) return
  const continuar = () => {
    history.pushState({ totuIndice: (history.state?.totuIndice || 0) + 1 }, '', ruta)
    window.dispatchEvent(new Event('totu:ruta'))
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  if (permitir(continuar)) continuar()
}
export function escucharNavegacion(cambio: () => void) {
  let indice = history.state?.totuIndice || 0
  history.replaceState({ ...history.state, totuIndice: indice }, '')
  let restaurando = false,
    autorizado = false
  let alRestaurar: (() => void) | null = null
  const actualizar = () => {
    indice = history.state?.totuIndice || 0
    cambio()
  }
  const volver = () => {
    if (restaurando) {
      restaurando = false
      const accion = alRestaurar
      alRestaurar = null
      accion?.()
      return
    }
    if (autorizado) {
      autorizado = false
      actualizar()
      return
    }
    const destino = history.state?.totuIndice ?? indice - 1
    const delta = indice - destino
    const continuar = () => {
      const ejecutar = () => {
        autorizado = true
        history.go(-delta)
      }
      if (restaurando) alRestaurar = ejecutar
      else ejecutar()
    }
    if (!delta || permitir(continuar)) actualizar()
    else {
      restaurando = true
      history.go(delta)
    }
  }
  window.addEventListener('totu:ruta', actualizar)
  window.addEventListener('popstate', volver)
  return () => {
    window.removeEventListener('totu:ruta', actualizar)
    window.removeEventListener('popstate', volver)
  }
}
