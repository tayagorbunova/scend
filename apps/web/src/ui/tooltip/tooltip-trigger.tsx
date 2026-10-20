"use client";

import type { PropsWithChildren } from "react";
import {
  Tooltip as AriaTooltip,
  TooltipTrigger as AriaTooltipTrigger,
  type TooltipProps as AriaTooltipProps,
} from "react-aria-components";
import styles from "./tooltip-trigger.module.css";

const TOOLTIP_DELAY_MS = 500;
const TOOLTIP_OFFSET = 8;

export type TooltipPlacement = NonNullable<AriaTooltipProps["placement"]>;

type TooltipTriggerProps = PropsWithChildren<{
  label: string;
  placement: TooltipPlacement;
}>;

export function TooltipTrigger({ label, placement, children }: TooltipTriggerProps) {
  return (
    <AriaTooltipTrigger delay={TOOLTIP_DELAY_MS}>
      {children}
      <AriaTooltip placement={placement} offset={TOOLTIP_OFFSET} className={styles.tooltip}>
        {label}
      </AriaTooltip>
    </AriaTooltipTrigger>
  );
}
