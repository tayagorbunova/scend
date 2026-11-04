"use client";

import type { PropsWithChildren } from "react";
import { Link } from "react-aria-components";
import { AccentRing, getAccentRingState } from "../accent-ring";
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
      {({ isHovered, isFocusVisible }) => (
        <>
          <span className={styles.icon}>{children}</span>
          <AccentRing state={getAccentRingState({ isHovered, isFocusVisible })} shape="rounded" />
        </>
      )}
    </Link>
  );
}
