import { useState } from "react";
import Link from "next/link";
import { useLocation } from "react-router";
import { ACCOUNT_ROUTE, COLLECTION_ROUTE, HISTORY_ROUTE } from "@/lib/routes";
import { Wave } from "./nav-mark";
import "./app-nav.css";

export const WEAR_LOG_PATH = HISTORY_ROUTE;

type Page = { id: string; label: string; href: string };

const PAGES: Page[] = [
  { id: "account", label: "Account", href: ACCOUNT_ROUTE },
  { id: "wear-log", label: "Scend of the day", href: WEAR_LOG_PATH },
  { id: "collection", label: "My collection", href: COLLECTION_ROUTE },
];

function pageAt(pathname: string) {
  if (pathname.startsWith(HISTORY_ROUTE)) {
    return "wear-log";
  }

  return pathname.startsWith(ACCOUNT_ROUTE) ? "account" : "collection";
}

function useSelectedPage() {
  const location = pageAt(useLocation().pathname);
  const [selected, setSelected] = useState(location);
  const [seenLocation, setSeenLocation] = useState(location);

  if (location !== seenLocation) {
    setSeenLocation(location);
    setSelected(location);
  }

  return { selected, select: setSelected };
}

export function AppNav() {
  const { selected, select } = useSelectedPage();

  return (
    <nav className="app-nav" aria-label="Pages">
      <ul className="app-nav__list">
        {PAGES.map((page) => (
          <li key={page.id} className="app-nav__item">
            <Link
              className="app-nav__link"
              href={page.href}
              aria-current={page.id === selected ? "page" : undefined}
              onClick={() => select(page.id)}
            >
              <span className="nav-slot" aria-hidden="true">
                <Wave className="nav-wave" />
              </span>
              <span className="app-nav__label">{page.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
