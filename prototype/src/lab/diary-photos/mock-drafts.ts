import { DIARY_PHOTOS_MAX } from "@scend/contracts";
import type { Draft, DraftPhoto, WriteStatus } from "@/features/diary/draft";
import { DRAWN_PHOTO_URLS } from "@/fake-api/starting-diary-entries";

export type MockComposer = {
  label: string;
  draft: Draft;
  status: WriteStatus;
  width?: string;
};

const DRAWINGS: [name: string, ratio: number][] = [
  ["flowers", 4 / 5],
  ["sunset", 16 / 9],
  ["candles", 3 / 4],
  ["seaside", 4 / 3],
  ["street", 2 / 3],
  ["bottleTable", 1],
  ["cityEvening", 3 / 2],
  ["gift", 4 / 5],
  ["shelf", 3 / 4],
  ["tiles", 1],
];

type Status = DraftPhoto["status"];

function photo(url: string, width: number, height: number, status: Status = "ready"): DraftPhoto {
  const id = crypto.randomUUID();
  const base = { id, key: id, url, width, height };

  if (status === "ready") {
    return { ...base, status };
  }

  return { ...base, status, file: new File([], "photo.png", { type: "image/png" }) };
}

function drawn(index: number, status: Status = "ready") {
  const [name, ratio] = DRAWINGS[index % DRAWINGS.length]!;

  return photo(DRAWN_PHOTO_URLS[name]!, 1200, Math.round(1200 / ratio), status);
}

function plain(width: number, height: number, sky: string, ground: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="100%" height="100%" fill="${sky}"/><rect y="${height * 0.7}" width="100%" height="${height * 0.3}" fill="${ground}"/></svg>`;

  return photo(`data:image/svg+xml,${encodeURIComponent(svg)}`, width, height);
}

function drafts(count: number) {
  return Array.from({ length: count }, (_, index) => drawn(index));
}

function composer(label: string, photos: DraftPhoto[], status: WriteStatus = "idle", width?: string): MockComposer {
  return { label, draft: { text: "", photos }, status, width };
}

export const STATE_COMPOSERS: Record<string, MockComposer[]> = {
  default: [composer("Three photos", drafts(3))],
  one: [composer("One photo", drafts(1))],
  uploading: [composer("Uploading", [drawn(0), drawn(1), drawn(2, "uploading")])],
  failed: [composer("Failed upload", [drawn(0), drawn(1, "failed"), drawn(2)])],
  posting: [composer("Posting", drafts(3), "pending")],
  limit: [composer("Limit reached", drafts(DIARY_PHOTOS_MAX))],
  stress: [
    composer("Panorama, tall, tiny and white photos", [
      plain(4000, 1000, "#f6d9b8", "#7f8f6a"),
      plain(1000, 3000, "#2c2f3a", "#151720"),
      plain(24, 24, "#c9d7e3", "#8aa0b2"),
      plain(1600, 1200, "#ffffff", "#f4f1ec"),
    ]),
    composer("Uploading and failed together", [drawn(0, "uploading"), drawn(1, "failed"), drawn(2, "uploading"), drawn(3)]),
    composer(`Limit reached, ${DIARY_PHOTOS_MAX} photos at 320 px`, drafts(DIARY_PHOTOS_MAX), "idle", "320px"),
  ],
};
