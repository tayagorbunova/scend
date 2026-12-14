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
  title?: string;
  titleAction?: ReactNode;
  placement?: PopoverPlacement;
  isFullBleed?: boolean;
  defaultOpen?: boolean;
}>;

export function PopoverTitle({ children }: PropsWithChildren) {
  return (
    <Heading slot="title" className={styles.title}>
      {children}
    </Heading>
  );
}

export function PopoverTrigger({
  trigger,
  triggerRef,
  title,
  titleAction,
  placement = "top start",
  isFullBleed = false,
  defaultOpen = false,
  children,
}: PopoverTriggerProps) {
  return (
    <DialogTrigger defaultOpen={defaultOpen}>
      {trigger}
      <AriaPopover
        triggerRef={triggerRef}
        placement={placement}
        offset={OVERLAY_OFFSET}
        className={`${surfaceStyles.surface} ${styles.panel}`}
      >
        <AriaDialog className={styles.dialog} data-full-bleed={isFullBleed || undefined}>
          {title && (
            <div className={styles.header}>
              <PopoverTitle>{title}</PopoverTitle>
              {titleAction}
            </div>
          )}
          {children}
        </AriaDialog>
      </AriaPopover>
    </DialogTrigger>
  );
}
