// The site still requests permission through the browser. Only replace its video track.
;(() => {
  const devices = navigator.mediaDevices
  if (!devices?.getUserMedia) return
  const original = devices.getUserMedia.bind(devices)
  devices.getUserMedia = async function (constraints) {
    const raw = await original(constraints)
    const source = raw.getVideoTracks()[0]
    if (!source) return raw
    const host = document.createElement('div'),
      video = document.createElement('video'),
      canvas = document.createElement('canvas')
    host.hidden = true
    video.muted = true
    video.playsInline = true
    host.append(video, canvas)
    document.documentElement.append(host)
    video.srcObject = raw
    let timer
    const dispose = () => {
      clearTimeout(timer)
      host.dispatchEvent(new Event('sd-stop'))
      video.srcObject = null
      host.remove()
    }
    try {
      const mode = await new Promise((resolve, reject) => {
        timer = setTimeout(
          () => reject(Error('Snapdust initialization timed out')),
          20000,
        )
        host.addEventListener('sd-ready', () => resolve(true), { once: true })
        host.addEventListener('sd-off', () => resolve(false), { once: true })
        host.addEventListener(
          'sd-error',
          () =>
            reject(
              Error('Snapdust could not start. Check the extension popup.'),
            ),
          { once: true },
        )
        host.dispatchEvent(new Event('sd-start', { bubbles: true }))
      })
      clearTimeout(timer)
      if (!mode) {
        dispose()
        return raw
      }
      const output = canvas.captureStream(30).getVideoTracks()[0]
      const stop = output.stop.bind(output)
      let done = false
      function release() {
        if (done) return
        done = true
        source.stop()
        stop()
        dispose()
      }
      output.stop = release
      source.addEventListener('ended', release, { once: true })
      host.addEventListener('sd-error', release, { once: true })
      window.addEventListener('pagehide', release, { once: true })
      return new MediaStream([output, ...raw.getAudioTracks()])
    } catch (error) {
      dispose()
      raw.getTracks().forEach((t) => t.stop())
      throw error
    }
  }
})()
