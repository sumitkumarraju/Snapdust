// Run from the repository root after installing Playwright and Chromium.
import { chromium } from 'playwright'
import { bundle } from '../scripts/extension.mjs'
import fs from 'node:fs/promises'
import path from 'node:path'
import http from 'node:http'
import assert from 'node:assert/strict'
const dir = path.resolve('dist/fixture')
await bundle(dir, true)
const manifest = JSON.parse(await fs.readFile(dir + '/manifest.json'))
manifest.content_scripts[0].js.unshift('enable.js')
await fs.writeFile(dir + '/manifest.json', JSON.stringify(manifest))
await fs.writeFile(
  dir + '/enable.js',
  'chrome.storage.local.set({enabled:true})',
)
const server = http.createServer((_, w) => {
  w.writeHead(200, { 'Content-Type': 'text/html' })
  w.end('<html><body>Test camera</body></html>')
})
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const context = await chromium.launchPersistentContext('', {
  channel: 'chromium',
  headless: true,
  args: [
    '--disable-extensions-except=' + dir,
    '--load-extension=' + dir,
    '--use-fake-device-for-media-stream',
    '--use-fake-ui-for-media-stream',
    '--enable-unsafe-swiftshader',
  ],
})
try {
  const p = await context.newPage()
  await p.goto('http://127.0.0.1:' + server.address().port)
  await p.reload()
  const result = await p.evaluate(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    })
    window.testStream = stream
    const [v] = stream.getVideoTracks()
    return [
      v.constructor.name,
      v.getSettings().width,
      stream.getAudioTracks().length,
    ]
  })
  assert.deepEqual(result, ['CanvasCaptureMediaStreamTrack', 960, 1])
  await p.keyboard.press('Shift+D')
  await p.waitForTimeout(2400)
  assert.ok(
    await p.evaluate(() => {
      const c = document.querySelector('canvas')
      const rgb = c.getContext('2d').getImageData(800, 30, 1, 1).data
      window.testStream.getTracks().forEach((t) => t.stop())
      return rgb[2] > 20 && !document.querySelector('canvas')
    }),
  )
  console.log('Simulated browser call passed')
} finally {
  await context.close()
  server.close()
}
