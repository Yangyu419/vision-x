import { nebula } from './nebula.js'
import * as T from './vendor/three/build/three.module.js'
export const themes = [
  ['银河星系', 'GALAXY', '看星尘沿着旋臂，缓缓汇入银心'],
  ['土星', 'SATURN', '冰晶与尘埃，织成一圈金色光环'],
  ['花海', 'BLOOM', '层层花瓣，在星光里舒展'],
  ['黑洞', 'BLACK HOLE', '光与尘埃在引力中回旋'],
  ['双螺旋', 'DNA', '两束微光，沿生命的轨迹交缠'],
  ['能量场', 'ENERGY', '追随流动的等离子光弧'],
]
const R = Math.random,
  pi = Math.PI,
  tau = 2 * pi,
  S = Math.sin,
  C = Math.cos,
  G = () => R() + R() + R() - 1.5
const palettes = [
  [0xfff6da, 0xffb986, 0xec96e1, 0xb29bff, 0x739cff, 0x68dbff],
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
      r = 1.23 * Math.pow(u, 1.14)
      const haze = R() < 0.25
      a =
        ((i % 4) * pi) / 2 +
        5.9 * Math.pow(r, 0.7) +
        G() * (haze ? 2.7 : 0.29) +
        0.08 * S(29 * r + (i % 4))
      x = r * C(a)
      z = r * S(a)
      y = G() * (0.022 + 0.11 * Math.exp(-r * 6) + (haze ? 0.13 : 0))
      h = r * 0.81 + G() * 0.28 + 0.09 * S(8 * a) + (i % 4 === 0 ? 0.12 : 0)
      power = (haze ? 0.31 : 0.85) * Math.min(1, (1.24 - r) * 4.4)
    } else if (k === 1) {
      if (i % 2) {
        y = (2 * u - 1) * 0.48
        r = Math.sqrt(0.48 ** 2 - y * y)
        h = 0.32 + 0.2 * S(y * 78) + 0.1 * S(y * 200)
        power = 0.64 + 0.36 * C(a + 1) + 0.14 * S(y * 91)
      } else {
        r = 0.61 + u * 0.56
        if (r > 0.85 && r < 0.9) r += 0.05
        y = G() * 0.012
        h = 0.45 + 0.38 * S(r * 65)
        power = 0.64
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
      // A thin accretion disc and two arcs wrapping around the central shadow.
      r = 0.36 + 0.89 * u ** 1.55
      x = r * C(a)
      z = r * S(a)
      y = z * 0.081 + G() * (0.016 + 0.018 * u)
      if (i % 3 === 0) {
        r = 0.352 + 0.25 * u ** 3
        y = r * S(a)
        x = r * C(a)
        z = 0
        if (y < 0) y *= 0.99
      } else if (z < 0) {
        y += Math.exp(-6 * x * x) * (0.54 + 0.04 * u)
      }
      h = 0.04 + 0.9 * u
      power = (0.8 - 0.33 * u) * (0.92 - 0.42 * x)
    } else if (k === 4) {
      a = u * 4.6 * pi + (i % 2) * pi
      r = 0.34
      if (i % 5 === 0) {
        a = (Math.round(u * 38) / 38) * 4.6 * pi
        u = Math.round(u * 38) / 38
        r *= 2 * R() - 1
      }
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
  const backdrop = new T.CanvasTexture(nebula())
  backdrop.colorSpace = T.SRGBColorSpace
  scene.background = backdrop
  const group = new T.Group()
  scene.add(group)
  const count = matchMedia('(max-width: 760px)').matches ? 32000 : 68000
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
    const moving = parent === group
    if (moving) {
      for (const id of ['position', 'tint', 'size'])
        geo.setAttribute('from_' + id, geo.attributes[id].clone())
    }
    const uniforms = {
      blend: { value: 1 },
      exposure: { value: 1 },
      px: { value: 1 },
      burst: { value: 0 },
      time: { value: 0 },
    }
    const material = new T.ShaderMaterial({
      defines: moving ? { CLUSTER: 1 } : {},
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
 attribute vec3 tint;
 attribute float size;
 #ifdef CLUSTER
 attribute vec3 from_position,from_tint;
 attribute float from_size;
 #endif
 uniform float px,burst,time,blend,exposure;
 varying vec3 col;
 varying float flare;
 void main(){
 float f=fract(sin(float(gl_VertexID)*13.17)*43758.54);
 vec3 p=position,light=tint;
 float diameter=size;
 #ifdef CLUSTER
 float v=smoothstep(.23*f,.77+.23*f,blend);
 p=mix(from_position,position,v);
 float sway=4.*v*(1.-v);
 p+=sway*(vec3(-p.y,p.x,.0)*.8+vec3(sin(f*8.),cos(f*17.),sin(f*27.))*.16);
 light=mix(from_tint,tint,v);
 diameter=mix(from_size,size,v);
 p=p*(1.+burst*(.2+f*3.))+burst*vec3(sin(f*345.),cos(f*543.),sin(f*24.))*.33;
 #endif
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 flare=step(8.,diameter);
 #ifdef CLUSTER
 if(gl_VertexID%9==0){diameter*=6.;light*=.048;flare=0.;}
 #endif
 gl_PointSize=max(1.15,(diameter+flare*9.)*px*4./max(.5,-mv.z));
 col=light*exposure*(.85+.15*sin(time*(1.1+f)+f*90.));
 }`,
      fragmentShader: `
 varying vec3 col;
 varying float flare;
 void main(){
 vec2 p=abs(gl_PointCoord-.5)*2.;
 float r=length(p);
 if(r>1.)discard;
 float alpha=exp(-5.*r*r)+.08*(1.-r);
 if(flare>.5)alpha=1.8*exp(-48.*r*r)+.26*exp(-6.*r*r)+.68*exp(-40.*min(p.x,p.y))*(1.-r);
 gl_FragColor=vec4(col,alpha);
 }`,
    })
    const points = new T.Points(geo, material)
    parent.add(points)
    points.frustumCulled = false
    return points
  }
  const stars = { pos: [], rgb: [], sizes: [] }
  for (let i = 0; i < 7800; i++) {
    stars.pos.push(G() * 10, G() * 6, -1 - R() * 4)
    let l = 0.27 + R() ** 4 * 0.84
    stars.rgb.push(0.77 * l, 0.8 * l, l)
    stars.sizes.push(1 + R() ** 6 * 4 + (i % 89 ? 0 : 10))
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
  const shadow = new T.Mesh(
    new T.SphereGeometry(0.331, 64, 32),
    new T.MeshBasicMaterial({ color: 0x02010b }),
  )
  group.add(shadow)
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
  glow(0x0a0821, 5, -1.4, 1.4)
  glow(0x091534, 5, 2, -1)
  const halo = glow(0x5321ab, 3),
    core = glow(0xffbc88, 1)
  const uniforms = particles.material.uniforms
  const origin = new T.Quaternion(),
    startColor = new T.Color(),
    target = new T.Color()
  let originScale = 1,
    originCore = 1,
    progress = 1,
    speed = 1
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
      dpr * Math.max(0.42, Math.min(1.65, h / 680, w / 750))
  }
  function reset() {
    progress = 1
    spin = rx = ry = 0
    zoom = 1
    boom = 10
  }
  function change(i, animate = false) {
    origin.copy(group.quaternion)
    originScale = zoom
    originCore = core.material.opacity
    startColor.copy(halo.material.color)
    reset()
    if (k === i) return
    progress = animate ? 0 : 1
    k = i
    const data = getShape(i)
    for (const [id, key] of [
      ['position', 'pos'],
      ['tint', 'rgb'],
      ['size', 'sizes'],
    ]) {
      let attr = particles.geometry.attributes[id]
      if (animate) {
        const prev = particles.geometry.attributes['from_' + id]
        // Preserve the intermediate shape when the next scene is requested mid-flight.
        const t = uniforms.blend.value
        for (let j = 0; j < attr.array.length; j++)
          prev.array[j] += t * (attr.array[j] - prev.array[j])
        prev.needsUpdate = true
      }
      attr.array.set(data[key])
      attr.needsUpdate = true
    }
  }
  function draw(dt, thumb = false) {
    progress = Math.min(1, progress + dt / 1.15)
    const mix = progress * progress * (3 - 2 * progress)
    uniforms.blend.value = progress
    spin += dt * 0.108 * speed
    clock += dt
    boom += dt
    const mobile = w <= h && !thumb
    const unit = thumb
      ? 0.87
      : mobile
        ? Math.min(0.65, (1.14 * w) / h)
        : Math.min(1.12, (0.705 * w) / h)
    // Offset the projection instead of viewing a sphere obliquely at the frame edge.
    cam.setViewOffset(
      w,
      h,
      thumb || mobile ? 0 : -w * 0.132,
      thumb ? h * 0.068 : mobile ? -h * 0.015 : h * 0.062,
      w,
      h,
    )
    shadow.visible = k === 3
    shadow.scale.setScalar(
      mix * (boom < 2 ? 1 - Math.sin(Math.sqrt(boom / 2) * pi) ** 2 : 1),
    )
    const angle = [0.52, 0.36, 0, 0, 0, 0.32, 0][k]
    group.rotation.set(
      angle + rx,
      ry,
      [0.39, 0.34, 0, 0.17, 0.64, 0, 0][k],
      'ZXY',
    )
    if (k < 2) group.rotation.y += spin
    else if (k === 4) group.rotation.x += spin * 4
    else if (k === 5) group.rotation.y += spin * 3
    else if (k === 2) group.rotation.z += spin
    else if (k === 3) group.rotation.z += 0.07 * S(spin * 2)
    if (mix < 1) group.quaternion.slerp(origin, 1 - mix)
    const scale = unit * (originScale * (1 - mix) + zoom * mix)
    group.scale.setScalar(scale)
    for (const s of [halo, core]) s.position.copy(group.position)
    target.set(
      [0x402782, 0x532911, 0x661135, 0x210404, 0x113068, 0x064565, 0x64142f][k],
    )
    halo.material.color.lerpColors(startColor, target, mix)
    halo.scale.setScalar(3.6 * scale)
    core.material.opacity = originCore * (1 - mix) + (k === 0 ? 1 : 0) * mix
    core.scale.setScalar(1.08 * scale)
    particles.material.uniforms.burst.value =
      boom < 2 ? Math.sin(Math.sqrt(boom / 2) * pi) ** 2 : 0
    for (const p of [bg, particles]) p.material.uniforms.time.value = clock
    renderer.render(scene, cam)
  }
  return {
    configure(rate, light) {
      speed = rate
      uniforms.exposure.value = light
      halo.material.opacity = Math.min(1, light)
    },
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
