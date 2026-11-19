import type {
  AddFragranceRequest,
  AddFragranceResult,
  CreateStampRequest,
  Fragrance,
  FragranceSearchResultList,
  Stamp,
  StampArtwork,
  StampList,
  UpdateStampRequest,
} from "@scend/contracts";
import { ApiError } from "@/lib/api/api-error";
import { applyOrder, readDatabase, readImage, writeDatabase, type StoredStamp } from "./database";
import { addFragrance, findFragrance, searchFragrances } from "./fragrances";
import { getImageUrl } from "./image-urls";
import { deleteImages, getUploadedPhotoIds } from "./images";

function getImageIds(stamp: Pick<StoredStamp, "pictureImageId" | "photoImageId">) {
  return [stamp.pictureImageId, stamp.photoImageId].filter((id): id is string => id !== null);
}

async function toStamp(stored: StoredStamp): Promise<Stamp> {
  let photo = null;

  if (stored.photoImageId) {
    photo = { id: stored.photoImageId, url: await getImageUrl(stored.photoImageId) };
  }

  return {
    id: stored.id,
    status: stored.status,
    design: stored.design,
    fragrance: stored.fragrance,
    thumbnailUrl: await getImageUrl(stored.pictureImageId),
    photo,
    createdAt: stored.createdAt,
    updatedAt: stored.updatedAt,
  };
}

async function assertImagesExist({ pictureImageId, photoImageId }: StampArtwork) {
  if (!(await readImage(pictureImageId))) {
    throw new ApiError(400, "PICTURE_UNAVAILABLE");
  }

  if (photoImageId && !(await readImage(photoImageId))) {
    throw new ApiError(409, "PHOTO_UNAVAILABLE");
  }
}

function assertImagesUnused(
  stamps: StoredStamp[],
  { pictureImageId, photoImageId }: StampArtwork,
  stampId?: Stamp["id"],
) {
  const others = stamps.filter((candidate) => candidate.id !== stampId);

  if (others.some((other) => other.pictureImageId === pictureImageId)) {
    throw new ApiError(400, "PICTURE_IN_USE");
  }

  if (photoImageId && others.some((other) => other.photoImageId === photoImageId)) {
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
        design: { backgroundColor: stamp.design.backgroundColor, texts: stamp.design.texts },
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
  const stampsByFragranceId = await findStampsByFragranceId();

  return { outcome, fragrance, stamp: stampsByFragranceId.get(fragrance.id) ?? null };
}

export async function listStamps(): Promise<StampList> {
  const database = await readDatabase();
  const newestFirst = [...database.stamps].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return { items: await Promise.all(applyOrder(newestFirst, database.stampOrder).map(toStamp)) };
}

export async function orderStamps(stampIds: Stamp["id"][]) {
  await writeDatabase({ ...(await readDatabase()), stampOrder: stampIds });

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
    photoImageId: request.artwork.photoImageId,
    createdAt: now,
    updatedAt: now,
  };

  await writeDatabase({ ...database, stamps: [...database.stamps, stamp] });

  return toStamp(stamp);
}

export async function updateStamp(id: Stamp["id"], changes: UpdateStampRequest) {
  const { database, stamp } = await findStoredStamp(id);
  let updated: StoredStamp = { ...stamp, updatedAt: new Date().toISOString() };

  if (changes.status) {
    updated = { ...updated, status: changes.status };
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
      photoImageId: changes.artwork.photoImageId,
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
