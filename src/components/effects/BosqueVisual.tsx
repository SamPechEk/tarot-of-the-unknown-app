import { useEffect, useRef } from 'react'
import './efectos.css'

/** Presentación solamente: observa los estados existentes, nunca decide una lectura. */
export default function BosqueVisual({ path }: { path: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const element = canvas.current!
    const ctx = element.getContext('2d')
    if (!ctx) return
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0,
      previous = 0,
      width = 0,
      height = 0
    let density = 24,
      ratioCap = 1,
      slowFrames = 0
    const particles = Array.from({ length: 26 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      phase: Math.random() * Math.PI * 2,
      leaf: i % 7 === 0,
      speed: 0.006 + Math.random() * 0.009,
    }))
    function resize() {
      width = innerWidth
      height = innerHeight
      const ratio = Math.min(devicePixelRatio || 1, ratioCap)
      element.width = Math.round(width * ratio)
      element.height = Math.round(height * ratio)
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    function draw(time: number) {
      const dt = previous ? Math.min((time - previous) / 1000, 0.05) : 0
      previous = time
      ctx!.clearRect(0, 0, width, height)
      slowFrames = dt > 0.028 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
      if (slowFrames >= 20 && density > 12) {
        density = 12
        ratioCap = 1
        resize()
      }
      for (const p of particles.slice(0, density)) {
        p.y = (p.y + dt * p.speed) % 1
        const x = p.x * width + Math.sin(time / 7000 + p.phase) * 12
        const y = p.y * height
        ctx!.save()
        ctx!.translate(x, y)
        ctx!.globalAlpha = p.leaf ? 0.13 : 0.08 + (1 + Math.sin(time / 2200 + p.phase)) * 0.06
        ctx!.fillStyle = p.leaf ? '#b57a43' : '#d99a3d'
        ctx!.beginPath()
        if (p.leaf) {
          ctx!.rotate(Math.sin(time / 6000 + p.phase))
          ctx!.ellipse(0, 0, 2, 5, 0.4, 0, Math.PI * 2)
        } else ctx!.arc(0, 0, 1.2, 0, Math.PI * 2)
        ctx!.fill()
        ctx!.restore()
      }
      frame = requestAnimationFrame(draw)
    }
    function sync() {
      cancelAnimationFrame(frame)
      frame = 0
      previous = 0
      const paused = document.hidden || media.matches
      document.documentElement.toggleAttribute('data-effects-paused', paused)
      const covered = Boolean(document.querySelector('dialog[open]'))
      document.documentElement.toggleAttribute('data-ambient-paused', covered)
      if (paused || covered) ctx!.clearRect(0, 0, width, height)
      else frame = requestAnimationFrame(draw)
    }
    resize()
    sync()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('totu:modal', sync)
    media.addEventListener('change', sync)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('totu:modal', sync)
      media.removeEventListener('change', sync)
      document.documentElement.removeAttribute('data-effects-paused')
      document.documentElement.removeAttribute('data-ambient-paused')
    }
  }, [])

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const animations = new Set<Animation>()
    const seen = new WeakSet<Element>()
    const completed = new WeakSet<Element>()
    const observed = new Set<Element>()
    function animate(el: Element, frames: Keyframe[], options: KeyframeAnimationOptions) {
      if (media.matches || document.hidden || !el.getClientRects().length) return
      const bounds = el.getBoundingClientRect()
      if (bounds.bottom < 0 || bounds.top > innerHeight) return
      const animation = el.animate(frames, options)
      animations.add(animation)
      const remove = () => animations.delete(animation)
      animation.addEventListener('finish', remove, { once: true })
      animation.addEventListener('cancel', remove, { once: true })
    }
    const visibility = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        entry.target.toggleAttribute('data-fx-offscreen', !entry.isIntersecting)
      }
      if (entries.some((entry) => entry.isIntersecting)) refresh()
    })
    function refresh() {
      for (const el of observed) {
        if (!el.isConnected) {
          visibility.unobserve(el)
          observed.delete(el)
        }
      }
      document
        .querySelectorAll(
          '.daily-stage,.camera-block,.spin,.shuffling,.scanner-confirm,.reading-status:has(.toast)',
        )
        .forEach((el) => {
          if (!observed.has(el)) {
            observed.add(el)
            visibility.observe(el)
          }
        })
      document.querySelectorAll('.spread-grid > .spread-card').forEach((el) => {
        if (seen.has(el)) return
        seen.add(el)
        // El escalonado termina a los 270 ms incluso en Cruz Celta.
        const index = Array.from(el.parentElement!.children).indexOf(el)
        animate(
          el,
          [
            {
              transform:
                'perspective(900px) translate3d(-24px,36px,-80px) rotateY(-18deg) rotateZ(-7deg)',
              opacity: 0.2,
            },
            {
              transform: 'perspective(900px) translate3d(0,0,0) rotateY(0) rotateZ(0)',
              opacity: 1,
            },
          ],
          { duration: 540, delay: Math.min(index * 45, 270), easing: 'cubic-bezier(.16,1,.3,1)' },
        )
      })
      document.querySelectorAll('.reading-status:has(.toast),.scanner-confirm').forEach((el) => {
        if (completed.has(el)) return
        const bounds = el.getBoundingClientRect()
        if (bounds.bottom < 0 || bounds.top > innerHeight) return
        completed.add(el)
        animate(el, [{ transform: 'translateY(2px)' }, { transform: 'translateY(0)' }], {
          duration: 240,
        })
        if (el.matches('.reading-status'))
          el.closest('.reading-view')
            ?.querySelector('.spread-grid')
            ?.setAttribute('data-fx-complete', '')
        for (let i = 0; i < (bounds.bottom >= 0 && bounds.top <= innerHeight ? 10 : 0); i++) {
          const mote = document.createElement('i')
          mote.className = 'forest-mote'
          mote.setAttribute('aria-hidden', 'true')
          // En el diálogo se monta en su propia capa superior.
          const host = el.closest('dialog') || document.body
          host.append(mote)
          mote.style.left = `${Math.min(innerWidth - 12, Math.max(12, bounds.x + bounds.width / 2))}px`
          mote.style.top = `${Math.min(innerHeight - 30, Math.max(30, bounds.y + 30))}px`
          animate(
            mote,
            [
              { transform: 'translate(0,0)', opacity: 0.55 },
              {
                transform: `translate(${Math.cos(i * 2.4) * 65}px,${Math.sin(i * 2.4) * 45 - 20}px)`,
                opacity: 0,
              },
            ],
            { duration: 650, easing: 'ease-out' },
          )
          mote.getAnimations()[0]?.addEventListener('finish', () => mote.remove(), { once: true })
          // Cuando no hay animación (movimiento reducido), no queda decoración montada.
          if (!mote.getAnimations().length) mote.remove()
        }
        const badge = document.querySelector('.bottom-nav a[href="/historial"] svg')
        if (badge && el.matches('.reading-status'))
          animate(
            badge,
            [
              { transform: 'scale(1)' },
              { transform: 'scale(1.18)', offset: 0.4 },
              { transform: 'scale(1)' },
            ],
            { duration: 380 },
          )
      })
    }
    const observer = new MutationObserver(refresh)
    observer.observe(document.getElementById('root')!, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class'],
    })
    refresh()
    let target: HTMLElement | null = null
    let pointerFrame = 0,
      px = 0,
      py = 0
    function reset() {
      cancelAnimationFrame(pointerFrame)
      pointerFrame = 0
      target?.style.removeProperty('transform')
      target = null
    }
    function move(event: PointerEvent) {
      if (media.matches || (event.pointerType === 'touch' && event.buttons === 0)) return
      const surface = (event.target as Element).closest<HTMLElement>(
        '.gallery-image,.history-thumbs',
      )
      if (!surface) {
        reset()
        return
      }
      if (target !== surface) {
        reset()
        target = surface
      }
      const r = surface.getBoundingClientRect()
      px = Math.max(-1, Math.min(1, ((event.clientX - r.x) / r.width) * 2 - 1))
      py = Math.max(-1, Math.min(1, ((event.clientY - r.y) / r.height) * 2 - 1))
      if (!pointerFrame)
        pointerFrame = requestAnimationFrame(() => {
          pointerFrame = 0
          if (target)
            target.style.transform = `perspective(700px) rotateX(${-py * 4}deg) rotateY(${px * 4}deg)`
        })
    }
    function stop() {
      reset()
      animations.forEach((a) => a.cancel())
      animations.clear()
      document.querySelectorAll('.forest-mote').forEach((el) => el.remove())
    }
    function preference() {
      if (media.matches || document.hidden) stop()
    }
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerup', reset)
    document.addEventListener('pointercancel', reset)
    document.addEventListener('pointerout', reset)
    window.addEventListener('blur', reset)
    document.addEventListener('visibilitychange', preference)
    media.addEventListener('change', preference)
    return () => {
      observer.disconnect()
      visibility.disconnect()
      stop()
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerup', reset)
      document.removeEventListener('pointercancel', reset)
      document.removeEventListener('pointerout', reset)
      window.removeEventListener('blur', reset)
      document.removeEventListener('visibilitychange', preference)
      media.removeEventListener('change', preference)
    }
  }, [])
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const animation =
      !media.matches && !document.hidden
        ? document
            .querySelector('main')
            ?.animate([{ opacity: 0.96 }, { opacity: 1 }], { duration: 160 })
        : undefined
    const stop = () => {
      if (media.matches || document.hidden) animation?.cancel()
    }
    media.addEventListener('change', stop)
    document.addEventListener('visibilitychange', stop)
    return () => {
      animation?.cancel()
      media.removeEventListener('change', stop)
      document.removeEventListener('visibilitychange', stop)
    }
  }, [path])
  return (
    <div className="forest-atmosphere" aria-hidden="true">
      <canvas ref={canvas} />
      <div className="forest-mist" />
    </div>
  )
}
