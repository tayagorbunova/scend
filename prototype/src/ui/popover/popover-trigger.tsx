"use client";

import type { PropsWithChildren, ReactNode, RefObject } from "react";
import {
  Dialog as AriaDialog,
  DialogTrigger,
  Heading,
  Popover as AriaPopover,
  type PopoverProps as AriaPopoverProps,
} from "react-aria-components";
import { OVERLAY_OFFSET } from "./overlay-offset";
import surfaceStyles from "./overlay-surface.module.css";
import styles from "./popover-trigger.module.css";

export type PopoverPlacement = NonNullable<AriaPopoverProps["placement"]>;

type PopoverTriggerProps = PropsWithChildren<{
  trigger: ReactNode;
  triggerRef?: RefObject<Element | null>;
  title: string;
  placement?: PopoverPlacement;
  width?: "regular" | "wide";
  // Flat: the Create a Scend stamp's off-white, no shadow, a thin outline instead.
  surface?: "raised" | "flat";
}>;

export function PopoverTrigger({
  trigger,
  triggerRef,
  title,
  placement = "top start",
  width = "regular",
  surface = "raised",
  children,
}: PopoverTriggerProps) {
  return (
    <DialogTrigger>
      {trigger}
      <AriaPopover
        triggerRef={triggerRef}
        placement={placement}
        offset={OVERLAY_OFFSET}
        className={`${surfaceStyles.surface} ${surface === "flat" ? surfaceStyles.flat : ""} ${styles.panel} ${styles[width]}`}
      >
        <AriaDialog className={styles.dialog}>
          <Heading slot="title" className={styles.title}>
            {title}
          </Heading>
          {children}
        </AriaDialog>
      </AriaPopover>
    </DialogTrigger>
  );
}
