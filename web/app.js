import { createStudio, listen } from './engine.js'
const $ = (sel) => document.querySelector(sel),
  canvas = $('canvas'),
  cam = $('#camera'),
  snap = $('#snap'),
  dust = $('#dust'),
  record = $('#record')
const say = (text) => ($('output').textContent = text)
const fail = (e) => say(e.message || String(e))
const stop = (s) => s?.getTracks().forEach((t) => t.stop())
function movieElement() {
  const v = document.createElement('video')
  v.muted = true
  v.playsInline = true
  v.loop = true
  return v
}
let camera,
  mic,
  listener,
  studio,
  scene = 0,
  movie,
  recorder
function changed(hidden) {
  dust.textContent = hidden ? 'Reappear' : 'Turn to dust'
  say(
    hidden
      ? 'Disappearing · Snap again to return'
      : 'Returning · Camera effect reset',
  )
  dust.disabled = true
  setTimeout(() => (dust.disabled = false), 2250)
}
async function switchTo(v) {
  const next = await createStudio(canvas, v, { change: changed, error: fail })
  studio?.stop()
  studio = next
  studio.scene(scene, movie)
  dust.textContent = 'Turn to dust'
}
await switchTo(null)
cam.onclick = async () => {
  cam.disabled = true
  try {
    if (camera) {
      stop(camera)
      camera = null
      await switchTo(null)
      cam.textContent = 'Start camera'
      $('#badge').textContent = 'Demo'
      say('Camera off.')
      return
    }
    say('Opening your camera…')
    const devices = await navigator.mediaDevices.enumerateDevices()
    const front = devices.find(
      (d) =>
        d.kind === 'videoinput' &&
        /macbook|built.in|integrated|facetime|front/i.test(d.label),
    )
    camera = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        facingMode: 'user',
        ...(front ? { deviceId: { ideal: front.deviceId } } : {}),
      },
    })
    const v = movieElement()
    v.srcObject = camera
    await v.play()
    await switchTo(v)
    cam.textContent = 'Stop camera'
    $('#badge').textContent = 'Camera on'
    say(camera.getVideoTracks()[0].label)
  } catch (e) {
    stop(camera)
    camera = null
    fail(e)
  } finally {
    cam.disabled = false
  }
}
function stopMic() {
  listener?.()
  listener = null
  stop(mic)
  mic = null
  snap.textContent = 'Enable snaps'
  snap.setAttribute('aria-pressed', 'false')
}
snap.onclick = async () => {
  snap.disabled = true
  try {
    if (mic) {
      stopMic()
      say('Microphone off.')
      return
    }
    mic = await navigator.mediaDevices.getUserMedia({
      audio: { noiseSuppression: false, autoGainControl: false },
    })
    listener = await listen(
      mic,
      () => studio.toggle(),
      () => $('#level').value / 100,
    )
    snap.textContent = 'Snaps on'
    snap.setAttribute('aria-pressed', 'true')
    say('Listening for a sharp snap. Allow 2.4 seconds between snaps.')
  } catch (e) {
    stopMic()
    fail(e)
  } finally {
    snap.disabled = false
  }
}
dust.onclick = () => studio.toggle()
window.addEventListener('keydown', (e) => {
  if (e.shiftKey && e.code === 'KeyD' && !e.repeat) studio.toggle()
})
const buttons = [...document.querySelectorAll('nav button')]
function select(n, v) {
  if (movie) {
    movie.pause()
    URL.revokeObjectURL(movie.src)
  }
  scene = n
  movie = v
  studio.scene(scene, v)
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)))
}
buttons.forEach(
  (b, i) => (b.onclick = () => (i === 3 ? $('#file').click() : select(i))),
)
$('#file').onchange = async (e) => {
  const file = e.target.files[0]
  if (!file) return
  const v = movieElement()
  v.src = URL.createObjectURL(file)
  try {
    await v.play()
    select(3, v)
    say('Looping ' + file.name)
  } catch (err) {
    URL.revokeObjectURL(v.src)
    fail(err)
  }
  e.target.value = ''
}
record.onclick = () => {
  if (recorder?.state === 'recording') {
    recorder.stop()
    return
  }
  try {
    const stream = canvas.captureStream(30),
      parts = []
    recorder = new MediaRecorder(stream, { mimeType: 'video/webm' })
    recorder.ondataavailable = (e) => parts.push(e.data)
    recorder.onstop = () => {
      stop(stream)
      const link = document.createElement('a')
      link.href = URL.createObjectURL(new Blob(parts, { type: 'video/webm' }))
      link.download = 'Snapdust-' + Date.now() + '.webm'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 30000)
      record.textContent = 'Record clip'
      say('Silent video saved to downloads.')
    }
    recorder.start(1000)
    record.textContent = 'Stop & save'
    say('Recording video only. Stop to save.')
  } catch (e) {
    fail(e)
  }
}
window.addEventListener('pagehide', () => {
  stopMic()
  stop(camera)
  studio.stop()
})
setInterval(() => fetch('./alive').catch(() => {}), 30000)
