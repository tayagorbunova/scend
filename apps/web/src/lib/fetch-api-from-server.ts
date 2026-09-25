import "server-only";

import { cookies } from "next/headers";
import { API_URL } from "./api-url";

export async function fetchApiFromServer(path: `/${string}`) {
  const cookieStore = await cookies();

  return fetch(`${API_URL}${path}`, {
    headers: { cookie: cookieStore.toString() },
    cache: "no-store",
  });
}
