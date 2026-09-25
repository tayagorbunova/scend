import { ForbiddenException, Injectable } from "@nestjs/common";
import type { CanActivate, ExecutionContext } from "@nestjs/common";
import type { Request } from "express";
import { AuthService } from "./auth.service.ts";

const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

@Injectable()
export class OriginGuard implements CanActivate {
  constructor(private readonly authService: AuthService) {}

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();

    if (!STATE_CHANGING_METHODS.has(request.method)) {
      return true;
    }

    if (request.headers.origin !== this.authService.config.webOrigin) {
      throw new ForbiddenException("Request origin not allowed");
    }

    return true;
  }
}
