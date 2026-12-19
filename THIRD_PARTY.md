# Third-party components

The MIT license covers the original Snapdust code. Release archives include the following components under their own terms.

- [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) 1.5.0, Google and contributors. See the included Apache 2.0 LICENSE and NOTICE in vendor or notices.
- [Selfie Segmenter landscape](https://ai.google.dev/edge/mediapipe/solutions/vision/image_segmenter/index#selfie_segmenter), Google MediaPipe. The unmodified float16 v1 model comes from [Google's model storage](https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter_landscape/float16/1/selfie_segmenter_landscape.tflite). The build verifies its SHA-256 in scripts/assets.mjs.
- Studio launchers use the Go standard library. The Go license is included in notices.

Emoji are rendered using the operating system's fonts. No font files or movie footage are distributed.
