import {
  stampListLimitSchema,
  stampStatusSchema,
  type AddFragranceRequest,
  type CreateStampRequest,
  type MoveStampRequest,
  type UpdateStampRequest,
  type WriteDiaryEntryRequest,
  type WriteFolderRequest,
  type WriteWearRequest,
} from "@scend/contracts";
import { ApiError } from "@/lib/api/api-error";
import { createFolder, deleteFolder, getFolder, listFolders, moveFolderStamp, updateFolder } from "./folders";
import { createDiaryEntry, deleteDiaryEntry, listDiaryEntries, updateDiaryEntry } from "./diary";
import { readUploadedFile, storeDiaryPhoto, storePhoto, storeStampPicture } from "./images";
import { ensureSeeded } from "./seed";
import { readSession } from "./session";
import {
  addFragranceForStamp,
  createStamp,
  deleteStamp,
  getStamp,
  listStamps,
  moveStamp,
  searchFragrancesForStamp,
  updateStamp,
} from "./stamps";
import { createWear, deleteWear, getWear, listWears, updateWear } from "./wears";

export type FakeRequestInit = {
  method?: string;
  json?: unknown;
  body?: FormData;
  signal?: AbortSignal | null;
};

type FakeRequest = {
  url: URL;
  json: unknown;
  body: FormData | undefined;
  id: string;
  // A second captured segment, such as a diary entry under its stamp.
  childId: string;
};

type FakeRoute = {
  method: string;
  path: RegExp;
  delayMs: number;
  handle: (request: FakeRequest) => Promise<unknown>;
};

const READ_DELAY_MS = 0;
const SEARCH_DELAY_MS = 120;
const WRITE_DELAY_MS = 400;
const UPLOAD_DELAY_MS = 900;
const INSUFFICIENT_STORAGE = 507;

function parseQuery<T>(schema: { safeParse: (value: unknown) => { success: true; data: T } | { success: false } }, value: unknown) {
  const parsed = schema.safeParse(value);

  if (!parsed.success) {
    throw new ApiError(400, "INVALID_REQUEST");
  }

  return parsed.data;
}

function listStampsFor(url: URL) {
  const limit = url.searchParams.get("limit");

  return listStamps(
    parseQuery(stampStatusSchema, url.searchParams.get("status")),
    limit === null ? null : parseQuery(stampListLimitSchema, limit),
  );
}

const ROUTES: FakeRoute[] = [
  {
    method: "GET",
    path: /^\/api\/auth\/get-session$/,
    delayMs: READ_DELAY_MS,
    handle: async () => readSession(),
  },
  { method: "GET", path: /^\/folders$/, delayMs: READ_DELAY_MS, handle: () => listFolders() },
  { method: "GET", path: /^\/folders\/([^/]+)$/, delayMs: READ_DELAY_MS, handle: ({ id }) => getFolder(id) },
  {
    method: "POST",
    path: /^\/folders$/,
    delayMs: WRITE_DELAY_MS,
    handle: ({ json }) => createFolder(json as WriteFolderRequest),
  },
  {
    method: "PUT",
    path: /^\/folders\/([^/]+)$/,
    delayMs: WRITE_DELAY_MS,
    handle: ({ id, json }) => updateFolder(id, json as WriteFolderRequest),
  },
  { method: "DELETE", path: /^\/folders\/([^/]+)$/, delayMs: WRITE_DELAY_MS, handle: ({ id }) => deleteFolder(id) },
  {
    method: "PUT",
    path: /^\/folders\/([^/]+)\/stamps\/([^/]+)\/position$/,
    delayMs: WRITE_DELAY_MS,
    handle: ({ id, childId, json }) => moveFolderStamp(id, childId, json as MoveStampRequest),
  },
  {
    method: "GET",
    path: /^\/wears$/,
    delayMs: SEARCH_DELAY_MS,
    handle: ({ url }) => listWears(url.searchParams.get("cursor"), url.searchParams.get("stampId")),
  },
  { method: "GET", path: /^\/wears\/([^/]+)$/, delayMs: READ_DELAY_MS, handle: ({ id }) => getWear(id) },
  {
    method: "POST",
    path: /^\/wears$/,
    delayMs: WRITE_DELAY_MS,
    handle: ({ json }) => createWear(json as WriteWearRequest),
  },
  {
    method: "PUT",
    path: /^\/wears\/([^/]+)$/,
    delayMs: WRITE_DELAY_MS,
    handle: ({ id, json }) => updateWear(id, json as WriteWearRequest),
  },
  { method: "DELETE", path: /^\/wears\/([^/]+)$/, delayMs: WRITE_DELAY_MS, handle: ({ id }) => deleteWear(id) },
  {
    method: "GET",
    path: /^\/stamps\/([^/]+)\/diary-entries$/,
    delayMs: SEARCH_DELAY_MS,
    handle: ({ id }) => listDiaryEntries(id),
  },
  {
    method: "POST",
    path: /^\/stamps\/([^/]+)\/diary-entries$/,
    delayMs: WRITE_DELAY_MS,
    handle: ({ id, json }) => createDiaryEntry(id, json as WriteDiaryEntryRequest),
  },
  {
    method: "PUT",
    path: /^\/stamps\/([^/]+)\/diary-entries\/([^/]+)$/,
    delayMs: WRITE_DELAY_MS,
    handle: ({ id, childId, json }) => updateDiaryEntry(id, childId, json as WriteDiaryEntryRequest),
  },
  {
    method: "DELETE",
    path: /^\/stamps\/([^/]+)\/diary-entries\/([^/]+)$/,
    delayMs: WRITE_DELAY_MS,
    handle: ({ id, childId }) => deleteDiaryEntry(id, childId),
  },
  { method: "GET", path: /^\/stamps$/, delayMs: READ_DELAY_MS, handle: ({ url }) => listStampsFor(url) },
  {
    method: "PUT",
    path: /^\/stamps\/([^/]+)\/position$/,
    delayMs: WRITE_DELAY_MS,
    handle: ({ id, json }) => moveStamp(id, json as MoveStampRequest),
  },
  {
    method: "GET",
    path: /^\/stamps\/fragrance-search$/,
    delayMs: SEARCH_DELAY_MS,
    handle: ({ url }) => searchFragrancesForStamp(url.searchParams.get("query") ?? ""),
  },
  {
    method: "POST",
    path: /^\/stamps\/fragrances$/,
    delayMs: WRITE_DELAY_MS,
    handle: ({ json }) => addFragranceForStamp(json as AddFragranceRequest),
  },
  {
    method: "GET",
    path: /^\/stamps\/([^/]+)$/,
    delayMs: READ_DELAY_MS,
    handle: ({ id }) => getStamp(id),
  },
  {
    method: "POST",
    path: /^\/stamps$/,
    delayMs: WRITE_DELAY_MS,
    handle: ({ json }) => createStamp(json as CreateStampRequest),
  },
  {
    method: "PATCH",
    path: /^\/stamps\/([^/]+)$/,
    delayMs: WRITE_DELAY_MS,
    handle: ({ id, json }) => updateStamp(id, json as UpdateStampRequest),
  },
  {
    method: "DELETE",
    path: /^\/stamps\/([^/]+)$/,
    delayMs: WRITE_DELAY_MS,
    handle: ({ id }) => deleteStamp(id),
  },
  {
    method: "POST",
    path: /^\/images\/photos$/,
    delayMs: UPLOAD_DELAY_MS,
    handle: ({ body }) => storePhoto(readUploadedFile(body)),
  },
  {
    method: "POST",
    path: /^\/images\/diary-photos$/,
    delayMs: UPLOAD_DELAY_MS,
    handle: ({ body }) => storeDiaryPhoto(readUploadedFile(body)),
  },
  {
    method: "POST",
    path: /^\/images\/stamp-pictures$/,
    delayMs: WRITE_DELAY_MS,
    handle: ({ body }) => storeStampPicture(readUploadedFile(body)),
  },
];

function wait(delayMs: number, signal: AbortSignal | null | undefined) {
  return new Promise<void>((resolve, reject) => {
    signal?.throwIfAborted();

    const timer = setTimeout(resolve, delayMs);

    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(timer);
        reject(signal.reason);
      },
      { once: true },
    );
  });
}

function isStorageFull(error: unknown) {
  return error instanceof DOMException && error.name === "QuotaExceededError";
}

export async function handleFakeRequest(path: string, init: FakeRequestInit = {}) {
  const url = new URL(path, window.location.origin);
  const method = init.method?.toUpperCase() ?? "GET";

  for (const route of ROUTES) {
    const match = route.method === method ? route.path.exec(url.pathname) : null;

    if (!match) {
      continue;
    }

    await ensureSeeded();
    await wait(route.delayMs, init.signal);

    try {
      return await route.handle({
        url,
        json: init.json,
        body: init.body,
        id: decodeURIComponent(match[1] ?? ""),
        childId: decodeURIComponent(match[2] ?? ""),
      });
    } catch (error) {
      if (isStorageFull(error)) {
        throw new ApiError(INSUFFICIENT_STORAGE, "STORAGE_FULL");
      }

      throw error;
    }
  }

  throw new ApiError(404, "NOT_FOUND");
}
