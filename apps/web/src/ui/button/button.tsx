"use client";

import type { ReactNode } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { AccentRing } from "../accent-ring";
import { Spinner } from "../spinner";
import styles from "./button.module.css";

type ButtonProps = Omit<AriaButtonProps, "className" | "style" | "children"> & {
  variant?: "primary" | "secondary" | "link";
  children: ReactNode;
};

export default function Button({
  variant = "primary",
  isPending,
  children,
  ...props
}: ButtonProps) {
  const hasAccentRing = variant === "primary" || variant === "secondary";

  return (
    <AriaButton {...props} isPending={isPending} className={styles[variant]}>
      {isPending && variant !== "link" && <Spinner />}
      {children}
      {hasAccentRing && <AccentRing />}
    </AriaButton>
  );
}
