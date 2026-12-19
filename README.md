# ✦ Snapdust

Turn a finger snap into a disappearing act. Snapdust cuts you out of the live camera picture, scatters your silhouette into particles, and keeps the scene moving behind you. Snap again to return.

[Download the apps](https://github.com/sumitkumarraju/Snapdust/releases/latest) · [Install for calls](#use-in-a-browser-call) · [Build from source](#build-from-source) · [Report an issue](https://github.com/sumitkumarraju/Snapdust/issues)

![Snapdust studio with an astronaut, a flying saucer and a floating cow](docs/studio.png)

## Choose how to use it

| Goal | Install | What happens |
| --- | --- | --- |
| Preview effects and save clips | Studio for Mac or Windows | Opens a private local page in your default browser. Choose an animated scene or a local video. |
| Try effects on a web call | Chrome or Edge extension | Processes the camera inside the call tab. The studio can stay closed. |
| Send video to a native calling app | Unsupported | Snapdust does not install a virtual webcam. WhatsApp Desktop, FaceTime, and native Zoom are outside this release. |

**No OBS, camera driver, cloud inference, or API key required.** The extension is experimental. Its supported page list is limited to WhatsApp Web and Google Meet. A simulated call passed in Chromium. Live service compatibility is unverified. Test your self-view before relying on it.

## Downloads

Choose **one** studio archive for your machine. For calls, use the extension archive on either platform.

| Platform | Download |
| --- | --- |
| macOS, Apple M-series | [Snapdust for Apple Silicon](https://github.com/sumitkumarraju/Snapdust/releases/latest/download/Snapdust-Mac-Apple-Silicon.zip) |
| macOS, Intel | [Snapdust for Intel](https://github.com/sumitkumarraju/Snapdust/releases/latest/download/Snapdust-Mac-Intel.zip) |
| Windows 11, Intel or AMD | [Snapdust for Windows x64](https://github.com/sumitkumarraju/Snapdust/releases/latest/download/Snapdust-Windows-x64.zip) |
| Windows 11, ARM processors | [Snapdust for Windows ARM64](https://github.com/sumitkumarraju/Snapdust/releases/latest/download/Snapdust-Windows-arm64.zip) |
| Chrome / Edge desktop | [Snapdust for calls](https://github.com/sumitkumarraju/Snapdust/releases/latest/download/Snapdust-Extension.zip) |
| Integrity | [SHA-256 checksums](https://github.com/sumitkumarraju/Snapdust/releases/latest/download/SHA256SUMS.txt) |

The binaries are community builds. The Mac apps are ad hoc signed and have no Apple notarization. Windows executables have no publisher signature. Verify your download against the checksums before opening. If local policy blocks it, build from source or consult your administrator. Keep your system security protections enabled.

## Install the studio

Use a current Chrome or Edge with WebAssembly, WebGL 2, and camera access. The studio uses your default browser. You can also copy the local address into Chrome or Edge while the launcher is running. Keep that address private.

### macOS

1. Choose **Apple menu → About This Mac**. An M-series chip means Apple Silicon. A processor labeled Intel means Intel.
2. Download the matching ZIP and double-click it in Finder. Drag **Snapdust.app** into Applications.
3. Open Snapdust. If macOS blocks the unnotarized build, review [Apple's guidance](https://support.apple.com/en-us/102445) or use the source build below.
4. In the browser, click **Start camera** and allow access. If needed, enable your browser under **System Settings → Privacy & Security → Camera** and **Microphone**. Reload the page.
5. Select your physical front camera in your browser settings if another camera appears.

### Windows

1. Look under **Settings → System → About → System type**. Choose x64 or ARM64.
2. Download the matching ZIP, right-click it, and choose **Extract All**. Keep the folder in a writable location.
3. Run **Snapdust.exe**. The studio opens in the default browser.
4. Click **Start camera** and allow camera access. If blocked, check **Settings → Privacy & security → Camera** and **Microphone**, including access for desktop apps.
5. Choose the built-in camera in the browser if a different input appears.

### First run

1. The astronaut demo works without permissions. Press **Turn to dust** or **Shift + D**. Wait for the animation to finish, then press again.
2. Click **Start camera** to replace the astronaut with your own live silhouette. Use even lighting and keep your face and shoulders in the frame.
3. Pick **Night shift**, **Pizza cats**, or **Reef**. **Your video** plays a local, muted loop. Use a landscape MP4 or WebM your browser can decode.
4. Click **Enable snaps** and grant microphone access. Snap near the microphone. Leave at least 2.4 seconds between snaps. Increase sensitivity for missed snaps and lower it for accidental triggers. Headphones can help.
5. Click **Record clip** and then **Stop & save** to download a silent WebM. Stop before closing the tab. Recording and custom video backgrounds are studio features.
6. **Stop camera** returns to demo mode. Click **Snaps on** to turn off microphone detection separately. Close the studio tab to release both. The local launcher exits after about three minutes without a heartbeat.

## Use in a browser call

The extension works independently of the desktop download. It wraps the site's normal camera request and supplies a processed canvas track. No extra camera named Snapdust appears in system settings.

1. Extract **Snapdust-Extension.zip** into a permanent folder.
2. Open `chrome://extensions` or `edge://extensions`. Turn on **Developer mode**, choose **Load unpacked**, and select the folder containing **manifest.json**. Inspect the source first. This is an unpacked release outside the extension stores.
3. Pin the extension. Open [Google Meet](https://meet.google.com/) or [WhatsApp Web](https://web.whatsapp.com/). Sign in or link your device if needed.
4. Open the Snapdust popup. Enable **Effects on both call sites** and choose a scene. Optionally enable **Detect snaps from call mic**. These settings are shared across the two sites.
5. Reload the site **before joining**. Reloading a live call disconnects it. Allow the site's usual camera and microphone permissions. Select your **physical webcam** and disable the site's own effects.
6. Check the self-view. In Meet, use the preview before joining. For WhatsApp Web, use an agreed test call if the web calling feature is available on your account. The popup shows the processing status for the active tab.
7. Press **Shift + D** with the call tab focused outside a text field, or click **Vanish / return** in the popup. For audio triggers the site must request microphone and video together. Muting or noise suppression can prevent detection. The shortcut works without the microphone.
8. To return to normal video, finish the call, disable effects, then reload the page. Close the tab to release any remaining capture tracks.

### Limits and troubleshooting

| Symptom | Try this |
| --- | --- |
| Camera is black or unavailable | Close other camera apps and the standalone studio. Select the physical camera instead of an old virtual camera. Recheck site permissions and reload before calling. |
| Normal video appears without effects | Confirm the extension is enabled and the address matches one of the two sites. Reload before starting video. Sites may capture from another frame or replace tracks. |
| Web calling is missing | Check your account and browser. The extension cannot add a missing call feature. |
| Camera works but snaps do not | Use the button or shortcut. The detector looks for a sharp sound followed by a rapid decay. Claps and keyboard clicks can also trigger it. It does not track hand gestures. |
| Motion is slow | Keep the tab visible, use hardware acceleration, close extra video tabs, and try a built-in scene. Background tabs may be throttled. |
| Browser lost the studio page | Reopen the launcher to start a fresh loopback address. |
| Clip will not play | Use a WebM-capable browser or player. Clips contain no microphone audio. |

Do not rely on this effect to hide sensitive surroundings. Segmentation can miss edges or show people behind you. Sites still have their normal camera permissions. Use the site's camera-off control when privacy matters.

## Privacy and removal

Studio serves embedded files on a random **127.0.0.1** port under a random path. Local frames and microphone samples are processed in the browser. The launcher serves static assets and a heartbeat. It receives no video or audio. Snapdust has no analytics. Calls still send media through the site you choose.

The extension runs content scripts on two origins and stores toggles, sensitivity and the scene locally. Its page script and isolated renderer share media elements in the page DOM. The call site is inside the trust boundary and can access the original media. The extension does not request a separate microphone stream.

To uninstall, close the studio and delete the app or extracted folder. Remove the extension in the browser's extensions page, then delete its extracted folder. Revoke site permissions in your browser if desired. Saved recordings remain in Downloads until you delete them.

## Build from source

Install Go 1.26, Node.js 24 or newer, npm, Git and curl. Run in a terminal on macOS or Windows.

```sh
git clone https://github.com/sumitkumarraju/Snapdust.git
cd Snapdust
npm ci
npm run prepare-assets
npm test
go run .
```

The asset script copies the locked MediaPipe package and downloads a checksum-pinned model. Once built, the studio processes locally without a network connection. To build one native launcher, run `go build -o Snapdust.exe .` on Windows or `go build -o Snapdust .` on Mac.

Build just the unpacked extension after preparing assets with the following command.

```sh
node --input-type=module -e "import {bundle} from './scripts/extension.mjs'; await bundle('dist/Snapdust-Extension')"
```

Run the browser integration test with fake devices in an isolated profile.

```sh
npx playwright install chromium
node tests/browser.mjs
```

On macOS with Xcode command line tools and zip installed, `npm run build` produces all four platform ZIPs, the browser extension and checksums in `dist/`. The macOS packaging step uses codesign. GitHub Actions checks the launcher on macOS and Windows. Hardware testing is separate from CI.

## Contribute

Include your OS, browser version, selected camera, and whether the demo and shortcut work. Use the astronaut demo for screenshots. Please keep private call footage, contact names, logs with personal data, and credentials out of issues.

[MIT license](LICENSE) · [Third-party notices](THIRD_PARTY.md)
