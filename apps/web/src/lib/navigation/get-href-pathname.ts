const RELATIVE_BASE = "http://localhost";

export function getHrefPathname(href: string) {
  return new URL(href, RELATIVE_BASE).pathname;
}
