// ============================================================
// Visual FX — confetti bursts & background sprinkles
// ============================================================

const COLORS = ['#ffe27a', '#ff7eb6', '#9b6bff', '#5ad1ff', '#6be58a', '#ffaa5a', '#ffffff']

/** Fire a confetti shower from the top of the screen. */
export function confetti(amount = 80) {
  const frag = document.createDocumentFragment()
  const pieces: { el: HTMLElement; x: number; y: number; vx: number; vy: number; rot: number; vr: number }[] = []
  for (let i = 0; i < amount; i++) {
    const el = document.createElement('div')
    el.className = 'confetti-piece'
    const color = COLORS[(Math.random() * COLORS.length) | 0]
    el.style.background = color
    el.style.borderRadius = Math.random() > 0.5 ? '50%' : '3px'
    const size = 8 + Math.random() * 12
    el.style.width = size + 'px'
    el.style.height = size * (0.5 + Math.random()) + 'px'
    const x = Math.random() * window.innerWidth
    el.style.left = x + 'px'
    el.style.top = '-20px'
    frag.appendChild(el)
    pieces.push({
      el,
      x,
      y: -20,
      vx: (Math.random() - 0.5) * 6,
      vy: 2 + Math.random() * 4,
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 20,
    })
  }
  document.body.appendChild(frag)

  const gravity = 0.18
  let frames = 0
  function tick() {
    frames++
    for (const p of pieces) {
      p.vy += gravity
      p.x += p.vx
      p.y += p.vy
      p.rot += p.vr
      p.el.style.transform = `translate(${p.x - parseFloat(p.el.style.left)}px, ${p.y}px) rotate(${p.rot}deg)`
    }
    if (frames < 220) {
      requestAnimationFrame(tick)
    } else {
      pieces.forEach(p => p.el.remove())
    }
  }
  requestAnimationFrame(tick)
}

/** Build the static twinkling-star + bubble layers for the sky. */
export function makeSkyDecor(): { stars: { left: string; top: string; delay: string; size: string }[]; bubbles: { left: string; size: string; dur: string; delay: string }[] } {
  const stars = Array.from({ length: 38 }, () => ({
    left: Math.random() * 100 + '%',
    top: Math.random() * 70 + '%',
    delay: (Math.random() * 3).toFixed(2) + 's',
    size: (4 + Math.random() * 5).toFixed(0) + 'px',
  }))
  const bubbles = Array.from({ length: 14 }, () => {
    const s = 20 + Math.random() * 60
    return {
      left: Math.random() * 100 + '%',
      size: s + 'px',
      dur: (10 + Math.random() * 12).toFixed(1) + 's',
      delay: (-Math.random() * 12).toFixed(1) + 's',
    }
  })
  return { stars, bubbles }
}
