"use client";

import type { PropsWithChildren } from "react";
import { Link } from "react-aria-components";
import { renderNextLink } from "../next-link";
import styles from "./text-link.module.css";

type TextLinkProps = PropsWithChildren<{
  href: string;
}>;

export function TextLink({ href, children }: TextLinkProps) {
  return (
    <Link href={href} className={styles.textLink} render={renderNextLink}>
      {children}
    </Link>
  );
}
