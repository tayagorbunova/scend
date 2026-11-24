import type { DiaryEntry, DiaryPhoto, Folder, Fragrance, Stamp, StampArtwork } from "@scend/contracts";
import { clear, createStore, del, get, set } from "idb-keyval";
import type { Wear } from "@/features/wear-log/wear";
import { STARTING_DIARY_ENTRIES } from "./starting-diary-entries";
import { STARTING_FOLDERS } from "./starting-folders";
import { buildStartingWears } from "./starting-wears";

export type StoredStamp = Pick<
  Stamp,
  "id" | "status" | "design" | "fragrance" | "createdAt" | "updatedAt"
> &
  Pick<StampArtwork, "pictureImageId" | "photoImageId">;

export type FakeDatabase = {
  stamps: StoredStamp[];
  privateFragrances: Fragrance[];
  wears: Wear[];
  diaryEntries: StoredDiaryEntry[];
  folders: StoredFolder[];
  // The order the person dragged their saved stamps into; stamps not in it come first, newest first.
  stampOrder?: Stamp["id"][];
};

export type StoredFolder = Pick<Folder, "id" | "name" | "color"> & {
  stampIds: Stamp["id"][];
  createdAt: string;
  order?: Stamp["id"][];
};

// Stamps keep their order from `order`; ones it doesn't list stay first, in the order they came.
export function applyOrder<T extends { id: Stamp["id"] }>(items: T[], order: Stamp["id"][] | undefined) {
  if (!order) {
    return items;
  }

  return items.toSorted((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}

// URLs are found on each read: an uploaded photo's from the image store, a drawn starting photo's from its name.
export type StoredDiaryPhoto = Omit<DiaryPhoto, "url"> & { drawing: string | null };

export type StoredDiaryEntry = Omit<DiaryEntry, "photos"> & { stampId: Stamp["id"]; photos: StoredDiaryPhoto[] };

// What seed.json holds: wears, diary entries and folders are added when a browser is seeded.
export type StartingCollection = Pick<FakeDatabase, "stamps" | "privateFragrances">;

const store = createStore("scend-prototype", "data");
const DATABASE_KEY = "database";

function getImageKey(id: string) {
  return `image:${id}`;
}

export async function hasDatabase() {
  return (await get(DATABASE_KEY, store)) !== undefined;
}

// Browsers seeded before wears, diary entries and folders were stored get the starting ones.
export async function readDatabase(): Promise<FakeDatabase> {
  const stored = await get<Partial<FakeDatabase>>(DATABASE_KEY, store);

  return {
    stamps: [],
    privateFragrances: [],
    wears: buildStartingWears(),
    diaryEntries: STARTING_DIARY_ENTRIES,
    folders: STARTING_FOLDERS,
    ...stored,
  };
}

export function writeDatabase(database: FakeDatabase) {
  return set(DATABASE_KEY, database, store);
}

export function readImage(id: string) {
  return get<Blob>(getImageKey(id), store);
}

export function saveImage(id: string, image: Blob) {
  return set(getImageKey(id), image, store);
}

export function deleteImage(id: string) {
  return del(getImageKey(id), store);
}

export function clearDatabase() {
  return clear(store);
}
