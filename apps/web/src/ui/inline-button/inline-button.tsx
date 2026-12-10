"use client";

import type { PropsWithChildren } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import styles from "./inline-button.module.css";

type InlineButtonProps = PropsWithChildren<Pick<AriaButtonProps, "onPress">>;

export function InlineButton({ children, ...props }: InlineButtonProps) {
  return (
    <AriaButton {...props} className={styles.inlineButton}>
      {children}
    </AriaButton>
  );
}
