"use client";

import type { PropsWithChildren } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { AccentRing } from "../accent-ring";
import { Spinner } from "../spinner";
import styles from "./button.module.css";

const PENDING_LABEL = "Pending";

type ButtonProps = PropsWithChildren<
  Pick<AriaButtonProps, "type" | "isDisabled" | "isPending" | "onPress"> & {
    variant?: "primary" | "secondary";
  }
>;

function getRingState(isHovered: boolean, isFocusVisible: boolean) {
  if (isFocusVisible) {
    return "focused";
  }

  if (isHovered) {
    return "hovered";
  }

  return "idle";
}

export function Button({ variant = "primary", children, ...props }: ButtonProps) {
  return (
    <AriaButton {...props} className={`${styles.button} ${styles[variant]}`}>
      {({ isHovered, isFocusVisible, isPending }) => (
        <>
          {isPending && <Spinner label={PENDING_LABEL} />}
          {children}
          <AccentRing state={getRingState(isHovered, isFocusVisible)} />
        </>
      )}
    </AriaButton>
  );
}
