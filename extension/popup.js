const $ = (id) => document.getElementById(id)
chrome.storage.local.get(
  { enabled: false, scene: 0, snaps: false, sensitivity: 65 },
  (values) => {
    for (const [id, value] of Object.entries(values)) {
      const el = $(id),
        key =
          id === 'scene'
            ? 'selectedIndex'
            : id === 'sensitivity'
              ? 'value'
              : 'checked'
      el[key] = value
      el.onchange = () =>
        chrome.storage.local.set({
          [id]: key === 'value' ? Number(el.value) : el[key],
        })
    }
  },
)
async function query(toggle = false) {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  try {
    const result = await chrome.tabs.sendMessage(tab.id, { toggle })
    document.querySelector('output').textContent = result.active
      ? result.message
      : 'No active video · ' + result.message
  } catch {
    document.querySelector('output').textContent =
      'Open or reload WhatsApp Web or Meet.'
  }
}
$('toggle').onclick = () => query(true)
query()
