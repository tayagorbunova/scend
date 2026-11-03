import type { DiaryEntry, DiaryPhoto } from "@scend/contracts";

const PALETTE = ["#8fb8d9", "#f4845f", "#f08aae", "#7aa86b", "#2b5ba8", "#e39a1c", "#3a2422"];

function drawPhoto(width: number, height: number, colour: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="${colour}"/><circle cx="${width * 0.7}" cy="${height * 0.3}" r="${Math.min(width, height) * 0.12}" fill="#fff6d5"/><rect y="${height * 0.7}" width="${width}" height="${height * 0.3}" fill="#000" fill-opacity="0.2"/></svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function createStoryPhoto(index: number, width: number, height: number): DiaryPhoto {
  return {
    id: `0f1d2c3b-4a59-4687-9b3c-${String(index).padStart(12, "0")}`,
    url: drawPhoto(width, height, PALETTE[index % PALETTE.length] ?? "#8fb8d9"),
    width,
    height,
  };
}

const STORY_SHAPES = [
  [1500, 1000],
  [900, 1200],
  [800, 1200],
  [1200, 900],
  [1600, 900],
  [960, 1200],
  [1000, 1000],
] as const;

export function createStoryPhotos(count: number) {
  return Array.from({ length: count }, (_, index) => {
    const [width, height] = STORY_SHAPES[index % STORY_SHAPES.length] ?? [1000, 1000];

    return createStoryPhoto(index, width, height);
  });
}

export function createStoryEntry(
  index: number,
  text: string,
  photos: DiaryPhoto[] = [],
): DiaryEntry {
  const createdAt = new Date(2026, 9, 24 - index, 19, 30).toISOString();

  return {
    id: `8f50a1c4-684b-49ad-8aaa-${String(index).padStart(12, "0")}`,
    text,
    photos,
    createdAt,
    updatedAt: createdAt,
  };
}
