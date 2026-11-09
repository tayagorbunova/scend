import { ACCOUNT_ROUTE, COLLECTION_ROUTE, HISTORY_ROUTE } from "../../lib/routes";

export const PAGES = [
  { id: "history", label: "History", href: HISTORY_ROUTE },
  { id: "collection", label: "Collection", href: COLLECTION_ROUTE },
  { id: "account", label: "Account", href: ACCOUNT_ROUTE },
] as const;

export type PageId = (typeof PAGES)[number]["id"];
