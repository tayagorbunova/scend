import type { StoredDiaryEntry, StoredDiaryPhoto } from "./database";
import bottleTable from "./seed/diary-photos/bottle-table.svg";
import candles from "./seed/diary-photos/candles.svg";
import cityEvening from "./seed/diary-photos/city-evening.svg";
import flowers from "./seed/diary-photos/flowers.svg";
import gift from "./seed/diary-photos/gift.svg";
import seaside from "./seed/diary-photos/seaside.svg";
import shelf from "./seed/diary-photos/shelf.svg";
import street from "./seed/diary-photos/street.svg";
import sunset from "./seed/diary-photos/sunset.svg";
import tiles from "./seed/diary-photos/tiles.svg";
import { STAMP } from "./starting-wears";

const PHOTO_WIDTH = 1200;

// Drawn photos ship with the app, so they aren't in the image store.
export const DRAWN_PHOTO_URLS: Record<string, string> = {
  bottleTable,
  candles,
  cityEvening,
  flowers,
  gift,
  seaside,
  shelf,
  street,
  sunset,
  tiles,
};

// Fixed, because entries refer to their photos by id and the contract wants UUIDs.
const DRAWN_PHOTO_IDS: Record<string, string> = {
  bottleTable: "6fa4a96a-844e-4e32-b195-3d3fb159a555",
  candles: "a57d9f55-1386-4092-9382-604574f31d43",
  cityEvening: "da600666-4a5a-4141-b780-123b88403e8a",
  flowers: "95b564c3-c869-4792-a4ef-beab699b7eed",
  gift: "2ed0176a-721c-4311-a74a-8f07e35b1da5",
  seaside: "19e8876b-8177-4fdc-b91b-cea5e3d87ed9",
  shelf: "90ecb98d-4238-4127-8cc9-a4432f6f13e8",
  street: "8913c0f8-391e-4c65-a989-f15c3ad46b05",
  sunset: "6035979f-e73c-4edb-9e37-f6f5dd0a741e",
  tiles: "a2739054-fbe4-4e49-b0c9-a8d8a5499d44",
};

function drawn(drawing: string, ratio: number): StoredDiaryPhoto {
  return { id: DRAWN_PHOTO_IDS[drawing]!, width: PHOTO_WIDTH, height: Math.round(PHOTO_WIDTH / ratio), drawing };
}

const PHOTOS = {
  bottleTable: drawn("bottleTable", 1),
  candles: drawn("candles", 3 / 4),
  cityEvening: drawn("cityEvening", 3 / 2),
  flowers: drawn("flowers", 4 / 5),
  gift: drawn("gift", 4 / 5),
  seaside: drawn("seaside", 4 / 3),
  shelf: drawn("shelf", 3 / 4),
  street: drawn("street", 2 / 3),
  sunset: drawn("sunset", 16 / 9),
  tiles: drawn("tiles", 1),
};

function entry(id: string, day: string, text: string, photos: StoredDiaryPhoto[]): StoredDiaryEntry {
  const createdAt = `${day}T12:00:00.000Z`;

  return { id, stampId: STAMP.coco, text, photos, createdAt, updatedAt: createdAt };
}

export const STARTING_DIARY_ENTRIES: StoredDiaryEntry[] = [
  entry("e1", "2026-11-02", "Second day in a row. It lasts much longer on my scarf than on skin, still there this morning.", []),
  entry("e2", "2026-10-24", "Dinner on Rua da Rosa with Anya. Someone at the next table asked what I was wearing 🙂", [
    PHOTOS.cityEvening,
    PHOTOS.candles,
    PHOTOS.street,
  ]),
  entry("e3", "2026-10-12", "", [PHOTOS.shelf]),
  entry(
    "e4",
    "2026-09-30",
    "Notes, from the box:\nTop: orange, bergamot, grapefruit\nHeart: rose, jasmine, litchi\nBase: patchouli, vetiver, vanilla, white musk\n\nI only really smell the patchouli after an hour.",
    [],
  ),
  entry("e5", "2026-08-14", "Lisbon, four days. Too warm for it in the afternoon, perfect after sunset.", [
    PHOTOS.seaside,
    PHOTOS.sunset,
    PHOTOS.flowers,
    PHOTOS.tiles,
  ]),
  entry("e6", "2026-06-03", "My first bottle! A birthday present from my sister.", [PHOTOS.gift, PHOTOS.bottleTable]),
];
