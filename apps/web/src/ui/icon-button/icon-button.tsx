"use client";

import type { ReactNode, Ref } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { AccentRing, getAccentRingState } from "../accent-ring";
import { Spinner } from "../spinner";
import { TooltipTrigger, type TooltipPlacement } from "../tooltip-trigger";
import styles from "./icon-button.module.css";

const PENDING_LABEL = "Pending";

type IconButtonProps = Pick<AriaButtonProps, "isDisabled" | "isPending" | "onPress"> & {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  variant?: "tertiary" | "brand" | "danger" | "ghost";
  size?: "md" | "sm";
  tooltipPlacement?: TooltipPlacement;
  children: ReactNode;
};

export function IconButton({
  ref,
  label,
  variant = "tertiary",
  size = "md",
  tooltipPlacement,
  children,
  ...props
}: IconButtonProps) {
  const hasRing = variant === "brand" || variant === "danger";
  const button = (
    <AriaButton
      {...props}
      ref={ref}
      aria-label={label}
      className={`${styles.iconButton} ${styles[variant]} ${size === "sm" ? styles.sm : ""}`}
    >
      {({ isHovered, isFocusVisible, isPending }) => (
        <>
          {isPending && <Spinner label={PENDING_LABEL} />}
          {!isPending && <span className={styles.icon}>{children}</span>}
          {hasRing && (
            <AccentRing state={getAccentRingState({ isHovered, isFocusVisible })} shape="rounded" />
          )}
        </>
      )}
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
