import { handleFakeRequest, type FakeRequestInit } from "@/fake-api/handle-fake-request";

export type ApiPath = `/${string}`;

export function requestFromBrowser<T>(path: ApiPath, init: FakeRequestInit = {}) {
  return handleFakeRequest(path, init) as Promise<T>;
}
