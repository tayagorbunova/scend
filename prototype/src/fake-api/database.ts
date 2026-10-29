import type { Fragrance, Stamp, StampArtwork } from "@scend/contracts";
import { clear, createStore, del, get, set } from "idb-keyval";

export type StoredStamp = Pick<
  Stamp,
  "id" | "status" | "design" | "fragrance" | "createdAt" | "updatedAt"
> &
  Pick<StampArtwork, "pictureImageId" | "photoImageId">;

export type FakeDatabase = {
  stamps: StoredStamp[];
  privateFragrances: Fragrance[];
};

const store = createStore("scend-prototype", "data");
const DATABASE_KEY = "database";

function getImageKey(id: string) {
  return `image:${id}`;
}

export async function hasDatabase() {
  return (await get(DATABASE_KEY, store)) !== undefined;
}

export async function readDatabase(): Promise<FakeDatabase> {
  return (await get<FakeDatabase>(DATABASE_KEY, store)) ?? { stamps: [], privateFragrances: [] };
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
