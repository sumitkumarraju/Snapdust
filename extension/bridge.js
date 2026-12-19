const defaults = { enabled: false, scene: 0, snaps: false, sensitivity: 65 }
const active = new Map()
let message = 'Waiting for a camera request'
const config = chrome.storage.local.get(defaults)
let settings
config.then((data) => (settings = data))
function report(e) {
  message = String(e.message || e).slice(0, 140)
  console.warn('Snapdust:', message)
}
document.addEventListener('sd-start', async (event) => {
  const host = event.target
  if (!(host instanceof HTMLDivElement) || active.has(host)) return
  const [video, canvas] = host.children
  if (
    !(video instanceof HTMLVideoElement) ||
    !(canvas instanceof HTMLCanvasElement)
  )
    return
  const send = (name) => host.dispatchEvent(new Event('sd-' + name))
  const state = { closed: false }
  active.set(host, state)
  host.addEventListener(
    'sd-stop',
    () => {
      state.closed = true
      state.studio?.stop()
      state.unlisten?.()
      active.delete(host)
    },
    { once: true },
  )
  try {
    await config
    if (!settings.enabled) {
      send('off')
      return
    }
    const engine = await import(chrome.runtime.getURL('engine.js'))
    await video.play()
    if (state.closed) return
    const studio = await engine.createStudio(canvas, video, {
      error: (e) => {
        report(e)
        send('error')
      },
      change: (h) => (message = h ? 'Hidden' : 'Visible'),
    })
    if (state.closed) {
      studio.stop()
      return
    }
    state.studio = studio
    studio.scene(settings.scene)
    message = 'Effects active'
    send('ready')
    if (settings.snaps) {
      if (!video.srcObject?.getAudioTracks().length) {
        message = 'Video only. Use Shift + D.'
        return
      }
      const off = await engine.listen(
        video.srcObject,
        () => studio.toggle(),
        () => settings.sensitivity / 100,
      )
      if (state.closed) off()
      else state.unlisten = off
    }
  } catch (e) {
    report(e)
    if (!state.studio) send('error')
  }
})
function toggle() {
  for (const { studio } of active.values()) studio?.toggle()
}
document.addEventListener(
  'keydown',
  (event) => {
    if (
      event.shiftKey &&
      event.code === 'KeyD' &&
      !event.repeat &&
      !event.target?.closest?.('input,textarea,[contenteditable=true]')
    )
      toggle()
  },
  true,
)
chrome.storage.onChanged.addListener(async (changes) => {
  await config
  for (const [key, change] of Object.entries(changes))
    settings[key] = change.newValue ?? defaults[key]
  for (const state of active.values()) {
    if (changes.scene) state.studio?.scene(settings.scene)
    if (changes.snaps && !settings.snaps) {
      state.unlisten?.()
      state.unlisten = null
    }
  }
})
chrome.runtime.onMessage.addListener((request, _, respond) => {
  if (request.toggle) toggle()
  respond({ message, active: active.size })
})
