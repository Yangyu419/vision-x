import { portrait } from './portrait.js'
import { drawAR } from './ar.js'
import { model } from './resources.js'
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export function studio($, message) {
  const color = $('#paint input[type=color]'),
    width = $('#paint input[type=range]')
  const canvas = $('#surface'),
    ctx = canvas.getContext('2d'),
    note = $('#note')
  const tabs = [...$('#tabs').children],
    filters = [...$('#mirror .bar').children]
  let demo = false,
    lastPreview = -Infinity
  const introEffects = new Set(['crown', 'visor'])
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function leaveDemo() {
    demo = false
    $('#exitDemo').hidden = true
    lastPreview = -Infinity
  }
  function preview(now) {
    if (
      now - lastPreview < 50 ||
      (reduced.matches && Number.isFinite(lastPreview))
    )
      return
    lastPreview = now
    portrait(
      ctx,
      demo ? effects : introEffects,
      demo ? filter : 0,
      demo,
      reduced.matches ? 0 : now,
    )
  }
  $('#demo').onclick = () => {
    if ($('video').srcObject) return
    demo = true
    $('#exitDemo').hidden = false
    $('#intro').hidden = true
    note.textContent = '虚拟人像预览 · 可叠加特效'
    if (!effects.size) {
      effects.add('crown')
      effects.add('orbit')
    }
    syncEffects()
  }
  $('#exitDemo').onclick = () => {
    leaveDemo()
    $('#intro').hidden = false
  }
  const effects = new Set(),
    buttons = [...$('#ar').querySelectorAll('[data-fx]')]
  function syncEffects() {
    lastPreview = -Infinity
    for (const btn of buttons)
      btn.setAttribute(
        'aria-pressed',
        btn.classList.toggle('on', effects.has(btn.dataset.fx)),
      )
    $('#arClear').disabled = !effects.size
  }
  for (const btn of buttons)
    btn.onclick = () => {
      const key = btn.dataset.fx
      if (effects.has(key)) effects.delete(key)
      else {
        effects.add(key)
        const tip = {
          fire: '张开嘴，开口越大星焰越长',
          bolt: '让双手食指同时入镜，拉开双手',
          orbit: '移动食指，带动微型黑洞',
          crown: '正对镜头，轻轻转动头部',
        }
        if (!demo && tip[key]) message(tip[key])
      }
      syncEffects()
    }
  $('#arClear').onclick = () => {
    effects.clear()
    syncEffects()
  }
  syncEffects()
  const strokes = [],
    history = [],
    future = []
  function sync() {
    $('#drawingHint').hidden = !!strokes.length
    $('#undo').disabled = !history.length
    $('#redo').disabled = !future.length
    $('#save').disabled = $('#clear').disabled = !strokes.length
  }
  function apply(action) {
    if (action.cleared) strokes.length = 0
    else strokes.push(action.stroke)
    history.push(action)
    sync()
  }
  function record(action) {
    future.length = 0
    apply(action)
  }
  sync()
  let mode = 0,
    filter = 0,
    radial = false,
    erase = false,
    neon = true,
    stroke,
    pointer = null
  let files,
    Face,
    face,
    loading = false,
    failed = false,
    mesh = [],
    lastFace = 0,
    swipes = [],
    cooldown = 0
  const swatches = [
    '#54ebff',
    '#a68aff',
    '#ff70b4',
    '#ffca71',
    '#80ffc3',
    '#ffffff',
  ]
  for (const value of swatches) {
    const b = document.createElement('button')
    b.style.background = value
    b.dataset.color = value
    b.setAttribute('aria-label', '选择颜色 ' + value)
    b.onclick = () => {
      color.value = value
      color.oninput()
    }
    $('#palette').insertBefore(b, color)
  }
  color.oninput = () => {
    for (const b of $('#palette').querySelectorAll('button'))
      b.setAttribute('aria-pressed', b.dataset.color === color.value)
    if (erase) $('#erase').click()
  }
  width.oninput = () => ($('#paint output').textContent = width.value + ' px')
  color.oninput()
  function blank() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }
  function fit() {
    lastPreview = -Infinity
    canvas.width = innerWidth
    canvas.height = innerHeight
    if (mode === 2) replay()
  }
  addEventListener('resize', fit)
  fit()
  function switchTo(i) {
    leaveDemo()
    mesh = []
    lastFace = -Infinity
    $('#intro').hidden = i !== 1 || !!$('video').srcObject
    mode = i
    stroke = null
    pointer = null
    swipes = []
    blank()
    tabs.forEach((b, j) =>
      b.setAttribute('aria-pressed', b.classList.toggle('on', j === i)),
    )
    document.body.classList.toggle('mirror', i === 1)
    document.body.classList.toggle('painting', i === 2)
    for (const s of ['section', 'footer', '#sky', '#trail']) $(s).hidden = !!i
    canvas.hidden = $('#tools').hidden = !i
    $('#mirror').hidden = i !== 1
    $('#paint').hidden = i !== 2
    if (i === 2) replay()
    if (i === 1) loadFace()
  }
  tabs.forEach((b, i) => (b.onclick = () => switchTo(i)))
  filters.forEach(
    (b, i) =>
      (b.onclick = () => {
        lastPreview = -Infinity
        filter = i
        filters.forEach((v, j) =>
          v.setAttribute('aria-pressed', v.classList.toggle('on', i === j)),
        )
      }),
  )
  async function loadFace() {
    if (!files || face || loading || mode !== 1 || failed) return
    loading = true
    try {
      face = await Face.createFromOptions(files, {
        baseOptions: {
          modelAssetBuffer: await model('face'),
        },
        runningMode: 'VIDEO',
        numFaces: 1,
      })
    } catch {
      failed = true
      message('面部模型未能加载，仍可使用手部追踪')
    } finally {
      loading = false
    }
  }
  function mirror(video, hands, t) {
    if (!video.videoWidth || !video.videoHeight) return
    const w = canvas.width,
      h = canvas.height,
      s = Math.max(w / video.videoWidth, h / video.videoHeight)
    const a = video.videoWidth * s,
      b = video.videoHeight * s,
      x = (w - a) / 2,
      y = (h - b) / 2
    ctx.save()
    ctx.translate(w, 0)
    ctx.scale(-1, 1)
    ctx.filter = [
      'grayscale(1) brightness(.65) sepia(.7) hue-rotate(165deg)',
      'invert(1) grayscale(1) brightness(.42)',
      'none',
    ][filter]
    ctx.drawImage(video, x, y, a, b)
    ctx.restore()
    if (
      face &&
      t - lastFace >
        (effects.has('fire') ||
        effects.has('crown') ||
        effects.has('visor') ||
        effects.has('ears') ||
        effects.has('halo')
          ? 45
          : 88)
    ) {
      try {
        mesh = face.detectForVideo(video, t).faceLandmarks[0] || []
      } catch {
        failed = true
        face = null
        mesh = []
      }
      lastFace = t
    }
    const xy = (p) => [x + a * (1 - p.x), y + b * p.y]
    function connect(points, edges, color, width) {
      ctx.beginPath()
      for (const { start, end } of edges) {
        ctx.moveTo(...xy(points[start]))
        ctx.lineTo(...xy(points[end]))
      }
      ctx.strokeStyle = color
      ctx.lineWidth = width
      ctx.stroke()
    }
    if (filter !== 2) {
      if (mesh.length) {
        connect(
          mesh,
          Face.FACE_LANDMARKS_TESSELATION,
          filter ? '#bc90ff78' : '#55eeff68',
          0.65,
        )
        connect(mesh, Face.FACE_LANDMARKS_CONTOURS, '#b4fbff', 1.6)
      }
      for (const hand of hands) {
        connect(
          hand,
          [
            [0, 1, 2, 3, 4],
            [0, 5, 6, 7, 8],
            [5, 9, 10, 11, 12],
            [9, 13, 14, 15, 16],
            [13, 17, 18, 19, 20],
            [0, 17],
          ].flatMap((path) =>
            path.slice(1).map((end, i) => ({ start: path[i], end })),
          ),
          '#68faff',
          2,
        )
        for (const p of hand) {
          ctx.fillStyle = '#eeeaff'
          ctx.beginPath()
          ctx.arc(...xy(p), 3, 0, 7)
          ctx.fill()
        }
      }
      if (filter === 1) {
        ctx.fillStyle = '#27144355'
        for (let i = 0; i < h; i += 5) ctx.fillRect(0, i, w, 2)
      }
    }
    drawAR(ctx, effects, mesh, hands, xy, t)
    note.textContent = !files
      ? $('#status').textContent
      : (loading
          ? '正在加载面部网格'
          : failed
            ? '面部网格不可用'
            : mesh.length
              ? '已追踪面部'
              : '等待面部入镜') +
        '　·　手掌 ' +
        hands.length
  }
  function segment(s, i) {
    const b = s.pts[i],
      a = s.pts[i - 1] || b,
      prev = s.pts[i - 2] || a
    ctx.save()
    ctx.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over'
    ctx.lineWidth = s.width
    ctx.lineCap = 'round'
    ctx.strokeStyle = s.color
    if (s.neon && !s.erase) {
      ctx.shadowColor = s.color
      ctx.shadowBlur = 15
    }
    if (s.radial) ctx.translate(innerWidth / 2, innerHeight / 2)
    for (let copy = 0; copy < (s.radial ? 6 : 1); copy++) {
      if (s.radial) {
        ctx.save()
        ctx.rotate((copy * Math.PI) / 3)
        ctx.translate(-innerWidth / 2, -innerHeight / 2)
      }
      ctx.beginPath()
      ctx.moveTo(
        (prev[0] + a[0]) * 0.5 * innerWidth,
        (prev[1] + a[1]) * 0.5 * innerHeight,
      )
      ctx.quadraticCurveTo(
        a[0] * innerWidth,
        a[1] * innerHeight,
        (a[0] + b[0]) * 0.5 * innerWidth + 0.01,
        (a[1] + b[1]) * 0.5 * innerHeight,
      )
      ctx.stroke()
      if (s.radial) ctx.restore()
    }
    ctx.restore()
  }
  function replay() {
    blank()
    for (const s of strokes) s.pts.forEach((_, i) => segment(s, i))
  }
  function mark(p) {
    if (!stroke) {
      stroke = {
        radial,
        erase,
        neon,
        width: +$('#paint input[type=range]').value,
        color: $('input[type=color]').value,
        pts: [],
      }
      record({ stroke })
    }
    stroke.pts.push(p)
    segment(stroke, stroke.pts.length - 1)
  }
  function finish() {
    if (stroke && stroke.pts.length > 1) mark(stroke.pts.at(-1))
    stroke = null
  }
  canvas.onpointerdown = (e) => {
    if (mode !== 2 || pointer !== null || e.button !== 0) return
    pointer = e.pointerId
    stroke = null
    canvas.setPointerCapture(pointer)
    canvas.onpointermove(e)
  }
  canvas.onpointermove = (e) => {
    if (pointer === e.pointerId)
      mark([e.clientX / innerWidth, e.clientY / innerHeight])
  }
  canvas.onpointerup =
    canvas.onlostpointercapture =
    canvas.onpointercancel =
      (e) => {
        if (pointer !== e.pointerId) return
        pointer = null
        finish()
      }
  function brushState() {
    for (const [id, on] of [
      ['#erase', erase],
      ['#glow', neon],
      ['#radial', radial],
    ]) {
      $(id).classList.toggle('on', on)
      $(id).setAttribute('aria-pressed', on)
    }
    $('#glow').disabled = erase
  }
  $('#radial').onclick = () => {
    radial = !radial
    brushState()
    message(radial ? '六重对称 · 从画布中心向外画一笔' : '已恢复自由绘画')
  }
  $('#erase').onclick = () => {
    erase = !erase
    brushState()
  }
  $('#glow').onclick = () => {
    neon = !neon
    brushState()
  }
  brushState()
  $('#undo').onclick = () => {
    stroke = null
    const action = history.pop()
    if (!action) return
    if (action.cleared) for (const s of action.cleared) strokes.push(s)
    else strokes.pop()
    future.push(action)
    sync()
    replay()
  }
  $('#redo').onclick = () => {
    stroke = null
    if (future.length) {
      apply(future.pop())
      replay()
    }
  }
  $('#clear').onclick = () => {
    stroke = null
    if (strokes.length) record({ cleared: strokes.slice() })
    blank()
  }
  $('#save').onclick = () => {
    const out = document.createElement('canvas')
    out.width = canvas.width
    out.height = canvas.height
    const c = out.getContext('2d')
    c.fillStyle = '#080c22'
    c.fillRect(0, 0, out.width, out.height)
    c.drawImage(canvas, 0, 0)
    const link = document.createElement('a')
    link.href = out.toDataURL()
    link.download = 'Vision-X.png'
    link.click()
  }
  switchTo(0)
  return {
    switchTo,
    preview,
    leaveDemo,
    get mode() {
      return mode
    },
    ready(f, F) {
      files = f
      Face = F
      failed = false
      loadFace()
    },
    reset() {
      leaveDemo()
      $('#intro').hidden = mode !== 1
      mesh = []
      files = null
      swipes = []
      stroke = null
      if (mode === 1) blank()
      note.textContent = '开启摄像头，查看实时面部网格和手部骨骼'
    },
    detect(video, hands, t) {
      if (mode === 1) return mirror(video, hands, t)
      if (pointer !== null) return
      const h = hands[0]
      if (!h) {
        finish()
        return
      }
      const p = [1 - h[8].x, h[8].y]
      replayCursor()
      function replayCursor() {
        const cursor = $('#cursor')
        cursor.style.left = p[0] * 100 + '%'
        cursor.style.top = p[1] * 100 + '%'
        cursor.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250 })
      }
      if (
        distance(h[4], h[8]) <
        distance(h[0], h[9]) * (stroke ? 0.51 : 0.32)
      ) {
        const last = stroke?.pts.at(-1)
        mark(last ? p.map((v, i) => 0.6 * v + 0.4 * last[i]) : p)
      } else finish()
    },
    swipe(hands, t) {
      const h = hands[0]
      if (
        hands.length !== 1 ||
        t < cooldown ||
        distance(h[0], h[12]) < 1.55 * distance(h[0], h[9])
      ) {
        swipes = []
        return false
      }
      swipes = swipes.filter((p) => t - p.t < 350)
      swipes.push({ ...h[9], t })
      const dx = h[9].x - swipes[0].x
      if (Math.abs(dx) > 0.34 && Math.abs(h[9].y - swipes[0].y) < 0.18) {
        this.direction = Math.sign(dx)
        cooldown = t + 950
        swipes = []
        return true
      }
      return false
    },
  }
}
