"use client";

import type { PropsWithChildren } from "react";
import { Link } from "react-aria-components";
import styles from "../icon-button/icon-button.module.css";
import { renderAppLink } from "../app-link";
import { TooltipTrigger, type TooltipPlacement } from "../tooltip-trigger";

type IconButtonLinkProps = PropsWithChildren<{
  href: string;
  label: string;
  variant?: "tertiary" | "brand" | "paper";
  size?: "md" | "key";
  tooltipPlacement?: TooltipPlacement;
}>;

export function IconButtonLink({
  href,
  label,
  variant = "tertiary",
  size = "md",
  tooltipPlacement,
  children,
}: IconButtonLinkProps) {
  const link = (
    <Link
      href={href}
      aria-label={label}
      className={`${styles.iconButton} ${styles[variant]} ${size === "md" ? "" : styles[size]}`}
      render={renderAppLink}
    >
      <span className={styles.icon}>{children}</span>
    </Link>
  );

  if (!tooltipPlacement) {
    return link;
  }

  return (
    <TooltipTrigger label={label} placement={tooltipPlacement}>
      {link}
    </TooltipTrigger>
  );
}
