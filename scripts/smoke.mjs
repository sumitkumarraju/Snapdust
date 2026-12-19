import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'
const proc = spawn(process.argv[2], [], {
  env: { ...process.env, SNAPDUST_NO_OPEN: '1' },
  stdio: ['ignore', 'pipe', 'inherit'],
})
const timeout = setTimeout(() => {
  proc.kill()
  process.exit(1)
}, 20000)
try {
  const url = await new Promise((resolve, reject) => {
    proc.once('error', reject)
    proc.stdout.once('data', (b) => resolve(b.toString().trim()))
  })
  assert.match(url, /^http:\/\/127\.0\.0\.1:\d+\/[a-f0-9]{32}\/$/)
  assert.match(await (await fetch(url)).text(), /Start camera/)
  assert.equal((await fetch(new URL('/', url))).status, 404)
  const model = await fetch(url + 'vendor/landscape.tflite')
  assert.equal((await model.arrayBuffer()).byteLength, 250177)
  console.log('Studio startup and model OK')
} finally {
  clearTimeout(timeout)
  proc.kill()
}
