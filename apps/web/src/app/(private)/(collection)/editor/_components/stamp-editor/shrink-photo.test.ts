import { afterEach, describe, expect, it, vi } from "vitest";
import { shrinkPhoto } from "./shrink-photo";

type BitmapSize = Pick<ImageBitmap, "width" | "height">;

const PHOTO_BYTES = 1_000_000;

function createPhoto(type: string) {
  return new File([new Uint8Array(PHOTO_BYTES)], "photo", { type });
}

function createBitmap({ width, height }: BitmapSize) {
  return { width, height, close: vi.fn() } as unknown as ImageBitmap;
}

function mockDecodedSize(size: BitmapSize) {
  const createImageBitmap = vi.fn(async (_source: unknown, options?: ImageBitmapOptions) => {
    if (options?.resizeWidth && options.resizeHeight) {
      return createBitmap({ width: options.resizeWidth, height: options.resizeHeight });
    }

    return createBitmap(size);
  });

  vi.stubGlobal("createImageBitmap", createImageBitmap);

  return createImageBitmap;
}

function mockEncodedBytes(bytes: number) {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    drawImage: vi.fn(),
  } as unknown as CanvasRenderingContext2D);

  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((callback, type) => {
    callback(new Blob([new Uint8Array(bytes)], { type }));
  });
}

describe("shrinkPhoto", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("keeps a photo that already fits", async () => {
    mockDecodedSize({ width: 2048, height: 1536 });

    const photo = createPhoto("image/jpeg");

    await expect(shrinkPhoto(photo)).resolves.toBe(photo);
  });

  it("shrinks a large photo to fit its long side and saves it as JPEG", async () => {
    const createImageBitmap = mockDecodedSize({ width: 3024, height: 4032 });
    mockEncodedBytes(300_000);

    const shrunk = await shrinkPhoto(createPhoto("image/jpeg"));

    expect(createImageBitmap.mock.lastCall?.[1]).toEqual({
      resizeWidth: 1536,
      resizeHeight: 2048,
      resizeQuality: "high",
    });
    expect(shrunk.type).toBe("image/jpeg");
    expect(shrunk.size).toBe(300_000);
  });

  it.each(["image/png", "image/webp"])("keeps %s photos lossless", async (type) => {
    mockDecodedSize({ width: 4032, height: 3024 });
    mockEncodedBytes(300_000);

    const shrunk = await shrinkPhoto(createPhoto(type));

    expect(shrunk.type).toBe("image/png");
  });

  it("keeps the original when the shrunk file isn't smaller", async () => {
    mockDecodedSize({ width: 4032, height: 3024 });
    mockEncodedBytes(PHOTO_BYTES);

    const photo = createPhoto("image/webp");

    await expect(shrinkPhoto(photo)).resolves.toBe(photo);
  });

  it("keeps the original when the browser can't read it", async () => {
    vi.stubGlobal("createImageBitmap", vi.fn().mockRejectedValue(new DOMException("Unreadable")));

    const photo = createPhoto("image/heic");

    await expect(shrinkPhoto(photo)).resolves.toBe(photo);
  });
});
