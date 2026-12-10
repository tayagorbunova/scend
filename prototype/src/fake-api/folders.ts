import {
  writeFolderSchema,
  type Folder,
  type FolderSummary,
  type FolderSummaryList,
  type MoveStampRequest,
  type Stamp,
  type WriteFolderRequest,
} from "@scend/contracts";
import { ApiError } from "@/lib/api/api-error";
import { readDatabase, writeDatabase, type StoredFolder } from "./database";
import { listStamps, placeAfter } from "./stamps";

const PREVIEW_STAMPS_COUNT = 6;

async function readSavedStamps() {
  return (await listStamps("saved")).items;
}

// Like the real API, a folder keeps its own order and shows only saved stamps: deleted stamps and drafts drop out.
function folderStamps(folder: StoredFolder, saved: Stamp[]) {
  const savedById = new Map(saved.map((stamp) => [stamp.id, stamp]));

  return folder.stampIds.flatMap((id) => savedById.get(id) ?? []);
}

// Stamps added to a folder go first, in collection order.
function inCollectionOrder(ids: Stamp["id"][], saved: Stamp[]) {
  return saved.map((stamp) => stamp.id).filter((id) => ids.includes(id));
}

async function findStoredFolder(id: Folder["id"]) {
  const database = await readDatabase();
  const folder = database.folders.find((candidate) => candidate.id === id);

  if (!folder) {
    throw new ApiError(404, "FOLDER_NOT_FOUND");
  }

  return { database, folder };
}

async function parseWriteRequest(body: WriteFolderRequest) {
  const parsed = writeFolderSchema.safeParse(body);

  if (!parsed.success) {
    throw new ApiError(400, "INVALID_REQUEST");
  }

  const savedIds = new Set((await readSavedStamps()).map((stamp) => stamp.id));

  if (parsed.data.stampIds.some((id) => !savedIds.has(id))) {
    throw new ApiError(400, "FOLDER_STAMP_UNAVAILABLE");
  }

  return parsed.data;
}

async function toFolder(folder: StoredFolder): Promise<Folder> {
  return { id: folder.id, name: folder.name, color: folder.color, stamps: folderStamps(folder, await readSavedStamps()) };
}

export async function listFolders(): Promise<FolderSummaryList> {
  const database = await readDatabase();
  const saved = await readSavedStamps();
  const items = database.folders
    .toSorted((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((folder): FolderSummary => {
      const stamps = folderStamps(folder, saved);

      return {
        id: folder.id,
        name: folder.name,
        color: folder.color,
        total: stamps.length,
        previewStamps: stamps.slice(0, PREVIEW_STAMPS_COUNT),
      };
    });

  return { items };
}

export async function getFolder(id: Folder["id"]) {
  const { folder } = await findStoredFolder(id);

  return toFolder(folder);
}

export async function createFolder(body: WriteFolderRequest) {
  const request = await parseWriteRequest(body);
  const database = await readDatabase();
  const folder: StoredFolder = {
    id: crypto.randomUUID(),
    ...request,
    stampIds: inCollectionOrder(request.stampIds, await readSavedStamps()),
    createdAt: new Date().toISOString(),
  };

  await writeDatabase({ ...database, folders: [...database.folders, folder] });

  return toFolder(folder);
}

export async function updateFolder(id: Folder["id"], body: WriteFolderRequest) {
  const request = await parseWriteRequest(body);
  const { database, folder } = await findStoredFolder(id);
  const saved = await readSavedStamps();
  const savedIds = new Set(saved.map((stamp) => stamp.id));
  const kept = folder.stampIds.filter((stampId) => request.stampIds.includes(stampId) || !savedIds.has(stampId));
  const added = request.stampIds.filter((stampId) => !folder.stampIds.includes(stampId));
  const updated: StoredFolder = { ...folder, ...request, stampIds: [...inCollectionOrder(added, saved), ...kept] };

  await writeDatabase({
    ...database,
    folders: database.folders.map((candidate) => (candidate.id === id ? updated : candidate)),
  });

  return toFolder(updated);
}

export async function moveFolderStamp(id: Folder["id"], stampId: Stamp["id"], { afterId }: MoveStampRequest) {
  const { database, folder } = await findStoredFolder(id);
  const ids = folderStamps(folder, await readSavedStamps()).map((stamp) => stamp.id);

  if (!ids.includes(stampId)) {
    throw new ApiError(404, "STAMP_NOT_FOUND");
  }

  if (afterId !== null && (afterId === stampId || !ids.includes(afterId))) {
    throw new ApiError(400, "AFTER_STAMP_UNAVAILABLE");
  }

  const hidden = folder.stampIds.filter((candidate) => !ids.includes(candidate));
  const moved: StoredFolder = { ...folder, stampIds: [...placeAfter(ids, stampId, afterId), ...hidden] };

  await writeDatabase({
    ...database,
    folders: database.folders.map((candidate) => (candidate.id === id ? moved : candidate)),
  });

  return undefined;
}

export async function deleteFolder(id: Folder["id"]) {
  const { database } = await findStoredFolder(id);

  await writeDatabase({ ...database, folders: database.folders.filter((folder) => folder.id !== id) });

  return undefined;
}
