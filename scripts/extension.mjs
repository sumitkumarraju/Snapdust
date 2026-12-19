import fs from 'node:fs/promises'
export async function bundle(dir, testing = false) {
  await fs.cp('extension', dir, { recursive: true })
  await fs.cp('web/vendor', dir + '/vendor', { recursive: true })
  await fs.copyFile('web/engine.js', dir + '/engine.js')
  if (testing) {
    const path = dir + '/manifest.json',
      m = JSON.parse(await fs.readFile(path))
    for (const entry of [...m.content_scripts, ...m.web_accessible_resources])
      entry.matches = ['http://127.0.0.1/*']
    await fs.writeFile(path, JSON.stringify(m))
  }
}
