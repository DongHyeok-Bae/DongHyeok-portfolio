// Is a picture a cut-out (a phone mockup or a logo on a transparent background)? Such a picture
// stands on the stage with a shadow that follows its own shape, not a rectangle around empty space.
// Read once per file at build time from the source image (sharp); when the source path is not known,
// the picture is treated as an ordinary opaque plate. Owned by the work-page agent.
import type { ImageMetadata } from 'astro';
import sharp from 'sharp';

const seen = new Map<string, Promise<boolean>>();

export function isCutout(img: ImageMetadata): Promise<boolean> {
  // Astro keeps the source path on imported images (not enumerable)
  const path = (img as ImageMetadata & { fsPath?: string }).fsPath;
  if (!path || !/^(png|webp|avif)$/.test(img.format)) return Promise.resolve(false);
  let known = seen.get(path);
  if (!known) {
    known = (async () => {
      try {
        const image = sharp(path);
        const meta = await image.metadata();
        if (!meta.hasAlpha) return false;
        const { channels } = await image.stats();
        const alpha = channels[3];
        // clearly see-through somewhere, and a fair share of it (rounded screenshot corners do not count)
        return alpha.min < 16 && alpha.mean < 240;
      } catch {
        return false;
      }
    })();
    seen.set(path, known);
  }
  return known;
}
