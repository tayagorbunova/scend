"use client";

import type { PropsWithChildren, ReactNode, RefObject } from "react";
import { Dialog as AriaDialog, Heading, Popover as AriaPopover } from "react-aria-components";
import { OVERLAY_OFFSET } from "./overlay-offset";
import surfaceStyles from "./overlay-surface.module.css";
import type { PopoverPlacement } from "./popover-trigger";
import styles from "./confirm-popover.module.css";

type ConfirmPopoverProps = PropsWithChildren<{
  triggerRef: RefObject<Element | null>;
  isOpen: boolean;
  title: string;
  actions: ReactNode;
  placement?: PopoverPlacement;
  onOpenChange: (isOpen: boolean) => void;
}>;

export function ConfirmPopover({
  triggerRef,
  isOpen,
  title,
  actions,
  placement = "top",
  onOpenChange,
  children,
}: ConfirmPopoverProps) {
  return (
    <AriaPopover
      triggerRef={triggerRef}
      isOpen={isOpen}
      placement={placement}
      offset={OVERLAY_OFFSET}
      className={`${surfaceStyles.surface} ${styles.popover}`}
      onOpenChange={onOpenChange}
    >
      <AriaDialog className={styles.dialog}>
        <Heading slot="title" className={styles.title}>
          {title}
        </Heading>
        {children}
        <div className={styles.actions}>{actions}</div>
      </AriaDialog>
    </AriaPopover>
  );
}
