export function avisar(mensaje: string, id = mensaje) {
  window.dispatchEvent(new CustomEvent('totu:aviso', { detail: { mensaje, id } }))
}
export function enfocar(elemento: HTMLElement | null) {
  elemento?.focus({ preventScroll: true })
}
