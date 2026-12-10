import { handleFakeRequest, type FakeRequestInit } from "@/fake-api/handle-fake-request";
import type { ApiPath } from "./request";

export function requestFromBrowser<T>(path: ApiPath, init: FakeRequestInit = {}) {
  return handleFakeRequest(path, init) as Promise<T>;
}
