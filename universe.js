import * as T from './vendor/three/build/three.module.js'
export const themes = [
  ['银河星系', 'GALAXY', '穿越亿万星辰交织的旋臂'],
  ['土星', 'SATURN', '环绕金色星环的冰晶与尘埃'],
  ['花海', 'BLOOM', '在星光中绽放的层叠花瓣'],
  ['黑洞', 'BLACK HOLE', '光与尘埃在引力中回旋'],
  ['双螺旋', 'DNA', '沿着生命的轨迹旋转'],
  ['能量场', 'ENERGY', '追随跃动的等离子光弧'],
]
const R = Math.random,
  pi = Math.PI,
  tau = 2 * pi,
  S = Math.sin,
  C = Math.cos,
  G = () => R() + R() + R() - 1.5
const palettes = [
  [0xffecc4, 0xffad80, 0xe798ff, 0x957aff, 0x597dff, 0x61caff],
  [0xfffad8, 0xfdbb72, 0xe49a60, 0xffffdf],
  [0xff5181, 0xff86cc, 0xc373ff, 0xffdcab],
  [0xfff2b9, 0xffa243, 0xff5729, 0xd52a20],
  [0x38e1ff, 0x568aff, 0xc2fcff, 0xb088ff],
  [0x31fcca, 0x27cffa, 0x3475ff, 0xbdfffa],
  [0xff4d84, 0xff80ba, 0xff354c],
]
function shape(k, n) {
  const pos = [],
    rgb = [],
    sizes = [],
    palette = palettes[k].map((v) => new T.Color(v))
  for (let i = 0; i < n; i++) {
    let u = R(),
      a = R() * tau,
      r = u,
      x,
      y,
      z,
      h = R(),
      power = 0.74
    if (k === 0) {
      r = 1.2 * Math.pow(u, 1.24)
      const haze = R() < 0.24
      a =
        ((i % 4) * pi) / 2 + 5.6 * Math.pow(r, 0.78) + G() * (haze ? 2.7 : 0.46)
      x = r * C(a)
      z = r * S(a)
      y = G() * (0.032 + 0.13 * Math.exp(-r * 6) + (haze ? 0.13 : 0))
      h = r * 0.84 + G() * 0.32
      power = haze ? 0.33 : 0.85
    } else if (k === 1) {
      if (i % 2) {
        y = (2 * u - 1) * 0.48
        r = Math.sqrt(0.48 ** 2 - y * y)
        h = 0.32 + 0.2 * S(y * 78) + 0.1 * S(y * 200)
        power = 0.5 + 0.4 * C(a + 1)
      } else {
        r = 0.61 + u * 0.56
        if (r > 0.85 && r < 0.9) r += 0.05
        y = G() * 0.012
        h = 0.45 + 0.38 * S(r * 65)
        power = 0.42
      }
      x = r * C(a)
      z = r * S(a)
    } else if (k === 2) {
      let layer = i % 3,
        b = (((i % 7) + layer * 0.45) * tau) / 7,
        w = (R() - 0.5) * Math.pow(S(u * pi), 0.55) * 0.88
      r = (0.99 - layer * 0.21) * u
      x = r * C(b + w)
      y = r * S(b + w)
      z = 0.22 * S(pi * u) + layer * 0.14 + w * w + G() * 0.025
      h = 0.15 + u * 0.59 + G() * 0.16
      if (u < 0.15) h = 0.92
    } else if (k === 3) {
      r = 0.36 + 0.85 * u ** 2
      x = r * C(a)
      y = r * S(a) * 0.26
      z = r * S(a)
      if (i % 3 === 0) {
        r = 0.35 + 0.22 * u ** 3
        x = r * C(a)
        y = r * S(a)
        z = 0
      }
      if (Math.hypot(x, y) < 0.345) {
        y = 0.345 * S(a)
        x = 0.345 * C(a)
      }
      y += G() * 0.018
      h = 0.1 + u * 0.8
      power = 0.54
    } else if (k === 4) {
      a = u * 4.6 * pi + (i % 2) * pi
      r = 0.34
      if (i % 5 === 0) r *= R()
      x = (u - 0.5) * 2.2
      y = r * S(a) + G() * 0.04
      z = r * C(a) + G() * 0.04
      x += G() * 0.04
      h = i % 5 === 0 ? 0.66 : i % 2 ? 0.05 : 0.94
    } else if (k === 5) {
      let b = ((i % 32) * tau) / 32
      r = 0.72 + 0.13 * S(a * 4 + b * 3) + G() * 0.025
      x = r * C(a)
      y = r * S(a) * C(b)
      z = r * S(a) * S(b)
      h = R() * 0.7
      power = 0.49
    } else {
      r = Math.sqrt(1 - R() ** 3)
      x = 0.052 * 16 * S(a) ** 3 * r
      y = 0.052 * (13 * C(a) - 5 * C(2 * a) - 2 * C(3 * a) - C(4 * a) + 2) * r
      z = G() * 0.45 * (1 - r * r)
    }
    const t = Math.max(0, Math.min(0.999, h)) * (palette.length - 1),
      j = Math.floor(t)
    const color = palette[j]
      .clone()
      .lerp(palette[j + 1], t - j)
      .multiplyScalar(power * (0.35 + R()))
    pos.push(x, y, z)
    rgb.push(...color.toArray())
    sizes.push(1 + R() ** 5 * 3 + (R() < 0.009 ? 6 : 0))
  }
  return { pos, rgb, sizes }
}
export function universe(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: false,
  })
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(42, 1, 0.1, 100)
  cam.position.z = 4
  scene.background = new T.Color(0x040513)
  const group = new T.Group()
  scene.add(group)
  const count = matchMedia('(max-width: 760px)').matches ? 30000 : 56000
  function cloud(data, parent) {
    const geo = new T.BufferGeometry()
    for (const [id, key] of [
      ['position', 'pos'],
      ['tint', 'rgb'],
      ['size', 'sizes'],
    ])
      geo.setAttribute(
        id,
        new T.Float32BufferAttribute(data[key], key === 'sizes' ? 1 : 3),
      )
    const uniforms = {
      px: { value: 1 },
      burst: { value: 0 },
      time: { value: 0 },
    }
    const material = new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `attribute vec3 tint;attribute float size;uniform float px,burst,time;varying vec3 col;
 void main(){float f=fract(sin(float(gl_VertexID)*13.17)*43758.54);
 vec3 p=position*(1.+burst*(.2+f*3.))+burst*vec3(sin(f*345.),cos(f*543.),sin(f*24.))*.33;
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
 gl_PointSize=max(1.1,size*px*4./max(.5,-mv.z));col=tint*(.88+.12*sin(time*2.+f*90.));}`,
      fragmentShader: `varying vec3 col;void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.;if(r>1.)discard;
 gl_FragColor=vec4(col,exp(-5.*r*r)+.08*(1.-r));}`,
    })
    const points = new T.Points(geo, material)
    parent.add(points)
    points.frustumCulled = false
    return points
  }
  const stars = { pos: [], rgb: [], sizes: [] }
  for (let i = 0; i < 5800; i++) {
    stars.pos.push(G() * 10, G() * 6, -1 - R() * 4)
    let l = 0.18 + R() ** 4 * 0.8
    stars.rgb.push(0.77 * l, 0.8 * l, l)
    stars.sizes.push(1 + R() ** 6 * 4 + (i % 120 ? 0 : 7))
  }
  const bg = cloud(stars, scene)
  const cache = new Map()
  function getShape(i) {
    if (!cache.has(i)) {
      const data = shape(i, count)
      for (const key in data) data[key] = new Float32Array(data[key])
      cache.set(i, data)
    }
    return cache.get(i)
  }
  const particles = cloud(getShape(0), group)
  const glowCanvas = document.createElement('canvas')
  glowCanvas.width = glowCanvas.height = 256
  const ctx = glowCanvas.getContext('2d'),
    g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  for (const [v, o] of [
    [0, 1],
    [0.06, 0.8],
    [0.24, 0.3],
    [0.55, 0.1],
    [1, 0],
  ])
    g.addColorStop(v, 'rgba(255,255,255,' + o + ')')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  const tex = new T.CanvasTexture(glowCanvas)
  function glow(color, size, x = 0, y = 0) {
    let s = new T.Sprite(
      new T.SpriteMaterial({
        map: tex,
        color,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
    s.scale.setScalar(size)
    s.position.set(x, y, 0)
    scene.add(s)
    return s
  }
  glow(0x22103a, 5, -1.4, 1.4)
  glow(0x0b214d, 5, 2, -1)
  const halo = glow(0x5321ab, 3),
    core = glow(0xff9866, 1)
  let w,
    h,
    k = 0,
    spin = 0,
    zoom = 1,
    rx = 0,
    ry = 0,
    boom = 10,
    clock = 0
  function resize(width, height, dpr) {
    w = width
    h = height
    cam.aspect = w / h
    cam.updateProjectionMatrix()
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    bg.material.uniforms.px.value = dpr
    particles.material.uniforms.px.value =
      dpr * Math.max(0.45, Math.min(1.6, h / 630))
  }
  function reset() {
    spin = rx = ry = 0
    zoom = 1
    boom = 10
  }
  function change(i) {
    reset()
    if (k === i) return
    k = i
    const data = getShape(i)
    for (const [id, key] of [
      ['position', 'pos'],
      ['tint', 'rgb'],
      ['size', 'sizes'],
    ]) {
      let attr = particles.geometry.attributes[id]
      attr.array.set(data[key])
      attr.needsUpdate = true
    }
  }
  function draw(dt, thumb = false) {
    spin += dt * 0.108
    clock += dt
    boom += dt
    const mobile = w <= 760 && h > w && !thumb
    const unit = thumb ? 0.99 : Math.min(1.09, (w / h) * (mobile ? 1.18 : 0.81))
    group.position.set(
      thumb || mobile ? 0 : ((0.18 * w) / h) * 1.53,
      thumb ? 0.12 : mobile ? -0.025 : 0.1,
      0,
    )
    const angle = [0.49, 0.31, 0, 0, 0, 0.32, 0][k]
    group.rotation.set(
      angle + rx,
      ry,
      [0.32, 0.29, 0, 0.17, 0.64, 0, 0][k],
      'ZXY',
    )
    if (k < 2) group.rotation.y += spin
    else if (k === 4) group.rotation.x += spin * 4
    else if (k === 5) group.rotation.y += spin * 3
    else if (k === 2) group.rotation.z += spin
    else if (k === 3) group.rotation.z += 0.07 * S(spin * 2)
    group.scale.setScalar(unit * zoom)
    for (const s of [halo, core]) s.position.copy(group.position)
    halo.material.color.set(
      [0x52289b, 0x532911, 0x661135, 0x210404, 0x113068, 0x064565, 0x64142f][k],
    )
    halo.scale.setScalar(3.6 * unit * zoom)
    core.visible = k === 0
    core.scale.setScalar(0.92 * unit * zoom)
    particles.material.uniforms.burst.value =
      boom < 2 ? Math.sin(Math.sqrt(boom / 2) * pi) ** 2 : 0
    for (const p of [bg, particles]) p.material.uniforms.time.value = clock
    renderer.render(scene, cam)
  }
  return {
    reset,
    resize,
    change,
    draw,
    burst() {
      boom = 0
    },
    rotate(x, y) {
      ry += x
      rx += y
    },
    scale(f) {
      zoom = Math.max(0.1, Math.min(2, zoom * f))
    },
    hand(v) {
      if (v.scale) zoom = v.scale
      else if (v.angle != null) ry = v.angle + pi / 2
    },
  }
}
