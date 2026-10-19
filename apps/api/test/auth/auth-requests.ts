import { randomUUID } from "node:crypto";

const TEST_PASSWORD = "test-password-123";

export function createSignUpBody(name: string) {
  return { name, email: `${randomUUID()}@example.com`, password: TEST_PASSWORD };
}

export function createBrowserHeaders(origin: string, site: "same-site" | "cross-site") {
  return {
    Origin: origin,
    "Sec-Fetch-Site": site,
    "Sec-Fetch-Mode": "cors",
    "Sec-Fetch-Dest": "empty",
  };
}
