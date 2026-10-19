import { Logger } from "@nestjs/common";
import { afterEach, assert, beforeEach, describe, expect, it, type MockInstance, vi } from "vitest";
import { BackgroundRemover, type PreparedPhoto } from "./background-remover.ts";

type PhotoroomAnswer = (signal: AbortSignal) => Promise<Response>;

type PhotoroomRequest = {
  url: string;
  init: RequestInit;
};

const API_KEY = "sandbox_test-key";
const PHOTO: PreparedPhoto = { data: Buffer.from("prepared photo"), type: "image/jpeg" };
const CUTOUT = Buffer.from("cutout");

function answerWith(status: number, headers: HeadersInit = {}): PhotoroomAnswer {
  const body = status === 200 ? new Uint8Array(CUTOUT) : '{"detail":"Photoroom error"}';

  return () => Promise.resolve(new Response(body, { status, headers }));
}

function dropConnection(): PhotoroomAnswer {
  return () => Promise.reject(new TypeError("fetch failed"));
}

function neverAnswer(): PhotoroomAnswer {
  return (signal) =>
    new Promise((_resolve, reject) => {
      signal.addEventListener("abort", () =>
        reject(new DOMException("This operation was aborted", "AbortError")),
      );
    });
}

function stubPhotoroom(...answers: PhotoroomAnswer[]) {
  const requests: PhotoroomRequest[] = [];

  vi.stubGlobal("fetch", (url: string, init: RequestInit) => {
    requests.push({ url, init });
    const answer = answers.shift();

    if (!answer || !init.signal) {
      throw new Error("Unexpected Photoroom request");
    }

    return answer(init.signal);
  });

  return requests;
}

async function removeBackground() {
  const remover = new BackgroundRemover({ photoroom: { apiKey: API_KEY } });
  const result = remover.removeBackground(PHOTO);
  await vi.runAllTimersAsync();

  return result;
}

describe("BackgroundRemover", () => {
  let warn: MockInstance<Logger["warn"]>;

  beforeEach(() => {
    vi.useFakeTimers();
    warn = vi.spyOn(Logger.prototype, "warn").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("sends the photo to Photoroom with the key, asking for a cropped WebP cutout", async () => {
    const requests = stubPhotoroom(answerWith(200));

    await removeBackground();

    const [request] = requests;
    assert(request, "Photoroom was not called");
    const { url, init } = request;
    const form = init.body as FormData;
    const imageFile = form.get("image_file") as File;

    expect(url).toBe("https://sdk.photoroom.com/v1/segment");
    expect(init.method).toBe("POST");
    expect(new Headers(init.headers).get("x-api-key")).toBe(API_KEY);
    expect(form.get("crop")).toBe("true");
    expect(form.get("format")).toBe("webp");
    expect(imageFile.type).toBe("image/jpeg");
    expect(Buffer.from(await imageFile.arrayBuffer())).toEqual(PHOTO.data);
  });

  it("returns the cutout and its uncertainty score", async () => {
    stubPhotoroom(answerWith(200, { "x-uncertainty-score": "0.42" }));

    await expect(removeBackground()).resolves.toEqual({
      status: "removed",
      cutout: CUTOUT,
      uncertaintyScore: 0.42,
    });
  });

  it.each<{ case: string; headers: HeadersInit }>([
    {
      case: "Photoroom answers -1, as it does for some photos of people",
      headers: { "x-uncertainty-score": "-1" },
    },
    { case: "the header is missing", headers: {} },
  ])("returns no uncertainty score when $case", async ({ headers }) => {
    stubPhotoroom(answerWith(200, headers));

    await expect(removeBackground()).resolves.toMatchObject({
      status: "removed",
      uncertaintyScore: null,
    });
  });

  it.each([429, 500, 503])("retries once after a %i answer", async (status) => {
    const requests = stubPhotoroom(answerWith(status), answerWith(200));

    await expect(removeBackground()).resolves.toMatchObject({ status: "removed" });
    expect(requests).toHaveLength(2);
  });

  it("retries once after a network error", async () => {
    const requests = stubPhotoroom(dropConnection(), answerWith(200));

    await expect(removeBackground()).resolves.toMatchObject({ status: "removed" });
    expect(requests).toHaveLength(2);
  });

  it("reports Photoroom as unavailable when the retry fails too", async () => {
    const requests = stubPhotoroom(answerWith(503), dropConnection());

    await expect(removeBackground()).resolves.toEqual({ status: "unavailable" });
    expect(requests).toHaveLength(2);
  });

  it.each([401, 402, 403])(
    "reports Photoroom as unavailable without retrying after a %i answer, because it means an account problem",
    async (status) => {
      const requests = stubPhotoroom(answerWith(status));

      await expect(removeBackground()).resolves.toEqual({ status: "unavailable" });
      expect(requests).toHaveLength(1);
    },
  );

  it.each([400, 415, 422])(
    "reports the photo as rejected without retrying after a %i answer",
    async (status) => {
      const requests = stubPhotoroom(answerWith(status));

      await expect(removeBackground()).resolves.toEqual({ status: "rejected" });
      expect(requests).toHaveLength(1);
    },
  );

  it("gives up after 30 seconds without retrying", async () => {
    const startedAt = Date.now();
    const requests = stubPhotoroom(neverAnswer());

    await expect(removeBackground()).resolves.toEqual({ status: "too_slow" });
    expect(Date.now() - startedAt).toBe(30_000);
    expect(requests).toHaveLength(1);
  });

  it("keeps the 30-second limit across the retry", async () => {
    const startedAt = Date.now();
    const requests = stubPhotoroom(answerWith(500), neverAnswer());

    await expect(removeBackground()).resolves.toEqual({ status: "too_slow" });
    expect(Date.now() - startedAt).toBe(30_000);
    expect(requests).toHaveLength(2);
  });

  it("logs Photoroom's answer when a request fails, so an account problem can be diagnosed", async () => {
    stubPhotoroom(answerWith(402));

    await removeBackground();

    expect(warn).toHaveBeenCalledWith(expect.stringContaining('402: {"detail":"Photoroom error"}'));
  });
});
