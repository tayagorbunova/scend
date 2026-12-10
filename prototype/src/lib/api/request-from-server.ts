import { handleFakeRequest } from "@/fake-api/handle-fake-request";
import type { ApiPath } from "./request";

export function requestFromServer<T>(path: ApiPath) {
  return handleFakeRequest(path) as Promise<T>;
}
