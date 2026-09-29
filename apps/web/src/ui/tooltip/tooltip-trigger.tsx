"use client";

import type { PropsWithChildren } from "react";
import {
  Tooltip as AriaTooltip,
  TooltipTrigger as AriaTooltipTrigger,
  type TooltipProps as AriaTooltipProps,
} from "react-aria-components";
import styles from "./tooltip-trigger.module.css";

const TOOLTIP_DELAY_MS = 500;

type TooltipTriggerProps = PropsWithChildren<{
  label: string;
  placement?: AriaTooltipProps["placement"];
}>;

export default function TooltipTrigger({
  label,
  placement = "top",
  children,
}: TooltipTriggerProps) {
  return (
    <AriaTooltipTrigger delay={TOOLTIP_DELAY_MS}>
      {children}
      <AriaTooltip placement={placement} offset={8} className={styles.tooltip}>
        {label}
      </AriaTooltip>
    </AriaTooltipTrigger>
  );
}
