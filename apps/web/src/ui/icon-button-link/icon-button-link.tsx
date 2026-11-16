"use client";

import type { PropsWithChildren } from "react";
import { Link } from "react-aria-components";
import styles from "../icon-button/icon-button.module.css";
import { renderNextLink } from "../next-link";

type IconButtonLinkProps = PropsWithChildren<{
  href: string;
  label: string;
  variant?: "tertiary" | "brand";
}>;

export function IconButtonLink({
  href,
  label,
  variant = "tertiary",
  children,
}: IconButtonLinkProps) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={`${styles.iconButton} ${styles[variant]}`}
      render={renderNextLink}
    >
      <span className={styles.icon}>{children}</span>
    </Link>
  );
}
