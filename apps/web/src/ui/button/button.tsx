"use client";

import type { PropsWithChildren, Ref } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { AccentRing, getAccentRingState } from "../accent-ring";
import { Spinner } from "../spinner";
import styles from "./button.module.css";

const PENDING_LABEL = "Pending";

type ButtonProps = PropsWithChildren<
  Pick<AriaButtonProps, "type" | "isDisabled" | "isPending" | "onPress" | "aria-describedby"> & {
    ref?: Ref<HTMLButtonElement>;
    variant?: "primary" | "secondary" | "text" | "quiet" | "quiet-accent" | "quiet-danger";
    size?: "md" | "sm";
  }
>;

export function Button({ variant = "primary", size = "md", children, ...props }: ButtonProps) {
  const hasRing = variant === "primary" || variant === "secondary";

  return (
    <AriaButton
      {...props}
      className={`${styles.button} ${size === "sm" ? styles.sm : ""} ${styles[variant]}`}
    >
      {({ isHovered, isFocusVisible, isPending }) => (
        <>
          {isPending && <Spinner label={PENDING_LABEL} />}
          {children}
          {hasRing && <AccentRing state={getAccentRingState({ isHovered, isFocusVisible })} />}
        </>
      )}
    </AriaButton>
  );
}
