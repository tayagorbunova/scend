import type { Box } from "../../helpers/alignment";

type Pixels = Pick<ImageData, "width" | "height" | "data">;

const MAX_SAMPLE_SIDE = 1024;
const MIN_ALPHA = 26;
const WHOLE_IMAGE: Box = { left: 0, top: 0, right: 1, bottom: 1 };

const measured = new WeakMap<HTMLImageElement, Box>();

function isVisiblePixel(pixels: Pixels, x: number, y: number) {
  return (pixels.data[(y * pixels.width + x) * 4 + 3] ?? 0) > MIN_ALPHA;
}

export function findBottleBounds(pixels: Pixels): Box {
  let left = pixels.width;
  let top = pixels.height;
  let right = -1;
  let bottom = -1;

  for (let y = 0; y < pixels.height; y++) {
    for (let x = 0; x < pixels.width; x++) {
      if (isVisiblePixel(pixels, x, y)) {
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

  return {
    left: left / pixels.width,
    top: top / pixels.height,
    right: (right + 1) / pixels.width,
    bottom: (bottom + 1) / pixels.height,
  };
}

function readPixels(image: HTMLImageElement) {
  const sampleScale = Math.min(
    1,
    MAX_SAMPLE_SIDE / Math.max(image.naturalWidth, image.naturalHeight),
  );
  const canvas = document.createElement("canvas");

  canvas.width = Math.max(1, Math.round(image.naturalWidth * sampleScale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * sampleScale));

  const context = canvas.getContext("2d", { willReadFrequently: true });

  context?.drawImage(image, 0, 0, canvas.width, canvas.height);

  return context?.getImageData(0, 0, canvas.width, canvas.height);
}

export function getBottleBounds(image: HTMLImageElement) {
  const known = measured.get(image);

  if (known) {
    return known;
  }

  const pixels = readPixels(image);
  const bounds = pixels ? findBottleBounds(pixels) : WHOLE_IMAGE;

  measured.set(image, bounds);

  return bounds;
}
