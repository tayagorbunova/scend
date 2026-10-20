import { API_URL } from "./api-url";
import { ApiError } from "./api-error";

const NO_CONTENT = 204;

export type ApiPath = `/${string}`;

async function readErrorCode(response: Response) {
  try {
    const body: unknown = await response.json();

    if (
      typeof body === "object" &&
      body !== null &&
      "code" in body &&
      typeof body.code === "string"
    ) {
      return body.code;
    }
  } catch {
    return null;
  }

  return null;
}

export async function request<T>(path: ApiPath, init: RequestInit) {
  const response = await fetch(`${API_URL}${path}`, init);

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorCode(response));
  }

  if (response.status === NO_CONTENT) {
    return undefined as T;
  }

  return (await response.json()) as T;
}
