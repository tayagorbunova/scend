import "server-only";

import { redirect } from "next/navigation";
import { ApiError } from "@/lib/api/api-error";
import type { ApiPath } from "@/lib/api/request";
import { requestFromServer } from "@/lib/api/request-from-server";
import { LOGIN_ROUTE } from "@/lib/routes";

const UNAUTHORIZED_STATUS = 401;

export async function requestForSessionUser<T>(path: ApiPath) {
  try {
    return await requestFromServer<T>(path);
  } catch (error) {
    if (error instanceof ApiError && error.status === UNAUTHORIZED_STATUS) {
      redirect(LOGIN_ROUTE);
    }

    throw error;
  }
}
