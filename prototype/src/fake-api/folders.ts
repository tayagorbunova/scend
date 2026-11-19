import {
  writeFolderSchema,
  type Folder,
  type FolderSummary,
  type FolderSummaryList,
  type Stamp,
  type WriteFolderRequest,
} from "@scend/contracts";
import { ApiError } from "@/lib/api/api-error";
import { applyOrder, readDatabase, writeDatabase, type StoredFolder } from "./database";
import { listStamps } from "./stamps";

const LATEST_STAMPS_COUNT = 6;

// Like the real API, a folder shows only saved stamps, in its own order: deleted stamps and drafts drop out.
async function readSavedStamps() {
  const { items } = await listStamps();

  return items.filter((stamp) => stamp.status === "saved");
}

function folderStamps(folder: StoredFolder, saved: Stamp[]) {
  return applyOrder(
    saved.filter((stamp) => folder.stampIds.includes(stamp.id)),
    folder.order,
  );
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
        latestStamps: stamps.slice(0, LATEST_STAMPS_COUNT),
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
  const folder: StoredFolder = { id: crypto.randomUUID(), ...request, createdAt: new Date().toISOString() };

  await writeDatabase({ ...database, folders: [...database.folders, folder] });

  return toFolder(folder);
}

export async function updateFolder(id: Folder["id"], body: WriteFolderRequest) {
  const request = await parseWriteRequest(body);
  const { database, folder } = await findStoredFolder(id);
  const updated: StoredFolder = { ...folder, ...request };

  await writeDatabase({
    ...database,
    folders: database.folders.map((candidate) => (candidate.id === id ? updated : candidate)),
  });

  return toFolder(updated);
}

export async function orderFolder(id: Folder["id"], stampIds: Stamp["id"][]) {
  const { database, folder } = await findStoredFolder(id);

  await writeDatabase({
    ...database,
    folders: database.folders.map((candidate) => (candidate.id === id ? { ...folder, order: stampIds } : candidate)),
  });

  return undefined;
}

export async function deleteFolder(id: Folder["id"]) {
  const { database } = await findStoredFolder(id);

  await writeDatabase({ ...database, folders: database.folders.filter((folder) => folder.id !== id) });

  return undefined;
}
