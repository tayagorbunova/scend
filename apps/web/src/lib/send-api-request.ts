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

export async function sendApiRequest(method: ChangingMethod, path: `/${string}`, body?: unknown) {
  const hasBody = body !== undefined;

  const response = await fetch(`${API_URL}${path}`, {
    method,
    credentials: "include",
    headers: hasBody ? { "Content-Type": "application/json" } : undefined,
    body: hasBody ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }

  return response;
}
