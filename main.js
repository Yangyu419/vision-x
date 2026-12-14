import { model as loadModel, filesFor } from './resources.js'
import { themes, universe } from './universe.js'
import { createTracker } from './tracker.js'
const $ = (s) => document.querySelector(s),
  sky = $('#sky'),
  trail = $('#trail'),
  pen = trail.getContext('2d')
let timer
function message(t) {
  clearTimeout(timer)
  $('#toast').textContent = t
  $('#toast').hidden = false
  timer = setTimeout(() => ($('#toast').hidden = true), 3600)
}
import { studio } from './studio.js'
const app = studio($, message)
const world = sky.getContext('webgl2') ? universe(sky) : null
if (!world) message('当前设备无法显示三维粒子，可使用绘画与镜面')

const motion = matchMedia('(prefers-reduced-motion: reduce)')
let elapsed = 0,
  dirty = true
let idx = 0,
  heart = false,
  paused = motion.matches
pause(paused)
if (matchMedia('(pointer:coarse)').matches) {
  $('.hint b').textContent = '单指旋转'
  $('.hint span:nth-child(2) b').textContent = '双指缩放'
}
$('#start').onclick = () => $('#camera').click()
function resetView() {
  world?.reset()
  dirty = true
}
$('#reset').onclick = resetView
const panel = $('#settings'),
  speed = $('#speed'),
  light = $('#light'),
  cycle = $('#cycle')
function configure() {
  panel.querySelector('output[for=speed]').textContent =
    Number(speed.value).toFixed(1) + '×'
  panel.querySelector('output[for=light]').textContent = light.value + '%'
  world?.configure(+speed.value, light.value / 100)
  dirty = true
}
speed.oninput = light.oninput = configure
cycle.onchange = () => (elapsed = 0)
$('#defaults').onclick = () => {
  speed.value = 1
  light.value = 100
  cycle.checked = false
  elapsed = 0
  configure()
}
$('#tune').onclick = () => panel.showModal()
$('#endTune').onclick = () => panel.close()
motion.onchange = (e) => {
  if (e.matches) {
    pause(true)
    cycle.checked = false
  }
}

$('#snapshot').onclick = () => {
  world.draw(0)
  const out = document.createElement('canvas')
  out.width = sky.width
  out.height = sky.height
  const c = out.getContext('2d')
  c.drawImage(sky, 0, 0)
  c.drawImage(trail, 0, 0, out.width, out.height)
  const link = document.createElement('a')
  link.download = 'Vision-X-' + $('section h1').textContent + '.png'
  link.href = out.toDataURL()
  link.click()
}
world?.resize(320, 208, 1)
themes.forEach(([name], i) => {
  const b = document.createElement('button')
  b.innerHTML =
    '<canvas width="320" height="208"></canvas><span>' + name + '</span>'
  world?.change(i)
  world?.draw(0, true)
  b.firstChild.getContext('2d').drawImage(sky, 0, 0)
  b.onclick = () => select(i)
  $('nav').append(b)
})
function resize() {
  dirty = true
  world?.resize(innerWidth, innerHeight, Math.min(1.6, devicePixelRatio))
  trail.width = innerWidth
  trail.height = innerHeight
}
addEventListener('resize', resize)
resize()
function reveal() {
  dirty = true
  elapsed = 0
  if (!paused && !motion.matches)
    $('#caption').animate(
      [
        { opacity: 0.2, transform: 'translateY(6px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 400, easing: 'ease-out' },
    )
}
function select(i, animate = true) {
  reveal()
  idx = (i + themes.length) % themes.length
  heart = false
  world?.change(idx, animate && !paused && !motion.matches)
  const [name, en, desc] = themes[idx]
  $('section h1').textContent = name
  $('#number').textContent = '0' + (idx + 1) + '   /   ' + en
  $('#desc').textContent = desc
  document
    .querySelectorAll('nav button')
    .forEach((b, j) =>
      b.setAttribute('aria-pressed', b.classList.toggle('selected', idx === j)),
    )
}
select(0, false)
configure()
if (!world) {
  $('#tabs button').disabled = true
  app.switchTo(2)
}
function love() {
  if (heart) return select(idx)
  reveal()
  $('nav .selected')?.setAttribute('aria-pressed', 'false')
  $('nav .selected')?.classList.remove('selected')
  heart = true
  world?.change(6, !paused && !motion.matches)
  $('section h1').textContent = '星之心'
  $('#number').textContent = '✦   LOVE'
  $('#desc').textContent = '按 H 或选择主题返回'
}
function pause(v = !paused) {
  paused = v
  $('#pause').setAttribute('aria-label', v ? '继续' : '暂停')
  $('#pause').title = v ? '继续' : '暂停'
  $('#pausePath').setAttribute(
    'd',
    v ? 'M6 4L20 12 6 20Z' : 'M6 5h4v14H6zm8 0h4v14h-4z',
  )
  dirty = true
}
function burst() {
  pause(false)
  world?.burst()
}
$('#prev').onclick = () => select(idx - 1)
$('#next').onclick = () => select(idx + 1)
$('#pause').onclick = () => pause()
const guideButtons = [...document.querySelectorAll('#guide-menu button')]
const guidePages = document.querySelectorAll('dialog article')
function showGuide(i) {
  guideButtons.forEach((b, j) => b.setAttribute('aria-pressed', i === j))
  guidePages.forEach((page, j) => (page.hidden = i !== j))
  $('#guide').scrollTop = 0
}
guideButtons.forEach((button, i) => (button.onclick = () => showGuide(i)))
$('#help').setAttribute('aria-label', '操作指南')
$('#help').onclick = () => {
  showGuide(app.mode)
  $('#guide').showModal()
}
$('#close').onclick = () => $('#guide').close()
$('#full').hidden = !document.fullscreenEnabled
$('#full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    message('浏览器未允许切换全屏')
  }
}
onkeydown = (e) => {
  if ($('dialog[open]') || e.repeat || e.altKey) return
  if (e.ctrlKey || e.metaKey) {
    if (app.mode === 2 && e.code === 'KeyZ') {
      e.preventDefault()
      $(e.shiftKey ? '#redo' : '#undo').click()
    }
    return
  }
  if (
    app.mode ||
    (e.code === 'Space' && e.target.matches('button:focus-visible'))
  )
    return
  if (e.code === 'Space') {
    e.preventDefault()
    pause()
  }
  if (e.code === 'KeyH') love()
  if (e.code === 'KeyR') resetView()
  if (e.key === 'ArrowLeft') select(idx - 1)
  if (e.key === 'ArrowRight') select(idx + 1)
}
const points = new Map()
function span() {
  const [a, b] = points.values()
  return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
}
sky.onpointerdown = (e) => {
  if (e.button !== 0 || points.size >= 2) return
  sky.setPointerCapture(e.pointerId)
  points.set(e.pointerId, e)
}
sky.onpointermove = (e) => {
  const prev = points.get(e.pointerId)
  if (!prev) return
  dirty = true
  elapsed = 0
  const before = points.size === 2 ? span() : 0
  points.set(e.pointerId, e)
  if (points.size === 1)
    world?.rotate(
      (e.clientX - prev.clientX) * 0.009,
      (e.clientY - prev.clientY) * 0.009,
    )
  else if (before > 5 && span() > 5) world?.scale(span() / before)
}
sky.onlostpointercapture =
  sky.onpointercancel =
  sky.onpointerup =
    (e) => points.delete(e.pointerId)
sky.onwheel = (e) => {
  if (e.ctrlKey) return
  dirty = true
  elapsed = 0
  world?.scale(Math.exp(-e.deltaY * 0.001))
}
sky.ondblclick = burst
const video = $('video'),
  button = $('#camera'),
  statusText = $('#status')
let detector,
  stream,
  track,
  lastFrame = -1,
  lastDetect = 0,
  lastPoint,
  lines = [],
  generation = 0,
  held = false
const access = $('#access')
$('#dismiss').onclick = () => access.close()
$('#retry').onclick = () => {
  access.close()
  button.click()
}
function issue(name) {
  const denied = name === 'NotAllowedError' || name === 'SecurityError'
  const reason = denied
    ? '浏览器或系统未授予摄像头权限。'
    : name === 'NotFoundError'
      ? '没有找到摄像头，请连接设备后重试。'
      : name === 'NotReadableError'
        ? '无法读取摄像头，请关闭占用相机的其他应用后重试。'
        : '摄像头未能启动，请检查设备连接。'
  $('#reason').textContent = reason
  $('#steps').hidden = !denied
  $('#toast').hidden = true
  access.showModal()
}
function cameraLabel(text) {
  button.querySelector('b').textContent = text
  button.title = text
  $('#start').textContent = text
}
function stop() {
  app.reset()
  generation++
  track = null
  stream?.getTracks().forEach((t) => t.stop())
  stream = null
  video.srcObject = null
  $('aside').hidden = true
  button.classList.remove('active')
  cameraLabel('开启摄像头')
  held = false
  lastPoint = null
}
function previewOnly() {
  track = null
  statusText.textContent = '识别不可用 · 仅预览'
  cameraLabel('关闭摄像头')
  message('识别不可用，镜面滤镜仍可用。重开摄像头可重试')
}
button.onclick = async () => {
  if (!navigator.mediaDevices?.getUserMedia)
    return message('请使用支持摄像头的浏览器，通过 HTTPS 或 localhost 打开')
  if (button.classList.contains('active')) return stop()
  button.classList.add('active')
  cameraLabel('取消开启')
  const token = ++generation
  try {
    const source = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 },
      audio: false,
    })
    if (token !== generation) {
      source.getTracks().forEach((t) => t.stop())
      return
    }
    app.leaveDemo()
    $('#intro').hidden = true
    stream = source
    video.srcObject = stream
    stream.getVideoTracks()[0].onended = stop
    await video.play()
    if (token !== generation) return
    cameraLabel('关闭摄像头')
    $('aside').hidden = false
    statusText.textContent = '正在加载手势模型…'
    const { FilesetResolver, HandLandmarker, FaceLandmarker } =
      await import('./vendor/@mediapipe/tasks-vision/vision_bundle.mjs')
    if (token !== generation) return
    const [files, hand] = await Promise.all([
      filesFor(FilesetResolver),
      detector ? null : loadModel('hand'),
    ])
    if (token !== generation) return
    const model =
      detector ??
      (await HandLandmarker.createFromOptions(files, {
        baseOptions: {
          modelAssetBuffer: hand,
        },
        runningMode: 'VIDEO',
        numHands: 2,
      }))
    if (token !== generation) {
      if (model !== detector) model.close()
      return
    }
    detector = model
    app.ready(files, FaceLandmarker)
    track = createTracker()
    cameraLabel('关闭摄像头')
  } catch (e) {
    if (token !== generation) return
    if (stream && !video.paused) return previewOnly()
    stop()
    issue(e.name)
  }
}
onpagehide = stop
function detect(now) {
  lastFrame = video.currentTime
  lastDetect = now
  if (!track) {
    if (app.mode === 1) app.detect(video, [], now)
    return
  }
  const hands = detector.detectForVideo(video, now).landmarks
  const v = track(hands, now)
  if (app.mode) {
    statusText.textContent = hands.length ? '已识别手部' : '等待手掌入镜'
    app.detect(video, hands, now)
    lastPoint = null
    held = false
    return
  }
  if (app.swipe(hands, now)) select(idx + app.direction)
  statusText.textContent = !v
    ? '请将手掌放入画面'
    : v.heart
      ? '双手比心'
      : v.point
        ? '指尖流光'
        : v.scale
          ? '双手缩放'
          : '单手旋转'
  if (v?.heart && !held && !heart) love()
  held = v?.heart
  if (v && !paused) {
    if (v.burst) burst()
    if (!v.point && !v.heart && !heart) world?.hand(v)
  }
  if (v?.point) {
    let pt = [v.x * innerWidth, v.y * innerHeight]
    lines.push([now, lastPoint || pt, pt])
    lastPoint = pt
  } else lastPoint = null
}
document.addEventListener('visibilitychange', () => {
  dirty = true
  last = performance.now()
})
sky.addEventListener('webglcontextrestored', () => (dirty = true))
let last = performance.now()
function frame(now) {
  const interval = Math.max(0, (now - last) / 1000)
  const dt = Math.min(0.18, interval)
  last = now
  if (
    !$('dialog[open]') &&
    stream &&
    (track || app.mode === 1) &&
    video.readyState >= 2 &&
    now - lastDetect > 48 &&
    lastFrame !== video.currentTime
  ) {
    try {
      detect(now)
    } catch (e) {
      if (track) {
        app.reset()
        $('#intro').hidden = true
        previewOnly()
      } else {
        stop()
        message('手势识别已停止，请重新开启')
      }
    }
  }
  if (lines.length) {
    pen.clearRect(0, 0, innerWidth, innerHeight)
    lines = lines.filter(([t]) => now - t < 750)
    pen.shadowColor = '#7755ff'
    pen.shadowBlur = 15
    pen.lineCap = 'round'
    for (const [t, a, b] of lines) {
      let f = 1 - (now - t) / 750
      pen.lineWidth = 6 * f
      pen.strokeStyle = 'rgba(180,235,255,' + f + ')'
      pen.beginPath()
      pen.moveTo(...a)
      pen.lineTo(...b)
      pen.stroke()
    }
  }
  if (app.mode === 1 && !stream) app.preview(now)
  if (!app.mode) {
    const playing = !paused && !$('dialog[open]')
    if (playing && cycle.checked && !points.size && (elapsed += interval) >= 12)
      select(idx + 1)
    if (playing || dirty) world?.draw(playing ? dt : 0)
    dirty = false
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
