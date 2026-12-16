// Bakes the dune heightfield off the main thread (see heightbake.ts).
import { bakeHeightfield, transferables } from './heightbake';

self.onmessage = (e: MessageEvent<{ near: number; far: number }>) => {
  const field = bakeHeightfield(e.data.near, e.data.far);
  (self as unknown as Worker).postMessage(field, transferables(field));
};
