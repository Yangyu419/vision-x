// Bake faint clouds once. Sampling a static texture keeps noise out of the frame loop.
export function nebula() {
  const canvas = document.createElement('canvas')
  const w = (canvas.width = 640),
    h = (canvas.height = 384)
  const c = canvas.getContext('2d'),
    image = c.createImageData(w, h)
  const grid = Float32Array.from(
    { length: 256 * 256 },
    () => Math.random() - 0.5,
  )
  const mix = (a, b, f) => a + (b - a) * f
  function noise(x, y) {
    const i = Math.floor(x),
      j = Math.floor(y)
    let a = x - i,
      b = y - j
    a *= a * (3 - 2 * a)
    b *= b * (3 - 2 * b)
    const k = (i & 255) + ((j & 255) << 8)
    return mix(
      mix(grid[k], grid[(k + 1) & 65535], a),
      mix(grid[(k + 256) & 65535], grid[(k + 257) & 65535], a),
      b,
    )
  }
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = i / w,
        y = j / h
      let f = 0
      for (let l = 1; l <= 128; l *= 2)
        f += noise(x * 6 * l, y * 4 * l) / Math.pow(l, 0.65)
      const band = y - 0.94 + 0.87 * x + 0.35 * f + 0.08 * Math.sin(7 * x)
      const glow =
        Math.exp(-9 * band * band) *
        (0.12 + Math.pow(Math.max(0, 0.52 + f), 2)) *
        (0.15 + 0.85 * x)
      const cool = 0.5 + 0.5 * Math.sin(9 * x + 2 * f)
      const p = (j * w + i) * 4
      image.data[p] = 4 + glow * (27 - 15 * cool)
      image.data[p + 1] = 5 + glow * (13 + 10 * cool)
      image.data[p + 2] = 16 + glow * 61
      image.data[p + 3] = 255
    }
  c.putImageData(image, 0, 0)
  return canvas
}
