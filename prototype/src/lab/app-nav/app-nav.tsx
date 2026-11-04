import Link from "next/link";
import { ACCOUNT_ROUTE, COLLECTION_ROUTE, HISTORY_ROUTE } from "@/lib/routes";
import "./app-nav.css";

export const WEAR_LOG_PATH = HISTORY_ROUTE;

const PAGES = [
  { id: "collection", label: "Collection", href: COLLECTION_ROUTE },
  { id: "wear-log", label: "History", href: WEAR_LOG_PATH },
  { id: "account", label: "Account", href: ACCOUNT_ROUTE },
] as const;

type AppNavProps = {
  current: (typeof PAGES)[number]["id"];
};

export function AppNav({ current }: AppNavProps) {
  return (
    <nav className="app-nav" aria-label="Pages">
      <ul className="app-nav__list">
        {PAGES.map((page) => (
          <li key={page.id}>
            <Link
              className="app-nav__link"
              href={page.href}
              aria-current={page.id === current ? "page" : undefined}
            >
              {page.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
