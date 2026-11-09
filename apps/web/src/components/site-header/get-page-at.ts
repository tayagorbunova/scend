import { ACCOUNT_ROUTE, HISTORY_ROUTE } from "../../lib/routes";
import type { PageId } from "./pages";

export function getPageAt(pathname: string): PageId {
  if (pathname.startsWith(HISTORY_ROUTE)) {
    return "history";
  }

  if (pathname.startsWith(ACCOUNT_ROUTE)) {
    return "account";
  }

  return "collection";
}
