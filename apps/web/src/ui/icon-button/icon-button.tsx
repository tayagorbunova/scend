"use client";

import type { PropsWithChildren, Ref } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { Spinner } from "../spinner";
import { TooltipTrigger, type TooltipPlacement } from "../tooltip-trigger";
import styles from "./icon-button.module.css";

const PENDING_LABEL = "Pending";

type IconButtonProps = Pick<AriaButtonProps, "isDisabled" | "isPending" | "onPress"> &
  PropsWithChildren<{
    ref?: Ref<HTMLButtonElement>;
    label: string;
    variant?:
      "tertiary" | "secondary-danger" | "brand" | "ghost" | "overlay" | "paper" | "paper-danger";
    size?: "md" | "sm" | "xs" | "key";
    iconSize?: "md" | "lg";
    tooltipPlacement?: TooltipPlacement;
  }>;

export function IconButton({
  ref,
  label,
  variant = "tertiary",
  size = "md",
  iconSize = "md",
  tooltipPlacement,
  children,
  ...props
}: IconButtonProps) {
  const button = (
    <AriaButton
      {...props}
      ref={ref}
      aria-label={label}
      className={`${styles.iconButton} ${styles[variant]} ${size === "md" ? "" : styles[size]} ${iconSize === "lg" ? styles.largeIcon : ""}`}
    >
      {({ isPending }) =>
        isPending ? (
          <Spinner label={PENDING_LABEL} />
        ) : (
          <span className={styles.icon}>{children}</span>
        )
      }
    </AriaButton>
  );

  if (!tooltipPlacement) {
    return button;
  }

  return (
    <TooltipTrigger label={label} placement={tooltipPlacement}>
      {button}
    </TooltipTrigger>
  );
}
