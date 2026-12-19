import fs from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
const dest = 'web/vendor/'
await fs.mkdir(dest, { recursive: true })
const src = 'node_modules/@mediapipe/tasks-vision/'
for (const f of [
  'vision_bundle.mjs',
  'LICENSE',
  'NOTICE',
  'wasm/vision_wasm_module_internal.js',
  'wasm/vision_wasm_module_internal.wasm',
]) {
  await fs.copyFile(src + f, dest + f.split('/').pop())
}
const model = dest + 'landscape.tflite'
const url =
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter_landscape/float16/1/selfie_segmenter_landscape.tflite'
const valid = async () =>
  createHash('sha256')
    .update(await fs.readFile(model).catch(() => Buffer.alloc(0)))
    .digest('hex') ===
  '490e9ea734313e0de10fa0cd9e3c6133e36ea4db2b7a49bde9ef019f72796b8e'
if (!(await valid()))
  execFileSync('curl', ['-fLsS', '--retry', '3', url, '-o', model])
if (!(await valid())) throw Error('Model checksum mismatch')
