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

// A layer stored before layers had a z-index.
type OlderLayer<Layer> = Omit<Layer, "zIndex"> & { zIndex?: number };

type PhotoPlacement = OlderLayer<StampDesign["photoPlacements"][number]>;

type Frame = OlderLayer<NonNullable<StampDesign["frame"]>>;

// A frame stored under its old name, border, when the even frame's kind was "frame".
type Border = Omit<Frame, "kind"> & { kind: Frame["kind"] | "frame" };

// Stamps stored before designs had an edge were all perforated at the default notch size.
const OLDER_EDGE: StampDesign["edge"] = { kind: "perforated", size: 10 };

// A stamp stored before designs had edges, frames, several photos and z-indexes, or before the collection had an order.
type OlderStamp = Omit<StoredStamp, "design" | "position" | "photoImageIds"> & {
  design: Omit<StampDesign, "edge" | "frame" | "photoPlacements" | "texts"> & {
    edge?: StampDesign["edge"];
    frame?: Frame | null;
    border?: Border | null;
    photoPlacements?: PhotoPlacement[];
    texts: OlderLayer<StampDesign["texts"][number]>[];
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

  return stamps.map(({ photoImageId, design: { photo, photoPlacement, border, ...design }, ...stamp }) => {
    const placement = photoPlacement ?? photo ?? null;
    const photoPlacements = design.photoPlacements ?? (placement ? [placement] : []);
    const frame = design.frame ?? (border && { ...border, kind: border.kind === "frame" ? "even" : border.kind }) ?? null;
    const firstTextZIndex = photoPlacements.length + (frame ? 1 : 0);

    // Layers without a z-index keep the order the canvas used to draw them in: images, the frame, then texts.
    return {
      ...stamp,
      photoImageIds: stamp.photoImageIds ?? (photoImageId ? [photoImageId] : []),
      design: {
        ...design,
        edge: design.edge ?? OLDER_EDGE,
        frame: frame && { ...frame, zIndex: frame.zIndex ?? photoPlacements.length },
        photoPlacements: photoPlacements.map((layer, index) => ({ ...layer, zIndex: layer.zIndex ?? index })),
        texts: design.texts.map((layer, index) => ({ ...layer, zIndex: layer.zIndex ?? firstTextZIndex + index })),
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
