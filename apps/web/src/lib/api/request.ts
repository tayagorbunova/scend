import { API_URL } from "./api-url";
import { ApiError } from "./api-error";

export type ApiPath = `/${string}`;

export async function request<T>(path: ApiPath, init: RequestInit) {
  const response = await fetch(`${API_URL}${path}`, init);

  if (!response.ok) {
    throw new ApiError(response.status);
  }

  return (await response.json()) as T;
}
