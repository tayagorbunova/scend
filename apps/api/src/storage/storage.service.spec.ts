import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StorageService } from "./storage.service.ts";

const STORAGE_CONFIG = {
  storage: {
    endpoint: "https://account-id.r2.cloudflarestorage.com",
    bucket: "scend-dev",
    accessKeyId: "test-access-key-id",
    secretAccessKey: "test-secret-access-key",
  },
};
const KEY = "users/user-id/image-id.webp";

describe("StorageService", () => {
  let storage: StorageService;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    storage = new StorageService(STORAGE_CONFIG);
  });

  afterEach(() => {
    storage.onApplicationShutdown();
    vi.useRealTimers();
  });

  it("signs links that last 2 hours from the start of the hour", async () => {
    vi.setSystemTime(new Date("2026-10-19T10:20:00Z"));

    const url = new URL(await storage.createSignedReadUrl(KEY));

    expect(url.searchParams.get("X-Amz-Date")).toBe("20261019T100000Z");
    expect(url.searchParams.get("X-Amz-Expires")).toBe("7200");
  });

  it("gives the same link all hour, so browsers can cache the image instead of paying for another read", async () => {
    vi.setSystemTime(new Date("2026-10-19T10:00:00Z"));
    const first = await storage.createSignedReadUrl(KEY);

    vi.setSystemTime(new Date("2026-10-19T10:59:59Z"));
    const sameHour = await storage.createSignedReadUrl(KEY);

    vi.setSystemTime(new Date("2026-10-19T11:00:00Z"));
    const nextHour = await storage.createSignedReadUrl(KEY);

    expect(sameHour).toBe(first);
    expect(nextHour).not.toBe(first);
  });
});
