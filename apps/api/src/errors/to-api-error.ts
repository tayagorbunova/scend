import { HttpException, HttpStatus } from "@nestjs/common";
import type { ApiErrorBody } from "@scend/contracts";
import { ApiException } from "./api.exception.ts";
import {
  FOREIGN_KEY_VIOLATION,
  findPostgresError,
  UNIQUE_VIOLATION,
} from "./find-postgres-error.ts";

const FIRST_CLIENT_ERROR_STATUS = 400;
export const FIRST_SERVER_ERROR_STATUS = 500;

const CODES_BY_STATUS: Partial<Record<number, string>> = {
  [HttpStatus.BAD_REQUEST]: "INVALID_REQUEST",
  [HttpStatus.UNAUTHORIZED]: "UNAUTHORIZED",
  [HttpStatus.FORBIDDEN]: "FORBIDDEN",
  [HttpStatus.NOT_FOUND]: "NOT_FOUND",
  [HttpStatus.CONFLICT]: "CONFLICT",
  [HttpStatus.PAYLOAD_TOO_LARGE]: "TOO_LARGE",
};

type ApiError = {
  status: number;
  body: ApiErrorBody;
};

function readClientError(error: unknown) {
  if (
    error instanceof Error &&
    "status" in error &&
    typeof error.status === "number" &&
    error.status >= FIRST_CLIENT_ERROR_STATUS &&
    error.status < FIRST_SERVER_ERROR_STATUS &&
    "expose" in error &&
    error.expose === true
  ) {
    return { status: error.status, message: error.message };
  }

  return undefined;
}

function readHttpMessage(exception: HttpException) {
  const response = exception.getResponse();

  if (typeof response === "object" && "message" in response) {
    const { message } = response;

    if (Array.isArray(message)) {
      return message.join("; ");
    }

    return String(message);
  }

  return exception.message;
}

export function toApiError(exception: unknown): ApiError {
  if (exception instanceof ApiException) {
    return {
      status: exception.getStatus(),
      body: { code: exception.code, message: exception.message },
    };
  }

  if (exception instanceof HttpException) {
    const status = exception.getStatus();

    return {
      status,
      body: { code: CODES_BY_STATUS[status] ?? "ERROR", message: readHttpMessage(exception) },
    };
  }

  const clientError = readClientError(exception);

  if (clientError) {
    return {
      status: clientError.status,
      body: { code: CODES_BY_STATUS[clientError.status] ?? "ERROR", message: clientError.message },
    };
  }

  const postgresErrorCode = findPostgresError(exception)?.code;

  if (postgresErrorCode === UNIQUE_VIOLATION) {
    return {
      status: HttpStatus.CONFLICT,
      body: { code: "CONFLICT", message: "This conflicts with something that already exists." },
    };
  }

  if (postgresErrorCode === FOREIGN_KEY_VIOLATION) {
    return {
      status: HttpStatus.BAD_REQUEST,
      body: { code: "INVALID_REFERENCE", message: "This refers to something that doesn't exist." },
    };
  }

  return {
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    body: { code: "INTERNAL_ERROR", message: "Something went wrong." },
  };
}
