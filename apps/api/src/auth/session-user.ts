import type { IncomingMessage } from "node:http";
import type { Auth } from "./create-auth.ts";

export type SessionUser = Auth["$Infer"]["Session"]["user"];

export type RequestWithUser = IncomingMessage & {
  user?: SessionUser;
};
