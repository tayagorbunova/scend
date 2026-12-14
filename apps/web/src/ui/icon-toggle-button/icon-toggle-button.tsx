"use client";

import type { PropsWithChildren } from "react";
import { ToggleButton, type ToggleButtonProps } from "react-aria-components";
import styles from "../icon-button/icon-button.module.css";
import { TooltipTrigger, type TooltipPlacement } from "../tooltip-trigger";

type IconToggleButtonProps = Required<Pick<ToggleButtonProps, "isSelected" | "onChange">> &
  PropsWithChildren<{
    label: string;
    tooltipPlacement: TooltipPlacement;
  }>;

export function IconToggleButton({
  label,
  tooltipPlacement,
  isSelected,
  onChange,
  children,
}: IconToggleButtonProps) {
  return (
    <TooltipTrigger label={label} placement={tooltipPlacement}>
      <ToggleButton
        aria-label={label}
        isSelected={isSelected}
        onChange={onChange}
        className={`${styles.iconButton} ${styles.ghost}`}
      >
        <span className={styles.icon}>{children}</span>
      </ToggleButton>
    </TooltipTrigger>
  );
}
