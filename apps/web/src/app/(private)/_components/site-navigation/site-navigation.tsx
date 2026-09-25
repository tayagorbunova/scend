"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./site-navigation.module.css";

const SECTIONS = [
  { href: "/collection", label: "Collection", pathPrefixes: ["/collection", "/editor"] },
  { href: "/account", label: "Account", pathPrefixes: ["/account"] },
];

export default function SiteNavigation() {
  const pathname = usePathname();

  return (
    <header className={styles.header}>
      <nav aria-label="Main">
        <ul className={styles.links}>
          {SECTIONS.map((section) => {
            const isCurrent = section.pathPrefixes.some((prefix) => pathname.startsWith(prefix));

            return (
              <li key={section.href}>
                <Link
                  href={section.href}
                  className={styles.link}
                  aria-current={isCurrent ? "page" : undefined}
                >
                  {section.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
