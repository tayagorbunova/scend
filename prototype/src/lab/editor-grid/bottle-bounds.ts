export type BottleBounds = { left: number; top: number; right: number; bottom: number };

const MAX_SAMPLE_SIDE = 1024;
const MIN_ALPHA = 26;
const WHOLE_IMAGE: BottleBounds = { left: 0, top: 0, right: 1, bottom: 1 };

const measured = new WeakMap<HTMLImageElement, BottleBounds>();

function measure(image: HTMLImageElement): BottleBounds {
  const scale = Math.min(1, MAX_SAMPLE_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });

  if (!context) {
    return WHOLE_IMAGE;
  }

  context.drawImage(image, 0, 0, width, height);
  const { data } = context.getImageData(0, 0, width, height);
  let left = width;
  let right = -1;
  let top = height;
  let bottom = -1;

  for (let y = 0; y < height; y++) {
    const row = y * width * 4;

    for (let x = 0; x < width; x++) {
      if (data[row + x * 4 + 3]! > MIN_ALPHA) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = y;
      }
    }
  }

  if (right < 0) {
    return WHOLE_IMAGE;
  }

  return { left: left / width, top: top / height, right: (right + 1) / width, bottom: (bottom + 1) / height };
}

export function getBottleBounds(image: HTMLImageElement) {
  const known = measured.get(image);

  if (known) {
    return known;
  }

  const bounds = measure(image);
  measured.set(image, bounds);

  return bounds;
}
