import { HttpStatus } from "@nestjs/common";
import type { ApiException } from "../../errors/api.exception.ts";

export const STAMP_NOT_FOUND_ERROR: ConstructorParameters<typeof ApiException> = [
  HttpStatus.NOT_FOUND,
  "STAMP_NOT_FOUND",
  "Stamp not found",
];
