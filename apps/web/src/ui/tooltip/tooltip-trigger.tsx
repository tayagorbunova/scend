"use client";

import type { PropsWithChildren } from "react";
import {
  Tooltip as AriaTooltip,
  TooltipTrigger as AriaTooltipTrigger,
  type TooltipProps as AriaTooltipProps,
} from "react-aria-components";
import { OVERLAY_OFFSET } from "../popover/overlay-offset";
import styles from "./tooltip-trigger.module.css";

const TOOLTIP_DELAY_MS = 500;

export type TooltipPlacement = NonNullable<AriaTooltipProps["placement"]>;

type TooltipTriggerProps = PropsWithChildren<{
  label: string;
  placement: TooltipPlacement;
}>;

export function TooltipTrigger({ label, placement, children }: TooltipTriggerProps) {
  return (
    <AriaTooltipTrigger delay={TOOLTIP_DELAY_MS}>
      {children}
      <AriaTooltip placement={placement} offset={OVERLAY_OFFSET} className={styles.tooltip}>
        {label}
      </AriaTooltip>
    </AriaTooltipTrigger>
  );
}
