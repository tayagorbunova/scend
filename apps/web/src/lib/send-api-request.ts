import { API_URL } from "./api-url";

type ChangingMethod = "POST" | "PATCH" | "DELETE";

type ApiErrorBody = {
  message?: string | string[];
};

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function readErrorMessage(response: Response) {
  try {
    const body = (await response.json()) as ApiErrorBody;

    if (Array.isArray(body.message)) {
      return body.message.join("; ");
    }

    return body.message ?? response.statusText;
  } catch {
    return response.statusText;
  }
}

function getRequestBody(body: unknown): Pick<RequestInit, "headers" | "body"> {
  if (body === undefined) {
    return {};
  }

  if (body instanceof FormData) {
    return { body };
  }

  return { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

async function requestApi(path: `/${string}`, init: RequestInit) {
  const response = await fetch(`${API_URL}${path}`, { ...init, credentials: "include" });

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }

  return response;
}

export function sendApiRequest(method: ChangingMethod, path: `/${string}`, body?: unknown) {
  return requestApi(path, { method, ...getRequestBody(body) });
}

export function getFromApi(path: `/${string}`, signal: AbortSignal) {
  return requestApi(path, { signal });
}
