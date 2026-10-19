import { BadRequestException, NotFoundException } from "@nestjs/common";
import { describe, expect, it } from "vitest";
import { ApiException } from "./api-exception.ts";
import { toApiError } from "./to-api-error.ts";

function createDatabaseError(code: string) {
  return new Error("Failed query", { cause: Object.assign(new Error("database error"), { code }) });
}

describe("toApiError", () => {
  it("keeps the status, code and message of an ApiException", () => {
    const error = toApiError(new ApiException(400, "NAME_NEEDS_LETTER", "Use a letter."));

    expect(error).toEqual({
      status: 400,
      body: { code: "NAME_NEEDS_LETTER", message: "Use a letter." },
    });
  });

  it("joins the validation messages of a failed request into one INVALID_REQUEST message", () => {
    const error = toApiError(new BadRequestException(["query: Too small", "query: Required"]));

    expect(error).toEqual({
      status: 400,
      body: { code: "INVALID_REQUEST", message: "query: Too small; query: Required" },
    });
  });

  it("names other HTTP errors by their status", () => {
    expect(toApiError(new NotFoundException("Cannot GET /nope")).body.code).toBe("NOT_FOUND");
  });

  it("maps a unique violation to 409, never 500", () => {
    expect(toApiError(createDatabaseError("23505"))).toMatchObject({
      status: 409,
      body: { code: "CONFLICT" },
    });
  });

  it("maps a foreign key violation to 400, never 500", () => {
    expect(toApiError(createDatabaseError("23503"))).toMatchObject({
      status: 400,
      body: { code: "INVALID_REFERENCE" },
    });
  });

  it("answers anything else with a 500 that reveals no details", () => {
    expect(toApiError(new Error("connection string: postgres://secret"))).toEqual({
      status: 500,
      body: { code: "INTERNAL_ERROR", message: "Something went wrong." },
    });
  });
});
