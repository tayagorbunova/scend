"use client";

import type { PropsWithChildren } from "react";
import { Link } from "react-aria-components";
import { AccentRing, getAccentRingState } from "../accent-ring";
import buttonStyles from "../button/button.module.css";
import { renderNextLink } from "../next-link";
import styles from "./button-link.module.css";

type ButtonLinkProps = PropsWithChildren<{
  href: string;
  variant?: "primary" | "secondary" | "quiet";
}>;

export function ButtonLink({ href, variant = "primary", children }: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={`${buttonStyles.button} ${buttonStyles[variant]} ${styles.buttonLink}`}
      render={renderNextLink}
    >
      {({ isHovered, isFocusVisible }) => (
        <>
          {children}
          {variant !== "quiet" && (
            <AccentRing state={getAccentRingState({ isHovered, isFocusVisible })} />
          )}
        </>
      )}
    </Link>
  );
}
