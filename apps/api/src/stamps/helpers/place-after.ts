import { HttpStatus } from "@nestjs/common";
import type { ApiException } from "../../errors/api.exception.ts";

export const AFTER_STAMP_UNAVAILABLE_ERROR: ConstructorParameters<typeof ApiException> = [
  HttpStatus.BAD_REQUEST,
  "AFTER_STAMP_UNAVAILABLE",
  "afterId must be another stamp in the same list",
];

export function placeAfter(ids: string[], id: string, afterId: string | null) {
  const rest = ids.filter((candidate) => candidate !== id);
  const index = afterId === null ? 0 : rest.indexOf(afterId) + 1;

  return [...rest.slice(0, index), id, ...rest.slice(index)];
}
