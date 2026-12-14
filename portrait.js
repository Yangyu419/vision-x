import { drawAR } from './ar.js'

// A synthetic rig in screen coordinates. Only the anchors used by drawAR are needed.
export function portrait(ctx, effects, filter, demo, ms) {
  const w = ctx.canvas.width,
    h = ctx.canvas.height,
    t = ms / 1000
  const stacked = w <= h
  const size = demo
    ? Math.min(
        w * 0.36,
        h * 0.31,
        Math.max(65, (h - (stacked ? 300 : 250)) * 0.48),
      )
    : stacked
      ? Math.min(w * 0.46, h * 0.245)
      : Math.min(w * 0.29, h * 0.397)
  const x = demo || stacked ? w * 0.5 : w * 0.694
  const y = demo
    ? stacked
      ? h * 0.41
      : h * 0.425
    : stacked
      ? h * 0.388
      : h * 0.5
  const tone = ['#81eaff', '#ec91ff', '#ffe1bc'][filter]
  const accent = ['#9782fa', '#985aff', '#ff948a'][filter]
  const face = [],
    hands = []
  const turn = 0.087 * Math.sin(t * 0.82),
    blink = Math.min(1, Math.abs(Math.sin(t * 0.84 + 1)) * 12)
  const jaw = effects.has('fire')
    ? 0.075 + (0.065 * (1 + Math.sin(t * 2.65))) / 2
    : 0.008
  const point = (u, v) => [x + u * size, y + v * size]
  const set = (index, u, v) => (face[index] = point(u, v))
  ctx.clearRect(0, 0, w, h)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size, size)
  function curve(pts, color, thickness = 0.003) {
    ctx.beginPath()
    for (const [a, b] of pts) ctx.lineTo(a, b)
    ctx.strokeStyle = color
    ctx.lineWidth = thickness
    ctx.stroke()
  }
  function ellipse(rx, ry, angle, color, thickness = 0.002) {
    ctx.beginPath()
    ctx.ellipse(0, 0, rx, ry, angle, 0, Math.PI * 2)
    ctx.lineWidth = thickness
    ctx.strokeStyle = color
    ctx.stroke()
  }
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1.18)
  glow.addColorStop(0, tone + '27')
  glow.addColorStop(0.65, accent + '16')
  glow.addColorStop(1, accent + '00')
  ctx.fillStyle = glow
  ctx.fillRect(-1.2, -1.2, 2.4, 2.4)
  ellipse(0.845, 0.845, 0, accent + '4a')
  ellipse(0.87, 0.87, 0, accent + '25')
  if (!demo) {
    for (let i = 0; i < 4; i++) {
      const phi = 0.42 * Math.sin(0.35 * t) + i * 0.061 - 0.5
      ellipse(1.12, 0.26 + i * 0.038, phi, tone + '33')
      const a = t * 0.44 + i * 2
      ctx.save()
      ctx.rotate(phi)
      ctx.fillStyle = tone
      ctx.shadowColor = tone
      ctx.shadowBlur = 10
      ctx.beginPath()
      ctx.arc(
        1.12 * Math.cos(a),
        (0.26 + i * 0.038) * Math.sin(a),
        0.009,
        0,
        Math.PI * 2,
      )
      ctx.fill()
      ctx.restore()
    }
  }
  set(10, turn * 0.5, -0.56)
  set(234, -0.47, 0)
  set(454, 0.47, 0)
  set(1, turn * 1.35, 0.103)
  set(13, turn, 0.24 - jaw * 0.5)
  set(14, turn, 0.24 + jaw * 0.5)
  // Cross-sections of an ellipsoid, tapered at the jaw and raised along the nose.
  const columns = []
  for (let row = 0; row <= 62; row++) {
    const v = (row / 62) * 2 - 1,
      lat = v * 0.606
    const radius = Math.sqrt(1 - v * v) * (0.47 - 0.16 * Math.max(v, 0) ** 1.5)
    const strip = []
    for (let col = 0; col <= 54; col++) {
      const a = (col / 54 - 0.5) * Math.PI,
        u = radius * Math.sin(a)
      const nose = Math.exp(-((u / 0.065) ** 2) - ((lat - 0.07) / 0.16) ** 2)
      const px = u + turn * Math.cos(a) * radius * 2 * (1 + 0.46 * nose)
      const py = lat + 0.045 * nose - 0.02 * Math.cos(a) * v
      strip.push([px, py])
      ;(columns[col] ??= []).push([px, py])
      ctx.fillStyle = (row + col) % 3 ? tone + '9c' : '#fff'
      const r = 0.0035 + 0.0025 * Math.cos(row + col * 14 + t)
      ctx.fillRect(px - r / 2, py - r / 2, r, r)
    }
    curve(strip, tone + '4f', 0.0017)
  }
  for (const path of columns) curve(path, accent + '67', 0.0016)
  for (const side of [-1, 1]) {
    const center = turn + side * 0.187
    set(side < 0 ? 33 : 263, center + side * 0.092, -0.077)
    set(side < 0 ? 133 : 362, center - side * 0.092, -0.077)
    curve(
      [
        [center - 0.119, -0.165],
        [center - 0.035, -0.202],
        [center + 0.115, -0.18],
      ],
      tone,
      0.006,
    )
    ctx.beginPath()
    ctx.ellipse(center, -0.077, 0.083, 0.06 * blink, 0, 0, Math.PI * 2)
    ctx.fillStyle = '#090b2e'
    ctx.fill()
    ctx.strokeStyle = tone
    ctx.lineWidth = 0.005
    ctx.stroke()
    ctx.save()
    ctx.shadowBlur = 18
    ctx.shadowColor = tone
    ctx.fillStyle = '#e7ffff'
    ctx.beginPath()
    ctx.ellipse(center, -0.077, 0.036, 0.046 * blink, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  curve(
    [
      [turn - 0.075, 0.094],
      [turn * 1.32, 0.122],
      [turn + 0.075, 0.094],
    ],
    tone,
    0.004,
  )
  ctx.beginPath()
  ctx.moveTo(turn - 0.133, 0.205)
  ctx.quadraticCurveTo(turn, 0.27 - jaw, turn + 0.133, 0.205)
  ctx.quadraticCurveTo(turn, 0.27 + jaw, turn - 0.133, 0.205)
  ctx.lineWidth = 0.008
  ctx.strokeStyle = tone
  ctx.fillStyle = '#080d2f'
  ctx.fill()
  ctx.stroke()
  if (demo) {
    for (const side of [-1, 1]) {
      const hand = [],
        a = 0.965 * side,
        b = 0.46 + 0.06 * Math.sin(t * 1.7 + side)
      const base = [a, b + 0.29]
      hand[0] = point(...base)
      for (let i = 0; i < 5; i++) {
        const spread = (i - 2) * 0.077 * side
        const start = [a + spread * 0.68, b + 0.075 * (i === 0)]
        const tip = [a + spread, b - [0.1, 0.33, 0.36, 0.315, 0.22][i]]
        curve([base, start, tip], tone + 'aa', 0.006)
        hand[1 + i * 4] = point(...start)
        hand[4 + i * 4] = point(...tip)
        for (const p of [base, start, tip]) {
          ctx.beginPath()
          ctx.arc(...p, 0.016, 0, Math.PI * 2)
          ctx.fillStyle = tone
          ctx.fill()
        }
      }
      hands.push(hand)
    }
  }
  ctx.restore()
  drawAR(ctx, effects, face, hands, (p) => p, ms)
}
