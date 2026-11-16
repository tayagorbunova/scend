"use client";

import type { PropsWithChildren } from "react";
import { Link } from "react-aria-components";
import buttonStyles from "../button/button.module.css";
import { renderNextLinkWith } from "../next-link";
import styles from "./button-link.module.css";

type ButtonLinkProps = PropsWithChildren<{
  href: string;
  variant?: "primary" | "secondary" | "quiet";
  transitionTypes?: string[];
}>;

export function ButtonLink({
  href,
  variant = "primary",
  transitionTypes,
  children,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={`${buttonStyles.button} ${buttonStyles[variant]} ${styles.buttonLink}`}
      render={renderNextLinkWith(transitionTypes)}
    >
      <span className={buttonStyles.label}>{children}</span>
    </Link>
  );
}
