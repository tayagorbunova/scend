"use client";

import {
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  type PropsWithChildren,
  type ReactNode,
  type RefObject,
} from "react";
import {
  Dialog as AriaDialog,
  DialogTrigger,
  Heading,
  OverlayTriggerStateContext,
  Popover as AriaPopover,
  PopoverContext,
  useSlottedContext,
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
  isNonModal?: boolean;
}>;

type PopoverPanelProps = Omit<PopoverTriggerProps, "trigger">;

type PopoverHeaderProps = {
  title: string;
  action?: ReactNode;
};

export function PopoverTitle({ children }: PropsWithChildren) {
  return (
    <Heading slot="title" className={styles.title}>
      {children}
    </Heading>
  );
}

export function PopoverHeader({ title, action }: PopoverHeaderProps) {
  return (
    <div className={styles.header}>
      <PopoverTitle>{title}</PopoverTitle>
      {action}
    </div>
  );
}

function PopoverPanel({
  triggerRef,
  title,
  titleAction,
  placement = "top start",
  isFullBleed = false,
  isNonModal = false,
  children,
}: PopoverPanelProps) {
  const popoverRef = useRef<HTMLElement>(null);
  const ownTriggerRef = useSlottedContext(PopoverContext)?.triggerRef;
  const state = useContext(OverlayTriggerStateContext);
  const isOpen = state?.isOpen ?? false;

  function isOutside(element: Element) {
    return !popoverRef.current?.contains(element) && !ownTriggerRef?.current?.contains(element);
  }

  const closeOnPressOutside = useEffectEvent((event: PointerEvent) => {
    if (event.target instanceof Element && isOutside(event.target)) {
      state?.close();
    }
  });

  useEffect(() => {
    if (!isNonModal || !isOpen) {
      return;
    }

    document.addEventListener("pointerdown", closeOnPressOutside, true);

    return () => document.removeEventListener("pointerdown", closeOnPressOutside, true);
  }, [isNonModal, isOpen]);

  return (
    <AriaPopover
      ref={popoverRef}
      triggerRef={triggerRef}
      isNonModal={isNonModal}
      shouldCloseOnInteractOutside={isOutside}
      placement={placement}
      offset={OVERLAY_OFFSET}
      className={`${surfaceStyles.surface} ${styles.panel}`}
    >
      <AriaDialog className={styles.dialog} data-full-bleed={isFullBleed || undefined}>
        {title && <PopoverHeader title={title} action={titleAction} />}
        {children}
      </AriaDialog>
    </AriaPopover>
  );
}

export function PopoverTrigger({ trigger, ...panelProps }: PopoverTriggerProps) {
  return (
    <DialogTrigger>
      {trigger}
      <PopoverPanel {...panelProps} />
    </DialogTrigger>
  );
}
