"use client";

import type { PropsWithChildren, ReactNode, RefObject } from "react";
import {
  Dialog as AriaDialog,
  Heading,
  Popover as AriaPopover,
  type PopoverProps as AriaPopoverProps,
} from "react-aria-components";
import styles from "./popover.module.css";

type PopoverProps = PropsWithChildren<{
  triggerRef: RefObject<Element | null>;
  open: boolean;
  title: string;
  actions: ReactNode;
  placement?: AriaPopoverProps["placement"];
  onClose: () => void;
}>;

export default function Popover({
  triggerRef,
  open,
  title,
  actions,
  placement = "top",
  onClose,
  children,
}: PopoverProps) {
  function handleOpenChange(isOpen: boolean) {
    if (!isOpen) {
      onClose();
    }
  }

  return (
    <AriaPopover
      triggerRef={triggerRef}
      isOpen={open}
      placement={placement}
      offset={12}
      className={styles.popover}
      onOpenChange={handleOpenChange}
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
