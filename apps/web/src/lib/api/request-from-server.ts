import "server-only";

import { cookies } from "next/headers";
import { request, type ApiPath } from "./request";

export async function requestFromServer<T>(path: ApiPath) {
  const cookieStore = await cookies();

  return request<T>(path, { headers: { cookie: cookieStore.toString() } });
}
