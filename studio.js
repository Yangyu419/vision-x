import {drawAR} from './ar.js'
import { model } from './resources.js'
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
export function studio($, message) {
  const canvas = $('#surface'),
    ctx = canvas.getContext('2d'),
    note = $('#note')
  const tabs = [...$('#tabs').children],
    filters = [...$('#mirror .bar').children]
 const effects=new Set(),buttons=[...$('#ar').querySelectorAll('[data-fx]')]
 function syncEffects(){
  for(const btn of buttons)btn.setAttribute('aria-pressed',btn.classList.toggle('on',effects.has(btn.dataset.fx)))
  $('#arClear').disabled=!effects.size
 }
 for(const btn of buttons)btn.onclick=()=>{
  const key=btn.dataset.fx
  if(effects.has(key))effects.delete(key)
  else {
   effects.add(key)
   const tip={fire:'张开嘴，开口越大星焰越长',bolt:'让双手食指同时入镜，拉开双手',orbit:'移动食指，带动微型黑洞',crown:'正对镜头，轻轻转动头部'}
   if(tip[key])message(tip[key])
  }
  syncEffects()
 }
 $('#arClear').onclick=()=>{effects.clear();syncEffects()}
 syncEffects()
  const strokes = [],
    history = [],
    future = []
  function sync() {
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
  function blank() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }
  function fit() {
    canvas.width = innerWidth
    canvas.height = innerHeight
    if (mode === 2) replay()
  }
  addEventListener('resize', fit)
  fit()
  function switchTo(i) {
    mesh=[];lastFace=-Infinity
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
        filter = i
        filters.forEach((v, j) => v.classList.toggle('on', i === j))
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
     if(face&&t-lastFace>(effects.has("fire")||effects.has("crown")||effects.has("visor")||effects.has("ears")||effects.has("halo")?45:88)){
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
    drawAR(ctx,effects,mesh,hands,xy,t)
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
  function line(s, a, b) {
    ctx.save()
    ctx.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over'
    ctx.lineWidth = s.width
    ctx.lineCap = 'round'
    ctx.strokeStyle = s.color
    if (s.neon && !s.erase) {
      ctx.shadowColor = s.color
      ctx.shadowBlur = 15
    }
    ctx.beginPath()
    ctx.moveTo(a[0] * innerWidth, a[1] * innerHeight)
    ctx.lineTo(b[0] * innerWidth + 0.01, b[1] * innerHeight)
    ctx.stroke()
    ctx.restore()
  }
  function replay() {
    blank()
    for (const s of strokes)
      s.pts.forEach((p, i) => line(s, s.pts[i - 1] || p, p))
  }
  function mark(p) {
    if (!stroke) {
      stroke = {
        erase,
        neon,
        width: +$('input[type=range]').value,
        color: $('input[type=color]').value,
        pts: [],
      }
      record({ stroke })
    }
    line(stroke, stroke.pts.at(-1) || p, p)
    stroke.pts.push(p)
  }
  canvas.onpointerdown = (e) => {
    if (mode !== 2 || pointer !== null) return
    pointer = e.pointerId
    stroke = null
    canvas.setPointerCapture(pointer)
    canvas.onpointermove(e)
  }
  canvas.onpointermove = (e) => {
    if (pointer === e.pointerId)
      mark([e.clientX / innerWidth, e.clientY / innerHeight])
  }
  canvas.onlostpointercapture = () => {
    pointer = null
    stroke = null
  }
  $('#erase').onclick = () => (erase = $('#erase').classList.toggle('on'))
  $('#glow').onclick = () => (neon = $('#glow').classList.toggle('on'))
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
        stroke = null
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
      if (distance(h[4], h[8]) < distance(h[0], h[9]) * (stroke ? 0.51 : 0.32))
        mark(p)
      else stroke = null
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
