const W = 960,
  H = 540
function layer(w = W, h = H) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return c.getContext('2d', { willReadFrequently: true })
}
let loading
async function segmenter() {
  const [{ ImageSegmenter }, { default: factory }] = await Promise.all([
    import('./vendor/vision_bundle.mjs'),
    import('./vendor/vision_wasm_module_internal.js'),
  ])
  globalThis.ModuleFactory = factory
  const file = (name) => new URL('./vendor/' + name, import.meta.url).href
  return ImageSegmenter.createFromOptions(
    {
      wasmLoaderPath: '',
      wasmBinaryPath: file('vision_wasm_module_internal.wasm'),
    },
    {
      baseOptions: { modelAssetPath: file('landscape.tflite') },
      runningMode: 'IMAGE',
      outputCategoryMask: false,
      outputConfidenceMasks: true,
    },
  )
}
export class Detector {
  floor = 0.003
  next = 0
  sample(rms, peak, edge, time, sensitivity) {
    const base = this.floor
    this.floor = 0.94 * base + 0.06 * rms
    if (time < this.next) return false
    if (this.pending) {
      const { at, level } = this.pending
      if (time - at < 24) return false
      this.pending = null
      if (time - at < 110 && rms < level * 0.54) {
        this.next = time + 2350
        return true
      }
    } else if (
      rms > base * (6 - 3.8 * sensitivity) &&
      peak > 0.16 - 0.145 * sensitivity &&
      edge > 0.075
    ) {
      this.pending = { at: time, level: rms }
    }
    return false
  }
}
export async function listen(stream, onSnap, sensitivity) {
  const ac = new AudioContext(),
    detector = new Detector()
  try {
    const analyser = ac.createAnalyser()
    analyser.fftSize = 1024
    ac.createMediaStreamSource(stream).connect(analyser)
    await ac.resume()
    const buf = new Float32Array(analyser.fftSize)
    const id = setInterval(() => {
      analyser.getFloatTimeDomainData(buf)
      let energy = 0,
        peak = 0,
        edge = 0,
        last = 0
      for (const x of buf) {
        energy += x * x
        peak = Math.max(peak, Math.abs(x))
        edge += (x - last) ** 2
        last = x
      }
      if (
        detector.sample(
          Math.sqrt(energy / buf.length),
          peak,
          edge / (energy + 1e-9),
          performance.now(),
          sensitivity(),
        )
      )
        onSnap()
    }, 10)
    return () => {
      clearInterval(id)
      ac.close()
    }
  } catch (e) {
    ac.close()
    throw e
  }
}
function cover(c, v) {
  const w = v.videoWidth,
    h = v.videoHeight
  if (!w || !h) return
  const s = Math.max(W / w, H / h)
  c.drawImage(v, (W - w * s) / 2, (H - h * s) / 2, w * s, h * s)
}
function backdrop(c, scene, t, movie) {
  const [a, b] = [
    ['#070e2d', '#674783'],
    ['#ffe9c9', '#fd8c75'],
    ['#06617e', '#061728'],
  ][scene] || ['#191922', '#212832']
  const g = c.createLinearGradient(0, 0, 0, H)
  g.addColorStop(0, a)
  g.addColorStop(1, b)
  c.fillStyle = g
  c.fillRect(0, 0, W, H)
  function emoji(str, x, y, size, angle = 0) {
    c.save()
    c.fillStyle = '#fff'
    c.translate(x, y)
    c.rotate(angle)
    c.font = size + 'px "Apple Color Emoji","Segoe UI Emoji",sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(str, 0, 0)
    c.restore()
  }
  if (scene === 3 && movie?.readyState >= 2) {
    cover(c, movie)
    return
  }
  if (scene === 1 || scene === 2) {
    for (let i = 0; i < 23; i++) {
      if (scene === 1)
        emoji(
          i % 4 ? '🐈' : '🍕',
          ((173 * i + t * (42 + (i % 5) * 14)) % 1200) - 120,
          50 + (i % 6) * 89 + 19 * Math.sin(t * 2 + i),
          78 + (i % 3) * 12,
          0.35 * Math.sin(t + i),
        )
      else
        emoji(
          i % 4 ? '🫧' : '🐡',
          ((i * 301) % W) + 30 * Math.sin(t + i),
          640 - ((t * (24 + (i % 4) * 17) + 83 * i) % 760),
          i % 4 ? 53 : 102,
          0.25 * Math.cos(t + i),
        )
    }
    return
  }
  for (let i = 0; i < 130; i++) {
    c.fillStyle =
      'rgba(255,255,255,' + (0.54 + 0.35 * Math.sin(i + t * 2)) + ')'
    c.fillRect((i * 239) % W, (i * i * 13) % 452, 2, 2)
  }
  emoji('🌕', 818, 115, 111)
  for (let i = 0; i < 7; i++) {
    c.fillStyle = i % 2 ? '#191d40' : '#23254f'
    c.beginPath()
    c.ellipse(i * 176, 550, 214, 75 + (i % 3) * 19, 0, 0, 7)
    c.fill()
  }
  const x = 166 + 57 * Math.sin(t * 0.84),
    y = 105 + 18 * Math.cos(t * 1.8)
  c.fillStyle = '#88ffdf36'
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(x - 97, 493)
  c.lineTo(x + 97, 493)
  c.fill()
  emoji('🐄', x, 325 + 108 * Math.sin(t * 1.45), 109, 0.32 * Math.sin(t * 2))
  emoji('🛸', x, y, 173, 0.1 * Math.sin(t * 3))
  emoji('🌵', 861, 467, 119)
}
function scatter(c, photo, time) {
  const image = c.createImageData(W, H),
    out = new Uint32Array(image.data.buffer)
  let seed = 521
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let y = 0; y < H; y += 3)
    for (let x = 0; x < W; x += 3) {
      const index = y * W + x,
        age = time - (0.83 * y) / H - 0.26 * (1 - x / W) - 0.18 * random()
      const speed = random(),
        wind = random(),
        fraction = age / (0.55 + 0.34 * random())
      if (age <= 0) {
        for (let j = 0; j < 3; j++)
          for (let k = 0; k < 3; k++)
            out[index + j * W + k] = photo[index + j * W + k]
        continue
      }
      const px = photo[index + W + 1]
      if (!px || fraction >= 1) continue
      const a = Math.round(
        x +
          age * (78 + 425 * speed) +
          fraction * 50 * Math.sin(age * 8 + wind * 14),
      )
      const b = Math.round(
        y -
          age * (30 + 325 * wind) +
          fraction * 57 * Math.cos(speed * 13 + age * 5),
      )
      if (a < 0 || a >= W - 2 || b < 0 || b >= H - 2) continue
      const n = fraction < 0.24 ? 3 : fraction < 0.66 ? 2 : 1
      for (let j = 0; j < n; j++)
        for (let k = 0; k < n; k++) out[(b + j) * W + a + k] = px
    }
  c.putImageData(image, 0, 0)
}
export async function createStudio(canvas, video, options = {}) {
  const ai = video
    ? await (loading ??= segmenter().catch((e) => {
        loading = null
        throw e
      }))
    : null
  canvas.width = W
  canvas.height = H
  const out = canvas.getContext('2d', { alpha: false }),
    input = layer(),
    fg = layer(),
    dust = layer(),
    small = layer(256, 144)
  let scene = 0,
    movie,
    photo,
    hidden = false,
    started = -Infinity,
    last = -Infinity,
    stopped = false,
    timer
  function updatePerson() {
    fg.clearRect(0, 0, W, H)
    if (!video) {
      fg.font = '394px "Apple Color Emoji","Segoe UI Emoji",sans-serif'
      fg.textAlign = 'center'
      fg.fillText('👨‍🚀', 480, 506)
      return
    }
    cover(input, video)
    ai.segment(input.canvas, (result) => {
      const mask = result.confidenceMasks[0],
        v = mask.getAsFloat32Array()
      if (
        small.canvas.width !== mask.width ||
        small.canvas.height !== mask.height
      ) {
        small.canvas.width = mask.width
        small.canvas.height = mask.height
      }
      const pixels = small.createImageData(mask.width, mask.height)
      for (let i = 0; i < v.length; i++)
        pixels.data[i * 4 + 3] = (v[i] - 0.28) * 560
      small.putImageData(pixels, 0, 0)
      fg.drawImage(small.canvas, 0, 0, W, H)
      fg.globalCompositeOperation = 'source-in'
      fg.drawImage(input.canvas, 0, 0)
      fg.globalCompositeOperation = 'source-over'
    })
  }
  function draw() {
    const now = performance.now(),
      elapsed = (now - started) / 1000
    if (elapsed >= 2.2 && !hidden && now - last > 42) {
      updatePerson()
      last = now
    }
    backdrop(out, scene, now / 1000, movie)
    if (elapsed < 2.2) {
      scatter(dust, photo, hidden ? elapsed : 2.2 - elapsed)
      out.drawImage(dust.canvas, 0, 0)
    } else if (!hidden) out.drawImage(fg.canvas, 0, 0)
  }
  function run() {
    if (stopped) return
    try {
      draw()
    } catch (e) {
      clearInterval(timer)
      out.fillStyle = '#12121c'
      out.fillRect(0, 0, W, H)
      options.error?.(e)
    }
  }
  draw()
  timer = setInterval(run, 33)
  return {
    scene(n, v) {
      scene = n
      movie = v
    },
    toggle() {
      if (performance.now() - started < 2250 || stopped) return
      updatePerson()
      photo = new Uint32Array(fg.getImageData(0, 0, W, H).data.buffer)
      started = performance.now()
      hidden = !hidden
      options.change?.(hidden)
    },
    stop() {
      stopped = true
      clearInterval(timer)
      photo = null
    },
  }
}
