import { describe, expect, it } from "vitest";
import { assertTestDatabase } from "./assert-test-database.ts";

const SERVER_URL = "postgresql://scend:scend_local@127.0.0.1:5432";

describe("assertTestDatabase", () => {
  it("accepts the scend_test database", () => {
    expect(() => assertTestDatabase(`${SERVER_URL}/scend_test`)).not.toThrow();
  });

  it("refuses the development database, which e2e runs would wipe", () => {
    expect(() => assertTestDatabase(`${SERVER_URL}/scend`)).toThrow('not "scend"');
  });

  it("refuses a database whose name only starts with scend_test", () => {
    expect(() => assertTestDatabase(`${SERVER_URL}/scend_test_old`)).toThrow();
  });

  it("refuses a URL without a database name, because PostgreSQL would fall back to the user's database", () => {
    expect(() => assertTestDatabase(SERVER_URL)).toThrow();
  });
});
