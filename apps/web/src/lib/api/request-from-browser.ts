import { request, type ApiPath } from "./request";

type JsonInit = Omit<RequestInit, "body"> & {
  json?: unknown;
  body?: FormData;
};

export function requestFromBrowser<T>(path: ApiPath, { json, ...init }: JsonInit = {}) {
  if (json === undefined) {
    return request<T>(path, { ...init, credentials: "include" });
  }

  return request<T>(path, {
    ...init,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(json),
  });
}
