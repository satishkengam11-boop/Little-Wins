// Finds hands in a picture. Everything runs on this phone or computer: no frame ever leaves it.
// Uses Google's MediaPipe Hand Landmarker (Apache-2.0, see LICENSE.txt), version 0.10.35.
import { HandLandmarker } from './vision.js';
import engine from './engine.js';

// The engine and its hand model, gzipped so the first visit stays small on any host. The numbers are sizes in bytes.
const FILES = { 'engine.bin': 3277451, 'hands.bin': 5817958 };

async function download(onProgress) {
  const total = Object.values(FILES).reduce((a, b) => a + b);
  let got = 0;
  return Promise.all(
    Object.keys(FILES).map(async (name) => {
      const res = await fetch(new URL(name, import.meta.url));
      if (!res.ok) throw new Error(name + ' ' + res.status);
      const parts = [],
        reader = res.body.getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        got += value.length;
        onProgress(Math.min(1, got / total));
      }
      let data = new Blob(parts);
      const [a, b] = new Uint8Array(await data.slice(0, 2).arrayBuffer());
      // still gzipped, unless the host already unpacked it on the way
      if (a === 0x1f && b === 0x8b) data = new Response(data.stream().pipeThrough(new DecompressionStream('gzip')));
      return new Uint8Array(await data.arrayBuffer());
    }),
  );
}

export async function createFinder(canvas, onProgress = () => {}) {
  const [wasm, model] = await download(onProgress);
  globalThis.ModuleFactory = engine;
  globalThis.Module = { wasmBinary: wasm };
  const hands = await HandLandmarker.createFromOptions(
    { wasmLoaderPath: '', wasmBinaryPath: 'engine.wasm' },
    {
      canvas,
      baseOptions: { modelAssetBuffer: model, delegate: 'CPU' },
      runningMode: 'VIDEO',
      numHands: 2,
      minHandDetectionConfidence: 0.45,
      minHandPresenceConfidence: 0.45,
      minTrackingConfidence: 0.45,
    },
  );
  let clock = 0;
  // Returns up to two hands, each as 21 points with x and y from 0 to 1 across the picture.
  return (picture) => {
    clock = Math.max(clock + 1, performance.now());
    return hands.detectForVideo(picture, clock).landmarks.map((h) => h.map((p) => [p.x, p.y]));
  };
}
