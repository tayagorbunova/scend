import type { AddFragranceRequest, CreateStampRequest, UpdateStampRequest } from "@scend/contracts";
import { ApiError } from "@/lib/api/api-error";
import { readUploadedFile, storePhoto, storeStampPicture } from "./images";
import { ensureSeeded } from "./seed";
import {
  addFragranceForStamp,
  createStamp,
  deleteStamp,
  getStamp,
  listStamps,
  searchFragrancesForStamp,
  updateStamp,
} from "./stamps";
import { listWears } from "./wears";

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

const ROUTES: FakeRoute[] = [
  {
    method: "GET",
    path: /^\/wears$/,
    delayMs: SEARCH_DELAY_MS,
    handle: ({ url }) => listWears(url.searchParams.get("cursor")),
  },
  { method: "GET", path: /^\/stamps$/, delayMs: READ_DELAY_MS, handle: () => listStamps() },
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
