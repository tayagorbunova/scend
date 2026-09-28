"use client";

import type { ReactNode } from "react";
import {
  Button as AriaButton,
  ProgressBar,
  type ButtonProps as AriaButtonProps,
} from "react-aria-components";
import { AccentRing } from "../accent-ring";
import styles from "./button.module.css";

type ButtonProps = Omit<AriaButtonProps, "className" | "style" | "children"> & {
  variant?: "primary" | "secondary" | "danger" | "link";
  children: ReactNode;
};

function PendingSpinner() {
  return (
    <ProgressBar className={styles.spinner} aria-label="pending" isIndeterminate>
      <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="2" strokeOpacity="0.3" />
        <circle
          cx="8"
          cy="8"
          r="7"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="30 100"
          transform="rotate(-90 8 8)"
        />
      </svg>
    </ProgressBar>
  );
}

export default function Button({
  variant = "primary",
  isPending,
  children,
  ...props
}: ButtonProps) {
  const hasAccentRing = variant === "primary" || variant === "secondary";

  return (
    <AriaButton {...props} isPending={isPending} className={styles[variant]}>
      {children}
      {isPending && <PendingSpinner />}
      {hasAccentRing && <AccentRing />}
    </AriaButton>
  );
}
