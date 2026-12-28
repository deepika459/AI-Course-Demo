import { useEffect, useRef } from 'react'
import './Celebration.css'

const COLORS = ['#ffd166', '#ff5d73', '#5eead4', '#7dd3fc', '#f9fafb', '#34d399']
const LIGHTS = Array.from({ length: 18 }, (_, i) => i)

// In the second half of the year, greet the year ahead.
function getNewYear(date = new Date()) {
  return date.getMonth() >= 6 ? date.getFullYear() + 1 : date.getFullYear()
}

const random = (min, max) => min + Math.random() * (max - min)
const pickColor = () => COLORS[Math.floor(Math.random() * COLORS.length)]

// Draws confetti, fireworks and snow. Returns a function that stops it.
// The gentle version has softly falling confetti and snow, with no bursts.
function startParticles(canvas, gentle) {
  const ctx = canvas.getContext('2d')
  let width, height, frame
  let confetti = []
  let sparks = []

  function resize() {
    const ratio = window.devicePixelRatio || 1
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = width * ratio
    canvas.height = height * ratio
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
  }
  resize()
  window.addEventListener('resize', resize)

  const snow = Array.from({ length: 90 }, () => ({
    x: random(0, width),
    y: random(0, height),
    r: random(1, 3.2),
    speed: random(25, 70),
    phase: random(0, Math.PI * 2),
  }))

  // Confetti cannons fire from both bottom corners.
  function fireCannons() {
    for (const side of [0, 1]) {
      for (let i = 0; i < 80; i++) {
        const angle = random(0.9, 1.45)
        const speed = random(0.7, 1.5) * height
        confetti.push({
          x: side * width,
          y: height,
          vx: Math.cos(angle) * speed * (side ? -1 : 1),
          vy: -Math.sin(angle) * speed,
          w: random(6, 11),
          h: random(8, 16),
          angle: random(0, Math.PI * 2),
          spin: random(-7, 7),
          color: pickColor(),
        })
      }
    }
  }

  function launchFirework() {
    const x = random(0.12, 0.88) * width
    const y = random(0.12, 0.45) * height
    const color = pickColor()
    for (let i = 0; i < 55; i++) {
      const angle = random(0, Math.PI * 2)
      const speed = random(50, 260)
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: random(0.8, 1.6),
        age: 0,
        color,
      })
    }
  }

  function dropConfetti() {
    for (let i = 0; i < 260; i++) {
      confetti.push({
        x: random(0, width),
        y: random(-height, height * 0.6),
        vx: 0,
        vy: random(50, 90),
        w: random(6, 11),
        h: random(8, 16),
        angle: random(0, Math.PI * 2),
        spin: random(-1, 1),
        color: pickColor(),
      })
    }
  }

  if (gentle) {
    dropConfetti()
  } else {
    fireCannons()
    launchFirework()
  }
  let last = performance.now()
  let elapsed = 0
  let nextCannon = 1.6
  let cannonsLeft = 3
  let nextFirework = 0.6

  function draw(now) {
    // Cap the step so particles do not jump after a hidden tab.
    const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05)
    last = now
    elapsed += dt
    ctx.clearRect(0, 0, width, height)

    if (!gentle && cannonsLeft > 0 && elapsed > nextCannon) {
      fireCannons()
      cannonsLeft -= 1
      nextCannon = elapsed + 1.8
    }
    if (!gentle && elapsed > nextFirework) {
      launchFirework()
      nextFirework = elapsed + random(0.7, 1.5)
    }

    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)'
    for (const flake of snow) {
      flake.y += flake.speed * dt
      if (flake.y > height + 5) {
        flake.y = -5
        flake.x = random(0, width)
      }
      ctx.beginPath()
      ctx.arc(flake.x + Math.sin(elapsed + flake.phase) * 14, flake.y, flake.r, 0, Math.PI * 2)
      ctx.fill()
    }

    sparks = sparks.filter((s) => (s.age += dt) < s.life)
    for (const s of sparks) {
      s.vx *= 1 - 1.4 * dt
      s.vy = s.vy * (1 - 1.4 * dt) + 70 * dt
      s.x += s.vx * dt
      s.y += s.vy * dt
      ctx.globalAlpha = 1 - s.age / s.life
      ctx.fillStyle = s.color
      ctx.beginPath()
      ctx.arc(s.x, s.y, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1

    confetti = confetti.filter((c) => c.y < height + 30)
    for (const c of confetti) {
      c.vx *= 1 - 0.9 * dt
      if (!gentle) c.vy = Math.min(c.vy + height * 0.9 * dt, 210)
      c.x += c.vx * dt
      c.y += c.vy * dt
      c.angle += c.spin * dt
      ctx.save()
      ctx.translate(c.x, c.y)
      ctx.rotate(c.angle)
      ctx.scale(1, Math.cos(c.angle * 1.7))
      ctx.fillStyle = c.color
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h)
      ctx.restore()
    }

    frame = requestAnimationFrame(draw)
  }
  frame = requestAnimationFrame(draw)

  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', resize)
  }
}

// eslint-disable-next-line react/prop-types -- this project does not use prop-types
function Celebration({ name, onClose }) {
  const dialogRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    // A modal dialog handles Escape, focus and blocking the page behind it.
    if (!dialogRef.current.open) dialogRef.current.showModal()

    // People who ask for less motion get the gentle version.
    const gentle = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return startParticles(canvasRef.current, gentle)
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="celebration"
      aria-labelledby="celebration-title"
      onClose={onClose}
      onClick={() => dialogRef.current.close()}
    >
      <canvas ref={canvasRef} className="celebration-canvas" aria-hidden="true" />

      <div className="lights" aria-hidden="true">
        {LIGHTS.map((i) => (
          <span key={i} style={{ '--i': i, '--color': COLORS[i % 4] }} />
        ))}
      </div>

      <div className="celebration-content">
        <p className="celebration-kicker">
          <span aria-hidden="true">🎄</span> Happy holidays, {name}{' '}
          <span aria-hidden="true">🎁</span>
        </p>
        <h2 id="celebration-title">
          Happy New Year <span className="celebration-year">{getNewYear()}</span>
        </h2>
        <p className="celebration-wish">
          Wishing you a bright, joyful year ahead.
        </p>
        <button type="button" className="celebration-close">
          Back to Sahaay
        </button>
      </div>
    </dialog>
  )
}

export default Celebration
