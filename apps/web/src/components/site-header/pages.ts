import { ACCOUNT_ROUTE, COLLECTION_ROUTE, HISTORY_ROUTE } from "../../lib/routes";

export const PAGES = [
  { id: "account", label: "Account", href: ACCOUNT_ROUTE },
  { id: "collection", label: "My collection", href: COLLECTION_ROUTE },
  { id: "history", label: "Scend of the day", href: HISTORY_ROUTE },
] as const;

export type PageId = (typeof PAGES)[number]["id"];
