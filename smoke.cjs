const assert = require('node:assert/strict')
const { chromium } = require('playwright')
;(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH,
    args: [
      '--enable-unsafe-swiftshader',
      '--use-angle=swiftshader',
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
    ],
  })
  try {
    const p = await browser.newPage({
      viewport: { width: 1280, height: 760 },
      hasTouch: true,
      reducedMotion: 'reduce',
    })
    p.setDefaultTimeout(15000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.route('https://**/*', (r) => r.abort())
    await p.route('**/wasm/*', (r) => r.abort())
    await p.goto(process.env.APP_URL || 'http://127.0.0.1:8080/')
    await p.waitForSelector('nav .selected')
    const click = (s) => p.locator(s).click()
    await click('#tune')
    await p.fill('#speed', '2')
    await p.fill('#light', '60')
    await p.check('#cycle')
    assert.equal(await p.textContent('output[for=light]'), '60%')
    await click('#defaults')
    assert.equal(await p.inputValue('#speed'), '1')
    assert(!(await p.isChecked('#cycle')))
    await p.keyboard.press('Escape')
    await click('#next')
    assert.equal(await p.textContent('section h1'), '土星')
    await p.keyboard.press('h')
    assert.equal(await p.locator('nav .selected').count(), 0)
    await click('#prev')
    await click('#reset')
    async function download(s) {
      const [d] = await Promise.all([p.waitForEvent('download'), click(s)])
      assert.match(d.suggestedFilename(), /\.png$/)
      assert.equal(await d.failure(), null)
    }
    await download('#snapshot')
    for (const [width, height] of [
      [320, 568],
      [375, 750],
      [667, 375],
      [844, 390],
      [800, 600],
      [810, 1080],
      [1024, 768],
      [1280, 760],
    ]) {
      await p.setViewportSize({ width, height })
      await p.waitForTimeout(300)
      const overlaps = await p.evaluate(() => {
        const buttons = [
          ...document.querySelectorAll(
            'header button,nav button,.row button,.brand',
          ),
        ].filter((b) => b.offsetWidth)
        return buttons
          .filter((b, i) => {
            const r = b.getBoundingClientRect()
            return (
              r.left < 0 ||
              r.right > innerWidth ||
              r.bottom > innerHeight ||
              buttons.slice(i + 1).some((other) => {
                const t = other.getBoundingClientRect()
                return (
                  t.left < r.right - 1 &&
                  t.right > r.left + 1 &&
                  t.top < r.bottom - 1 &&
                  t.bottom > r.top + 1
                )
              })
            )
          })
          .map((b) => b.id || b.textContent)
      })
      assert.deepEqual(overlaps, [], String(width) + ' ' + overlaps)
    }
    console.log('Scenes, PNG and layout passed')
    await click('#tabs button:nth-child(3)')
    await p.mouse.move(300, 300)
    await p.mouse.down()
    await p.mouse.move(550, 300, { steps: 10 })
    await p.mouse.up()
    const painted = () =>
      p.evaluate(
        () =>
          document
            .querySelector('#surface')
            .getContext('2d')
            .getImageData(400, 300, 1, 1).data[3] > 0,
      )
    assert(await painted())
    await click('#clear')
    assert(!(await painted()))
    await click('#undo')
    assert(await painted())
    await click('#redo')
    assert(!(await painted()))
    await p.keyboard.press('Control+z')
    assert(await painted())
    await download('#save')
    await click('#clear')
    await click('#radial')
    await p.mouse.move(640, 380)
    await p.mouse.down()
    await p.mouse.move(740, 380)
    await p.mouse.up()
    const copies = () =>
      p.evaluate(() => {
        const ctx = document.querySelector('#surface').getContext('2d')
        return Array.from(
          { length: 6 },
          (_, i) =>
            ctx.getImageData(
              640 + 60 * Math.cos((i * Math.PI) / 3),
              380 + 60 * Math.sin((i * Math.PI) / 3),
              1,
              1,
            ).data[3] > 0,
        ).filter(Boolean).length
      })
    assert.equal(await copies(), 6)
    await click('#undo')
    assert.equal(await copies(), 0)
    await click('#redo')
    assert.equal(await copies(), 6)
    console.log('Drawing passed')
    await click('#tabs button:nth-child(2)')
    await click('#demo')
    await click('#arClear')
    for (const effect of await p.locator('[data-fx]').all())
      await effect.click()
    await p.waitForTimeout(180)
    assert.equal(await p.locator('[data-fx].on').count(), 9)
    assert(await p.evaluate(() => !document.querySelector('video').srcObject))
    await click('#exitDemo')
    console.log('Nine-effect preview passed')
    await click('#start')
    await p.waitForFunction(() =>
      document.querySelector('#note').textContent.includes('仅预览'),
    )
    await click('#mirror .bar:first-of-type button:last-child')
    await click('#camera')
    assert(await p.isVisible('#intro'))
    await p.evaluate(() => {
      navigator.mediaDevices.getUserMedia = async () => {
        throw new DOMException('Denied', 'NotAllowedError')
      }
    })
    await click('#start')
    await p.waitForFunction(
      () =>
        document.querySelector('#access').open &&
        document.querySelector('#reason').textContent.includes('权限'),
    )
    assert(await p.isVisible('#intro'))
    await click('#dismiss')
    await click('#tabs button:first-child')
    await p.emulateMedia({ reducedMotion: 'no-preference' })
    await click('#pause')
    await p.keyboard.press('ArrowRight')
    await p.keyboard.press('ArrowRight')
    await p.keyboard.press('ArrowRight')
    assert.equal(await p.textContent('section h1'), '黑洞')
    await p.waitForTimeout(1600)
    await click('#pause')
    const frame = () => p.locator('#sky').screenshot()
    const frozen = await frame()
    await p.waitForTimeout(250)
    assert(frozen.equals(await frame()))
    await click('#pause')
    await p.waitForTimeout(300)
    assert(!frozen.equals(await frame()))
    assert.deepEqual(errors, [])
    console.log('Camera fallback and permission passed')
  } finally {
    await browser.close()
  }
})()
