import type { Request } from "express";
import type { AuthService } from "./auth.service.js";

export type SessionUser = AuthService["auth"]["$Infer"]["Session"]["user"];

export type AuthenticatedRequest = Request & {
  user?: SessionUser;
};
