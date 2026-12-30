// Runs the hand finder off the main thread so the germs keep moving smoothly.
import { createFinder } from './finder.js';

let find;
onmessage = async ({ data }) => {
  try {
    if (data.start) {
      find = await createFinder(new OffscreenCanvas(1, 1), (p) => postMessage({ progress: p }));
      postMessage({ ready: true });
    } else if (data.picture) {
      const hands = find(data.picture);
      data.picture.close();
      postMessage({ hands, id: data.id });
    }
  } catch (e) {
    postMessage({ error: String((e && e.message) || e) });
  }
};
