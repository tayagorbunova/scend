import type { PropsWithChildren } from "react";
import styles from "./badge.module.css";

export type BadgeTone = "accent" | "warning" | "neutral";

type BadgeProps = PropsWithChildren<{
  tone: BadgeTone;
}>;

export function Badge({ tone, children }: BadgeProps) {
  return <span className={`${styles.badge} ${styles[tone]}`}>{children}</span>;
}
