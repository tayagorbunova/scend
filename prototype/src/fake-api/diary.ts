import { writeDiaryEntrySchema, type DiaryEntry, type DiaryEntryList, type Stamp, type WriteDiaryEntryRequest } from "@scend/contracts";
import { ApiError } from "@/lib/api/api-error";
import { readDatabase, readImage, writeDatabase, type StoredDiaryEntry, type StoredDiaryPhoto } from "./database";
import { getImageUrl } from "./image-urls";
import { deleteImages, getUploadedPhotoIds, measure } from "./images";
import { findStoredStamp } from "./stamps";
import { DRAWN_PHOTO_URLS } from "./starting-diary-entries";

async function toDiaryEntry({ stampId: _stampId, photos, ...entry }: StoredDiaryEntry): Promise<DiaryEntry> {
  return {
    ...entry,
    photos: await Promise.all(
      photos.map(async ({ drawing, ...photo }) => ({
        ...photo,
        url: drawing === null ? await getImageUrl(photo.id) : (DRAWN_PHOTO_URLS[drawing] ?? ""),
      })),
    ),
  };
}

async function findStoredEntry(stampId: Stamp["id"], id: DiaryEntry["id"]) {
  const { database } = await findStoredStamp(stampId);
  const entry = database.diaryEntries.find((candidate) => candidate.id === id && candidate.stampId === stampId);

  if (!entry) {
    throw new ApiError(404, "DIARY_ENTRY_NOT_FOUND");
  }

  return { database, entry };
}

// Like the real API, the request is checked against the contract before anything is stored.
function parseWriteRequest(request: WriteDiaryEntryRequest) {
  const parsed = writeDiaryEntrySchema.safeParse(request);

  if (!parsed.success) {
    throw new ApiError(400, "INVALID_REQUEST");
  }

  return parsed.data;
}

// Photos the entry already has keep their stored details; new ones must be uploaded diary photos.
async function toStoredPhotos(imageIds: string[], current: StoredDiaryPhoto[]) {
  return Promise.all(
    imageIds.map(async (id): Promise<StoredDiaryPhoto> => {
      const kept = current.find((photo) => photo.id === id);

      if (kept) {
        return kept;
      }

      const image = await readImage(id);

      if (!image) {
        throw new ApiError(400, "DIARY_PHOTO_UNAVAILABLE");
      }

      return { id, ...(await measure(image)), drawing: null };
    }),
  );
}

export async function listDiaryEntries(stampId: Stamp["id"]): Promise<DiaryEntryList> {
  const { database } = await findStoredStamp(stampId);
  const entries = database.diaryEntries
    .filter((entry) => entry.stampId === stampId)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  return { items: await Promise.all(entries.map(toDiaryEntry)) };
}

export async function createDiaryEntry(stampId: Stamp["id"], body: WriteDiaryEntryRequest) {
  const request = parseWriteRequest(body);
  const { database } = await findStoredStamp(stampId);
  const now = new Date().toISOString();
  const entry: StoredDiaryEntry = {
    id: crypto.randomUUID(),
    stampId,
    text: request.text.trim(),
    photos: await toStoredPhotos(request.photoImageIds, []),
    createdAt: now,
    updatedAt: now,
  };

  await writeDatabase({ ...database, diaryEntries: [...database.diaryEntries, entry] });

  return toDiaryEntry(entry);
}

export async function updateDiaryEntry(stampId: Stamp["id"], id: DiaryEntry["id"], body: WriteDiaryEntryRequest) {
  const request = parseWriteRequest(body);
  const { database, entry } = await findStoredEntry(stampId, id);
  const updated: StoredDiaryEntry = {
    ...entry,
    text: request.text.trim(),
    photos: await toStoredPhotos(request.photoImageIds, entry.photos),
    updatedAt: new Date().toISOString(),
  };

  await writeDatabase({
    ...database,
    diaryEntries: database.diaryEntries.map((candidate) => (candidate.id === id ? updated : candidate)),
  });
  await deleteImages(getUploadedPhotoIds(entry.photos.filter((photo) => !request.photoImageIds.includes(photo.id))));

  return toDiaryEntry(updated);
}

export async function deleteDiaryEntry(stampId: Stamp["id"], id: DiaryEntry["id"]) {
  const { database, entry } = await findStoredEntry(stampId, id);

  await writeDatabase({ ...database, diaryEntries: database.diaryEntries.filter((candidate) => candidate.id !== id) });
  await deleteImages(getUploadedPhotoIds(entry.photos));

  return undefined;
}
