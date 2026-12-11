import type {
  DiaryEntry,
  DiaryPhoto,
  Folder,
  Fragrance,
  Stamp,
  StampArtwork,
  StampDesign,
  Wear,
} from "@scend/contracts";
import { clear, createStore, del, get, set } from "idb-keyval";
import { STARTING_DIARY_ENTRIES } from "./starting-diary-entries";
import { STARTING_FOLDERS } from "./starting-folders";
import { buildStartingWears, upgradeStartingWearId } from "./starting-wears";

export type StoredStamp = Pick<
  Stamp,
  "id" | "status" | "design" | "fragrance" | "createdAt" | "updatedAt"
> &
  Pick<StampArtwork, "pictureImageId" | "photoImageIds"> & {
    // Saved stamps' place in the collection, lowest first, as the real API keeps it.
    position: number | null;
  };

type PhotoPlacement = StampDesign["photoPlacements"][number];

// A stamp stored before designs had borders and several photos, or before the collection had an order.
type OlderStamp = Omit<StoredStamp, "design" | "position" | "photoImageIds"> & {
  design: Omit<StampDesign, "border" | "photoPlacements"> &
    Partial<Pick<StampDesign, "border" | "photoPlacements">> & {
      photo?: PhotoPlacement | null;
      photoPlacement?: PhotoPlacement | null;
    };
  photoImageIds?: StoredStamp["photoImageIds"];
  photoImageId?: string | null;
  position?: StoredStamp["position"];
};

export type FakeDatabase = {
  stamps: StoredStamp[];
  privateFragrances: Fragrance[];
  wears: Wear[];
  diaryEntries: StoredDiaryEntry[];
  folders: StoredFolder[];
};

export type StoredFolder = Pick<Folder, "id" | "name" | "color"> & { stampIds: Stamp["id"][]; createdAt: string };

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

function upgradeStamps(stamps: OlderStamp[]): StoredStamp[] {
  const unplacedIds = stamps
    .filter((stamp) => stamp.status === "saved" && stamp.position === undefined)
    .toSorted((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((stamp) => stamp.id);

  return stamps.map(({ photoImageId, design: { photo, photoPlacement, ...design }, ...stamp }) => {
    const placement = photoPlacement ?? photo ?? null;

    return {
      ...stamp,
      photoImageIds: stamp.photoImageIds ?? (photoImageId ? [photoImageId] : []),
      design: {
        ...design,
        border: design.border ?? null,
        photoPlacements: design.photoPlacements ?? (placement ? [placement] : []),
      },
      position: stamp.position ?? (stamp.status === "saved" ? unplacedIds.indexOf(stamp.id) : null),
    };
  });
}

// Occasions stored before they were spelled as the contract spells them, such as "at home".
function upgradeWear(wear: Wear): Wear {
  return {
    ...wear,
    id: upgradeStartingWearId(wear.id),
    occasions: wear.occasions.map((occasion) => occasion.replaceAll(" ", "-") as Wear["occasions"][number]),
  };
}

type StoredDatabase = Partial<Omit<FakeDatabase, "stamps"> & { stamps: OlderStamp[] }>;

// Browsers seeded before wears, diary entries and folders were stored get the starting ones.
export async function readDatabase(): Promise<FakeDatabase> {
  const stored = (await get<StoredDatabase>(DATABASE_KEY, store)) ?? {};

  return {
    privateFragrances: stored.privateFragrances ?? [],
    stamps: upgradeStamps(stored.stamps ?? []),
    wears: stored.wears?.map(upgradeWear) ?? buildStartingWears(),
    diaryEntries: stored.diaryEntries ?? STARTING_DIARY_ENTRIES,
    folders: stored.folders ?? STARTING_FOLDERS,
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
