import { HttpStatus, Inject, Injectable } from "@nestjs/common";
import type { CanActivate, ExecutionContext } from "@nestjs/common";
import type { IncomingMessage } from "node:http";
import { CONFIG, type Config } from "../config/index.ts";
import { ApiException } from "../errors/index.ts";

const WRITE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

@Injectable()
export class OriginGuard implements CanActivate {
  constructor(@Inject(CONFIG) private readonly config: Config) {}

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<IncomingMessage>();

    if (!WRITE_METHODS.has(request.method ?? "")) {
      return true;
    }

    if (request.headers.origin !== this.config.webOrigin) {
      throw new ApiException(
        HttpStatus.FORBIDDEN,
        "FORBIDDEN",
        "Requests must come from the Scend web app.",
      );
    }

    return true;
  }
}
