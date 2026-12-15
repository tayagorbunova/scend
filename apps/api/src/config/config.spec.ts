import { describe, expect, it } from "vitest";
import { parseCatalogDir, parseConfig, parseDatabaseUrl } from "./config.ts";

const ENVIRONMENT = {
  DATABASE_URL: "postgresql://scend:scend_local@127.0.0.1:5432/scend",
  BETTER_AUTH_SECRET: "a-local-secret-that-is-long-enough",
  BETTER_AUTH_URL: "http://localhost:3001",
  WEB_ORIGIN: "http://localhost:3000",
  PHOTOROOM_API_KEY: "sandbox_local-key",
  R2_ENDPOINT: "https://account-id.r2.cloudflarestorage.com",
  R2_BUCKET: "scend-dev",
  R2_ACCESS_KEY_ID: "local-access-key-id",
  R2_SECRET_ACCESS_KEY: "local-secret-access-key",
};

describe("parseConfig", () => {
  it("reads the auth settings", () => {
    const config = parseConfig(ENVIRONMENT);

    expect(config.webOrigin).toBe("http://localhost:3000");
    expect(config.auth).toEqual({
      secret: "a-local-secret-that-is-long-enough",
      baseUrl: "http://localhost:3001",
    });
  });

  it("reads the Photoroom key", () => {
    const config = parseConfig(ENVIRONMENT);

    expect(config.photoroom).toEqual({ apiKey: "sandbox_local-key" });
  });

  it.each([
    ["missing", undefined],
    ["blank", "  "],
  ])("refuses a %s Photoroom key", (_case, apiKey) => {
    expect(() => parseConfig({ ...ENVIRONMENT, PHOTOROOM_API_KEY: apiKey })).toThrow(
      "PHOTOROOM_API_KEY",
    );
  });

  it("reads the storage settings", () => {
    const config = parseConfig({
      ...ENVIRONMENT,
      R2_ENDPOINT: "https://account-id.r2.cloudflarestorage.com/",
    });

    expect(config.storage).toEqual({
      endpoint: "https://account-id.r2.cloudflarestorage.com",
      bucket: "scend-dev",
      accessKeyId: "local-access-key-id",
      secretAccessKey: "local-secret-access-key",
    });
  });

  it.each(["R2_BUCKET", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"] as const)(
    "refuses a blank %s",
    (name) => {
      expect(() => parseConfig({ ...ENVIRONMENT, [name]: " " })).toThrow(name);
    },
  );

  it.each([
    ["HTTP", "http://account-id.r2.cloudflarestorage.com"],
    ["a path", "https://account-id.r2.cloudflarestorage.com/scend-dev"],
  ])("refuses an R2 endpoint with %s, even in development", (_case, endpoint) => {
    expect(() => parseConfig({ ...ENVIRONMENT, R2_ENDPOINT: endpoint })).toThrow("R2_ENDPOINT");
  });

  it("drops the trailing slash from an origin, because the browser's Origin header never has one", () => {
    const config = parseConfig({ ...ENVIRONMENT, WEB_ORIGIN: "http://localhost:3000/" });

    expect(config.webOrigin).toBe("http://localhost:3000");
  });

  it.each([
    ["a path", "http://localhost:3000/app"],
    ["a query", "http://localhost:3000/?debug=1"],
    ["a fragment", "http://localhost:3000/#top"],
    ["credentials", "http://user:password@localhost:3000"],
    ["a protocol other than HTTP", "ftp://localhost:3000"],
  ])("refuses an origin with %s", (_case, origin) => {
    expect(() => parseConfig({ ...ENVIRONMENT, WEB_ORIGIN: origin })).toThrow("WEB_ORIGIN");
    expect(() => parseConfig({ ...ENVIRONMENT, BETTER_AUTH_URL: origin })).toThrow(
      "BETTER_AUTH_URL",
    );
  });

  it("refuses a secret shorter than 32 characters, even when padded with spaces", () => {
    const secret = ` ${"x".repeat(31)} `;

    expect(() => parseConfig({ ...ENVIRONMENT, BETTER_AUTH_SECRET: secret })).toThrow(
      "BETTER_AUTH_SECRET",
    );
  });

  it("requires HTTPS origins in production", () => {
    expect(() => parseConfig({ ...ENVIRONMENT, NODE_ENV: "production" })).toThrow("HTTPS");

    const config = parseConfig({
      ...ENVIRONMENT,
      NODE_ENV: "production",
      BETTER_AUTH_URL: "https://api.scend.app",
      WEB_ORIGIN: "https://scend.app",
    });

    expect(config.webOrigin).toBe("https://scend.app");
  });

  it("reports an invalid origin in production instead of failing the HTTPS check", () => {
    expect(() =>
      parseConfig({
        ...ENVIRONMENT,
        NODE_ENV: "production",
        BETTER_AUTH_URL: "https://api.scend.app/auth",
        WEB_ORIGIN: "https://scend.app",
      }),
    ).toThrow("BETTER_AUTH_URL");
  });

  it("writes JSON logs only in production, where the host collects them", () => {
    const local = parseConfig(ENVIRONMENT);
    const production = parseConfig({
      ...ENVIRONMENT,
      NODE_ENV: "production",
      BETTER_AUTH_URL: "https://api.scend.app",
      WEB_ORIGIN: "https://scend.app",
    });

    expect(local.logs).toEqual({ json: false });
    expect(production.logs).toEqual({ json: true });
  });
});

describe("parseDatabaseUrl", () => {
  it("reads the database URL without the other variables, because migrations and the seed need only that", () => {
    expect(parseDatabaseUrl({ DATABASE_URL: ENVIRONMENT.DATABASE_URL })).toBe(
      ENVIRONMENT.DATABASE_URL,
    );
  });

  it("refuses a URL without a database name", () => {
    expect(() =>
      parseDatabaseUrl({ DATABASE_URL: "postgresql://scend:scend_local@127.0.0.1:5432" }),
    ).toThrow("DATABASE_URL");
  });
});

describe("parseCatalogDir", () => {
  it("reads the folder of the private catalog checkout", () => {
    expect(parseCatalogDir({ CATALOG_DIR: "../../../scend-catalog" })).toBe(
      "../../../scend-catalog",
    );
  });

  it("refuses to run without it, because the catalog lives in a separate private repo", () => {
    expect(() => parseCatalogDir({})).toThrow("CATALOG_DIR");
  });
});
