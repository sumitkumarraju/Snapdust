import { execFileSync as run } from 'node:child_process'
import fs from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { bundle } from './extension.mjs'
import './assets.mjs'
const root = 'dist/'
await fs.mkdir(root, { recursive: true })
const checks = []
async function zip(name) {
  const folder = root + name
  for (const f of ['LICENSE', 'README.md', 'THIRD_PARTY.md'])
    await fs.copyFile(f, folder + '/' + f)
  const file = name + '.zip'
  await fs.rm(root + file, { force: true })
  run('zip', ['-qr', file, name], { cwd: root })
  checks.push(
    createHash('sha256')
      .update(await fs.readFile(root + file))
      .digest('hex') +
      '  ' +
      file,
  )
}
const ext = 'Snapdust-Extension'
await bundle(root + ext)
await zip(ext)
for (const [os, arch, name] of [
  ['darwin', 'arm64', 'Mac-Apple-Silicon'],
  ['darwin', 'amd64', 'Mac-Intel'],
  ['windows', 'amd64', 'Windows-x64'],
  ['windows', 'arm64', 'Windows-arm64'],
]) {
  const dir = 'Snapdust-' + name,
    mac = os === 'darwin',
    folder = root + dir
  const path = mac ? folder + '/Snapdust.app/Contents/MacOS' : folder
  await fs.mkdir(path, { recursive: true })
  const binary = path + (mac ? '/Snapdust' : '/Snapdust.exe')
  run(
    'go',
    [
      'build',
      '-trimpath',
      '-buildvcs=false',
      '-ldflags',
      mac ? '-s -w' : '-s -w -H=windowsgui',
      '-o',
      binary,
      '.',
    ],
    { env: { ...process.env, GOOS: os, GOARCH: arch, CGO_ENABLED: '0' } },
  )
  if (mac) {
    const app = folder + '/Snapdust.app'
    await fs.writeFile(
      app + '/Contents/Info.plist',
      '<plist version="1.0"><dict><key>CFBundleName</key><string>Snapdust</string><key>CFBundleIdentifier</key><string>io.github.sumitkumarraju.snapdust</string><key>CFBundleExecutable</key><string>Snapdust</string><key>CFBundlePackageType</key><string>APPL</string><key>CFBundleVersion</key><string>1</string><key>CFBundleShortVersionString</key><string>0.1.0</string><key>LSUIElement</key><true/></dict></plist>',
    )
    run('codesign', ['--force', '--sign', '-', app])
    run('codesign', ['--verify', '--strict', app])
  }
  await fs.mkdir(folder + '/notices', { recursive: true })
  for (const f of ['LICENSE', 'NOTICE'])
    await fs.copyFile('web/vendor/' + f, folder + '/notices/' + f)
  await fs.copyFile('scripts/Go-LICENSE', folder + '/notices/Go-LICENSE')
  await zip(dir)
  console.log('Packaged ' + dir)
}
await fs.writeFile(root + 'SHA256SUMS.txt', checks.join('\n') + '\n')
