"use client";

import type { PropsWithChildren, Ref } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { Spinner } from "../spinner";
import styles from "./button.module.css";

const PENDING_LABEL = "Pending";

type ButtonProps = PropsWithChildren<
  Pick<AriaButtonProps, "type" | "isDisabled" | "isPending" | "onPress" | "aria-describedby"> & {
    ref?: Ref<HTMLButtonElement>;
    variant?:
      "primary" | "brand" | "secondary" | "text" | "quiet" | "quiet-accent" | "quiet-danger";
    size?: "md" | "sm";
  }
>;

export function Button({ variant = "primary", size = "md", children, ...props }: ButtonProps) {
  return (
    <AriaButton
      {...props}
      className={`${styles.button} ${size === "sm" ? styles.sm : ""} ${styles[variant]}`}
    >
      {({ isPending }) => (
        <>
          <span className={styles.label}>{children}</span>
          {isPending && (
            <span className={styles.spinner}>
              <Spinner label={PENDING_LABEL} />
            </span>
          )}
        </>
      )}
    </AriaButton>
  );
}
