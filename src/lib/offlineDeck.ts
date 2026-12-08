import datos from '../data/cartas.json'

/** Descarga reanudable del mazo fuera del precache, sólo con la app visible y ociosa. */
export function prepararMazoOffline() {
  if (!('serviceWorker' in navigator) || !('caches' in window)) return () => {}
  let destroyed = false
  let running = false
  let controller: AbortController | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let idle: number | undefined
  const canRun = () =>
    !destroyed && !document.hidden && navigator.onLine && !!navigator.serviceWorker.controller
  const schedule = () => {
    if (!canRun() || running || timer !== undefined || idle !== undefined) return
    if ('requestIdleCallback' in window)
      idle = window.requestIdleCallback(
        () => {
          idle = undefined
          void download()
        },
        { timeout: 5000 },
      )
    else
      timer = setTimeout(() => {
        timer = undefined
        void download()
      }, 1500)
  }
  async function download() {
    if (!canRun() || running) return
    running = true
    controller = new AbortController()
    try {
      const cache = await caches.open('totu-cartas-v1')
      for (const carta of datos.cartas) {
        if (!canRun() || controller.signal.aborted) break
        const url = `/cartas/${carta.id}.jpg`
        if (await cache.match(url)) continue
        // Cede entre fotos; fetch pasa por el CacheFirst del service worker.
        await new Promise<void>((resolve) => setTimeout(resolve, 80))
        if (!canRun() || controller.signal.aborted) break
        const response = await fetch(url, { signal: controller.signal })
        if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) break
        await response.blob()
      }
    } catch {
      /* Sin red, espacio o permiso: reintenta al recuperar conexión o visibilidad. */
    } finally {
      const reanudar = controller.signal.aborted && canRun()
      running = false
      controller = undefined
      if (reanudar) schedule()
    }
  }
  function sync() {
    if (!canRun()) {
      controller?.abort()
      if (idle !== undefined) {
        window.cancelIdleCallback(idle)
        idle = undefined
      }
      // El timer en curso permite resolver la espera y liberar running.
    } else schedule()
  }
  navigator.serviceWorker.addEventListener('controllerchange', sync)
  document.addEventListener('visibilitychange', sync)
  window.addEventListener('online', sync)
  window.addEventListener('offline', sync)
  window.addEventListener('pageshow', sync)
  const stop = () => controller?.abort()
  window.addEventListener('pagehide', stop)
  void navigator.serviceWorker.ready.then(schedule).catch(() => {})
  return () => {
    destroyed = true
    controller?.abort()
    if (idle !== undefined) window.cancelIdleCallback(idle)
    if (timer !== undefined) clearTimeout(timer)
    window.removeEventListener('pagehide', stop)
    navigator.serviceWorker.removeEventListener('controllerchange', sync)
    document.removeEventListener('visibilitychange', sync)
    window.removeEventListener('online', sync)
    window.removeEventListener('offline', sync)
    window.removeEventListener('pageshow', sync)
  }
}
