import type {
  CreateStampRequest,
  Stamp,
  StampArtwork,
  StampList,
  UpdateStampRequest,
} from "@scend/contracts";
import { ApiError } from "@/lib/api/api-error";
import { deleteImage, readDatabase, readImage, writeDatabase, type StoredStamp } from "./database";
import { findFragrance } from "./fragrances";
import { forgetImageUrl, getImageUrl } from "./image-urls";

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

async function assertImagesExist(artwork: StampArtwork) {
  for (const id of getImageIds(artwork)) {
    if (!(await readImage(id))) {
      throw new ApiError(400, "PHOTO_UNAVAILABLE");
    }
  }
}

async function deleteImages(ids: string[]) {
  for (const id of ids) {
    forgetImageUrl(id);
    await deleteImage(id);
  }
}

async function findStoredStamp(id: Stamp["id"]) {
  const database = await readDatabase();
  const stamp = database.stamps.find((candidate) => candidate.id === id);

  if (!stamp) {
    throw new ApiError(404, "STAMP_NOT_FOUND");
  }

  return { database, stamp };
}

export async function listStamps(): Promise<StampList> {
  const database = await readDatabase();
  const newestFirst = [...database.stamps].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return { items: await Promise.all(newestFirst.map(toStamp)) };
}

export async function getStamp(id: Stamp["id"]) {
  const { stamp } = await findStoredStamp(id);

  return toStamp(stamp);
}

export async function createStamp(request: CreateStampRequest) {
  const fragrance = await findFragrance(request.fragranceId);

  if (!fragrance) {
    throw new ApiError(400, "FRAGRANCE_NOT_FOUND");
  }

  await assertImagesExist(request.artwork);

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
  const database = await readDatabase();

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
    await assertImagesExist(changes.artwork);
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

export async function deleteStamp(id: Stamp["id"]) {
  const { database, stamp } = await findStoredStamp(id);

  await writeDatabase({
    ...database,
    stamps: database.stamps.filter((candidate) => candidate.id !== id),
  });
  await deleteImages(getImageIds(stamp));

  return undefined;
}
