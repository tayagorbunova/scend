import {
  STAMP_HEIGHT,
  STAMP_WIDTH,
  type Stamp,
  type StampDesign,
  type Wear,
} from "@scend/contracts";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";

function drawStampPicture(design: StampDesign) {
  const texts = design.texts
    .map(
      (text) =>
        `<text x="${text.x}" y="${text.y + text.fontSize}" font-family="serif" font-size="${text.fontSize}" fill="${text.fill}">${text.text}</text>`,
    )
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${STAMP_WIDTH} ${STAMP_HEIGHT}"><path d="${STAMP_OUTLINE_PATH}" fill="${design.backgroundColor}"/>${texts}</svg>`;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function storyId(group: string, index: number) {
  return `0f1d2c3b-4a59-4687-${group}-${String(index).padStart(12, "0")}`;
}

export function createStoryStamp(
  index: number,
  name: string,
  brandName: string,
  backgroundColor: string,
): Stamp {
  const design: StampDesign = {
    backgroundColor,
    noise: 0,
    photoPlacement: null,
    texts: [
      {
        id: "name",
        text: name.slice(0, 12),
        x: 32,
        y: 40,
        fontSize: 28,
        fill: "#ffffff",
        rotation: 0,
        scaleX: 1,
        scaleY: 1,
      },
    ],
  };

  return {
    id: storyId("8b3c", index),
    status: "saved",
    design,
    thumbnailUrl: drawStampPicture(design),
    photo: null,
    fragrance: {
      id: storyId("9c4d", index),
      name,
      concentration: "eau_de_parfum",
      brand: { id: storyId("ad5e", index), name: brandName },
      isPrivate: false,
    },
    createdAt: "2026-10-01T12:00:00.000Z",
    updatedAt: "2026-10-01T12:00:00.000Z",
  };
}

export const STORY_STAMPS = [
  createStoryStamp(0, "Coco Mademoiselle", "Chanel", "#e0458b"),
  createStoryStamp(1, "Bleu de Chanel", "Chanel", "#2b5ba8"),
  createStoryStamp(2, "J'adore", "Dior", "#e39a1c"),
  createStoryStamp(3, "Wood Sage & Sea Salt", "Jo Malone London", "#5f8f5b"),
  createStoryStamp(4, "Baccarat Rouge 540", "Maison Francis Kurkdjian", "#c8344a"),
  createStoryStamp(5, "Santal 33", "Le Labo", "#3a2422"),
] as const;

export function createStoryWear(
  index: number,
  wornOn: Wear["wornOn"],
  stamps: readonly Stamp[],
  details: Partial<Omit<Wear, "id" | "wornOn" | "stampIds">> = {},
): Wear {
  return {
    id: storyId("be6f", index),
    wornOn,
    stampIds: stamps.map((stamp) => stamp.id),
    occasions: [],
    moods: [],
    weather: [],
    temperatures: [],
    timesOfDay: [],
    note: "",
    createdAt: "2026-11-03T12:00:00.000Z",
    updatedAt: "2026-11-03T12:00:00.000Z",
    ...details,
  };
}
