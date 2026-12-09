import { useEffect, useRef } from 'react'
import './efectos.css'
import BosqueSiluetas from './BosqueSiluetas'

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
    let density = 96,
      slowFrames = 0,
      lastScroll = -1
    const particles = Array.from({ length: 96 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      phase: Math.random() * Math.PI * 2,
      leaf: i % 4 === 0,
      radius: 2 + Math.random() * 2,
      speed: i % 4 === 0 ? 0.018 + Math.random() * 0.018 : 0.005 + Math.random() * 0.011,
    }))
    const glow = document.createElement('canvas')
    glow.width = glow.height = 32
    let firefly = '',
      leaf = ''
    function palette() {
      const style = getComputedStyle(element)
      firefly = style.getPropertyValue('--forest-firefly').trim()
      leaf = style.getPropertyValue('--forest-leaf').trim()
      const g = glow.getContext('2d')!
      g.clearRect(0, 0, 32, 32)
      const gradient = g.createRadialGradient(16, 16, 1, 16, 16, 16)
      gradient.addColorStop(0, firefly)
      gradient.addColorStop(1, 'transparent')
      g.fillStyle = gradient
      g.fillRect(0, 0, 32, 32)
    }
    function resize() {
      width = innerWidth
      height = innerHeight
      // Un píxel de canvas por CSS px: el brillo no necesita cuadruplicar el trabajo.
      element.width = width
      element.height = height
      element.dataset.density = String(density)
    }
    function draw(time: number) {
      const dt = previous ? Math.min((time - previous) / 1000, 0.05) : 0
      previous = time
      ctx!.clearRect(0, 0, width, height)
      slowFrames = dt > 0.028 ? slowFrames + 1 : Math.max(0, slowFrames - 1)
      if (slowFrames >= 20 && density > 60) {
        density = 60
        element.dataset.density = '60'
      }
      if (scrollY !== lastScroll) {
        lastScroll = scrollY
        element.parentElement!.style.setProperty(
          '--forest-scroll',
          `${Math.sin(scrollY / 1200) * 24}px`,
        )
      }
      for (let i = 0; i < density; i++) {
        const p = particles[i]
        p.y = (p.y + dt * p.speed) % 1
        const sway = Math.sin(time / (p.leaf ? 850 : 2400) + p.phase)
        const x = p.x * width + sway * (p.leaf ? 32 : 16),
          y = p.y * height
        ctx!.globalAlpha = 0.35 + (1 + Math.sin(time / 1100 + p.phase)) * 0.175
        if (p.leaf) {
          ctx!.save()
          ctx!.translate(x, y)
          ctx!.rotate(sway * 0.8 + p.phase)
          ctx!.fillStyle = leaf
          ctx!.beginPath()
          ctx!.ellipse(0, 0, p.radius, p.radius * 2.1, 0.4, 0, Math.PI * 2)
          ctx!.fill()
          ctx!.restore()
        } else {
          if (i % 3 === 0) ctx!.drawImage(glow, x - 14, y - 14, 28, 28)
          ctx!.fillStyle = firefly
          ctx!.beginPath()
          ctx!.arc(x, y, p.radius, 0, Math.PI * 2)
          ctx!.fill()
        }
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
    palette()
    const theme = new MutationObserver(palette)
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    resize()
    sync()
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('totu:modal', sync)
    media.addEventListener('change', sync)
    return () => {
      cancelAnimationFrame(frame)
      theme.disconnect()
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
      return animation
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
          '.daily-stage,.camera-block,.spin,.shuffling,.scanner-confirm,.reading-status:has(.toast),.gallery-image,.history-thumbs,.spread-grid > .spread-card',
        )
        .forEach((el) => {
          if (!observed.has(el)) {
            observed.add(el)
            el.setAttribute('data-fx-offscreen', '')
            visibility.observe(el)
          }
        })
      document.querySelectorAll('.spread-grid > .spread-card').forEach((el) => {
        if (seen.has(el)) return
        if (media.matches) {
          seen.add(el)
          return
        }
        // La cascada completa ocupa hasta 600 ms, sin retrasar el estado de la lectura.
        const siblings = Array.from(el.parentElement!.children)
        const index = siblings.indexOf(el)
        const flight = animate(
          el,
          [
            {
              transform:
                'perspective(900px) translate3d(-60px,90px,-120px) rotateY(-30deg) rotateZ(-10deg)',
              opacity: 0,
            },
            {
              transform: 'perspective(900px) translate3d(0,0,0) rotateY(0) rotateZ(0)',
              opacity: 1,
            },
          ],
          {
            duration: 850,
            delay: index * Math.min(180, 600 / Math.max(1, siblings.length - 1)),
            easing: 'cubic-bezier(.16,1,.3,1)',
            fill: 'backwards',
          },
        )
        if (flight) seen.add(el)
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
        for (let i = 0; i < (bounds.bottom >= 0 && bounds.top <= innerHeight ? 28 : 0); i++) {
          const mote = document.createElement('i')
          mote.className = 'forest-mote'
          mote.setAttribute('aria-hidden', 'true')
          mote.style.setProperty('--mote-size', `${4 + (i % 3)}px`)
          // En el diálogo se monta en su propia capa superior.
          const host = el.closest('dialog') || document.body
          host.append(mote)
          mote.style.left = `${Math.min(innerWidth - 12, Math.max(12, bounds.x + bounds.width / 2))}px`
          mote.style.top = `${Math.min(innerHeight - 30, Math.max(30, bounds.y + 30))}px`
          animate(
            mote,
            [
              { transform: 'translate(0,0) scale(.6)', opacity: 0.9 },
              {
                transform: `translate(${Math.cos(i * 2.4) * (120 + (i % 5) * 10)}px,${Math.sin(i * 2.4) * (120 + (i % 5) * 10) - 20}px)`,
                opacity: 0,
              },
            ],
            { duration: 900, easing: 'ease-out' },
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
    let touchId: number | null = null
    let target: HTMLElement | null = null
    let pointerFrame = 0,
      px = 0,
      py = 0
    function reset() {
      cancelAnimationFrame(pointerFrame)
      pointerFrame = 0
      target?.style.removeProperty('transform')
      target?.removeAttribute('data-fx-active')
      touchId = null
      target = null
    }
    function move(event: PointerEvent) {
      if (
        media.matches ||
        document.hidden ||
        (touchId !== null ? event.pointerId !== touchId : event.pointerType === 'touch')
      )
        return
      const surface = (event.target as Element).closest<HTMLElement>(
        '.gallery-image,.history-thumbs',
      )
      if (!surface) {
        reset()
        return
      }
      if (target !== surface) {
        const finger = touchId
        reset()
        touchId = finger
        target = surface
        surface.setAttribute('data-fx-active', '')
      }
      const r = surface.getBoundingClientRect()
      px = Math.max(-1, Math.min(1, ((event.clientX - r.x) / r.width) * 2 - 1))
      py = Math.max(-1, Math.min(1, ((event.clientY - r.y) / r.height) * 2 - 1))
      if (!pointerFrame)
        pointerFrame = requestAnimationFrame(() => {
          pointerFrame = 0
          if (target)
            target.style.transform = `perspective(700px) rotateX(${-py * 9}deg) rotateY(${px * 9}deg)`
        })
    }
    function down(event: PointerEvent) {
      if (event.pointerType !== 'touch' || media.matches || touchId !== null) return
      touchId = event.pointerId
      move(event)
    }
    function release(event: PointerEvent) {
      if (touchId === null || event.pointerId === touchId) reset()
    }
    function leave(event: PointerEvent) {
      if (target?.contains(event.relatedTarget as Node | null)) return
      release(event)
    }
    function stop() {
      reset()
      animations.forEach((a) => a.cancel())
      animations.clear()
      document.querySelectorAll('.forest-mote').forEach((el) => el.remove())
    }
    function preference() {
      if (media.matches || document.hidden) stop()
      else refresh()
    }
    document.addEventListener('pointerdown', down, { passive: true })
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerup', release)
    document.addEventListener('pointercancel', release)
    document.addEventListener('pointerout', leave)
    document.addEventListener('lostpointercapture', release)
    window.addEventListener('blur', reset)
    document.addEventListener('visibilitychange', preference)
    media.addEventListener('change', preference)
    return () => {
      observer.disconnect()
      visibility.disconnect()
      stop()
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerup', release)
      document.removeEventListener('pointercancel', release)
      document.removeEventListener('pointerout', leave)
      document.removeEventListener('lostpointercapture', release)
      window.removeEventListener('blur', reset)
      document.removeEventListener('visibilitychange', preference)
      media.removeEventListener('change', preference)
    }
  }, [])
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const animation =
      !media.matches && !document.hidden
        ? document.querySelector('main')?.animate(
            [
              { opacity: 0, transform: 'translateY(8px)' },
              { opacity: 1, transform: 'translateY(0)' },
            ],
            { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' },
          )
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
      <BosqueSiluetas />
      <canvas ref={canvas} />
      <div className="forest-mist forest-mist--back" />
      <div className="forest-mist forest-mist--front" />
    </div>
  )
}
