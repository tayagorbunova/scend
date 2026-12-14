import type {
  AddFragranceRequest,
  AddFragranceResult,
  CreateStampRequest,
  Fragrance,
  FragranceSearchResultList,
  MoveStampRequest,
  Stamp,
  StampArtwork,
  StampList,
  StampStatus,
  UpdateStampRequest,
} from "@scend/contracts";
import { ApiError } from "@/lib/api/api-error";
import { readDatabase, readImage, writeDatabase, type StoredStamp } from "./database";
import { addFragrance, findFragrance, searchFragrances } from "./fragrances";
import { getImageUrl } from "./image-urls";
import { deleteImages, getUploadedPhotoIds } from "./images";

function findFirstPosition(stamps: StoredStamp[]) {
  const positions = stamps.flatMap((stamp) => (stamp.position === null ? [] : [stamp.position]));

  return Math.min(1, ...positions) - 1;
}

function compareInCollection(a: StoredStamp, b: StoredStamp) {
  return (a.position ?? 0) - (b.position ?? 0) || a.id.localeCompare(b.id);
}

function compareNewestFirst(a: StoredStamp, b: StoredStamp) {
  return b.updatedAt.localeCompare(a.updatedAt) || b.id.localeCompare(a.id);
}

export function placeAfter(ids: string[], id: string, afterId: string | null) {
  const rest = ids.filter((candidate) => candidate !== id);
  const index = afterId === null ? 0 : rest.indexOf(afterId) + 1;

  return [...rest.slice(0, index), id, ...rest.slice(index)];
}

function getImageIds(stamp: Pick<StoredStamp, "pictureImageId" | "photoImageIds">) {
  return [stamp.pictureImageId, ...stamp.photoImageIds];
}

async function toStamp(stored: StoredStamp): Promise<Stamp> {
  const photos = await Promise.all(
    stored.photoImageIds.map(async (id) => ({ id, url: await getImageUrl(id) })),
  );

  return {
    id: stored.id,
    status: stored.status,
    design: stored.design,
    fragrance: stored.fragrance,
    thumbnailUrl: await getImageUrl(stored.pictureImageId),
    photos,
    createdAt: stored.createdAt,
    updatedAt: stored.updatedAt,
  };
}

async function assertImagesExist({ pictureImageId, photoImageIds }: StampArtwork) {
  if (!(await readImage(pictureImageId))) {
    throw new ApiError(400, "PICTURE_UNAVAILABLE");
  }

  const photos = await Promise.all(photoImageIds.map((id) => readImage(id)));

  if (photos.some((photo) => !photo)) {
    throw new ApiError(409, "PHOTO_UNAVAILABLE");
  }
}

function assertImagesUnused(
  stamps: StoredStamp[],
  { pictureImageId, photoImageIds }: StampArtwork,
  stampId?: Stamp["id"],
) {
  const others = stamps.filter((candidate) => candidate.id !== stampId);

  if (others.some((other) => other.pictureImageId === pictureImageId)) {
    throw new ApiError(400, "PICTURE_IN_USE");
  }

  if (others.some((other) => other.photoImageIds.some((id) => photoImageIds.includes(id)))) {
    throw new ApiError(400, "PHOTO_IN_USE");
  }
}

export async function findStoredStamp(id: Stamp["id"]) {
  const database = await readDatabase();
  const stamp = database.stamps.find((candidate) => candidate.id === id);

  if (!stamp) {
    throw new ApiError(404, "STAMP_NOT_FOUND");
  }

  return { database, stamp };
}

async function findStampsByFragranceId() {
  const database = await readDatabase();

  const entries = await Promise.all(
    database.stamps.map(async (stamp) => {
      const existing = {
        id: stamp.id,
        status: stamp.status,
        thumbnailUrl: await getImageUrl(stamp.pictureImageId),
        design: {
          backgroundColor: stamp.design.backgroundColor,
          edge: stamp.design.edge,
          frame: stamp.design.frame,
          texts: stamp.design.texts,
        },
      };

      return [stamp.fragrance.id, existing] as const;
    }),
  );

  return new Map(entries);
}

export async function searchFragrancesForStamp(query: string): Promise<FragranceSearchResultList> {
  const [found, stampsByFragranceId] = await Promise.all([
    searchFragrances(query),
    findStampsByFragranceId(),
  ]);

  return {
    items: found.map((fragrance: Fragrance) => ({
      fragrance,
      stamp: stampsByFragranceId.get(fragrance.id) ?? null,
    })),
  };
}

export async function addFragranceForStamp(
  request: AddFragranceRequest,
): Promise<AddFragranceResult> {
  const { outcome, fragrance } = await addFragrance(request);

  if (outcome === "added") {
    return { outcome, fragrance, stamp: null };
  }

  const stampsByFragranceId = await findStampsByFragranceId();

  return { outcome, fragrance, stamp: stampsByFragranceId.get(fragrance.id) ?? null };
}

// Saved stamps come in collection order, drafts newest first, as the real API lists them.
export async function listStamps(status: StampStatus, limit: number | null = null): Promise<StampList> {
  const database = await readDatabase();
  const listed = database.stamps
    .filter((stamp) => stamp.status === status)
    .sort(status === "saved" ? compareInCollection : compareNewestFirst);
  const shown = limit === null ? listed : listed.slice(0, limit);

  return { items: await Promise.all(shown.map(toStamp)), total: listed.length };
}

export async function moveStamp(id: Stamp["id"], { afterId }: MoveStampRequest) {
  const database = await readDatabase();
  const ids = database.stamps
    .filter((stamp) => stamp.status === "saved")
    .sort(compareInCollection)
    .map((stamp) => stamp.id);

  if (!ids.includes(id)) {
    throw new ApiError(404, "STAMP_NOT_FOUND");
  }

  if (afterId !== null && (afterId === id || !ids.includes(afterId))) {
    throw new ApiError(400, "AFTER_STAMP_UNAVAILABLE");
  }

  const ordered = placeAfter(ids, id, afterId);

  await writeDatabase({
    ...database,
    stamps: database.stamps.map((stamp) =>
      stamp.status === "saved" ? { ...stamp, position: ordered.indexOf(stamp.id) } : stamp,
    ),
  });

  return undefined;
}

export async function getStamp(id: Stamp["id"]) {
  const { stamp } = await findStoredStamp(id);

  return toStamp(stamp);
}

export async function createStamp(request: CreateStampRequest) {
  const fragrance = await findFragrance(request.fragranceId);

  if (!fragrance) {
    throw new ApiError(400, "FRAGRANCE_UNAVAILABLE");
  }

  await assertImagesExist(request.artwork);

  const database = await readDatabase();

  if (database.stamps.some((stamp) => stamp.fragrance.id === fragrance.id)) {
    throw new ApiError(409, "FRAGRANCE_ALREADY_STAMPED");
  }

  assertImagesUnused(database.stamps, request.artwork);

  const now = new Date().toISOString();
  const stamp: StoredStamp = {
    id: crypto.randomUUID(),
    status: request.status,
    design: request.artwork.design,
    fragrance,
    pictureImageId: request.artwork.pictureImageId,
    photoImageIds: request.artwork.photoImageIds,
    position: request.status === "saved" ? findFirstPosition(database.stamps) : null,
    createdAt: now,
    updatedAt: now,
  };

  await writeDatabase({ ...database, stamps: [...database.stamps, stamp] });

  return toStamp(stamp);
}

export async function updateStamp(id: Stamp["id"], changes: UpdateStampRequest) {
  const { database, stamp } = await findStoredStamp(id);
  let updated: StoredStamp = { ...stamp, updatedAt: new Date().toISOString() };

  if (changes.status === "draft") {
    updated = { ...updated, status: "draft", position: null };
  }

  if (changes.status === "saved" && stamp.status === "draft") {
    updated = { ...updated, status: "saved", position: findFirstPosition(database.stamps) };
  }

  if (changes.artwork) {
    if (changes.artwork.pictureImageId === stamp.pictureImageId) {
      throw new ApiError(400, "PICTURE_IN_USE");
    }

    await assertImagesExist(changes.artwork);
    assertImagesUnused(database.stamps, changes.artwork, id);
    updated = {
      ...updated,
      design: changes.artwork.design,
      pictureImageId: changes.artwork.pictureImageId,
      photoImageIds: changes.artwork.photoImageIds,
    };
  }

  await writeDatabase({
    ...database,
    stamps: database.stamps.map((candidate) => (candidate.id === id ? updated : candidate)),
  });

  const keptIds = new Set(getImageIds(updated));

  await deleteImages(getImageIds(stamp).filter((imageId) => !keptIds.has(imageId)));

  return toStamp(updated);
}

// The stamp's diary entries go with it, as the real API does.
export async function deleteStamp(id: Stamp["id"]) {
  const { database, stamp } = await findStoredStamp(id);
  const entries = database.diaryEntries.filter((entry) => entry.stampId === id);

  await writeDatabase({
    ...database,
    stamps: database.stamps.filter((candidate) => candidate.id !== id),
    diaryEntries: database.diaryEntries.filter((entry) => entry.stampId !== id),
  });
  await deleteImages([...getImageIds(stamp), ...getUploadedPhotoIds(entries.flatMap((entry) => entry.photos))]);

  return undefined;
}
