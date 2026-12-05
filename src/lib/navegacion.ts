export function navegar(ruta: string) {
  if (location.pathname !== ruta) {
    history.pushState({}, '', ruta)
    window.dispatchEvent(new PopStateEvent('popstate'))
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
}
