"use client";

import { useEffect, useRef, type Ref } from "react";
import { IconButton } from "@/ui/icon-button";
import { CloseIcon } from "@/ui/icons";
import styles from "./wear-panel-header.module.css";

type WearPanelHeaderProps = {
  headingId: string;
  title: string;
  closeRef?: Ref<HTMLButtonElement>;
  isCloseDisabled?: boolean;
  onClose: () => void;
};

export function WearPanelHeader({
  headingId,
  title,
  closeRef,
  isCloseDisabled = false,
  onClose,
}: WearPanelHeaderProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className={styles.header}>
      <h2 ref={headingRef} id={headingId} className={styles.title} tabIndex={-1}>
        {title}
      </h2>
      <IconButton ref={closeRef} label="Close" isDisabled={isCloseDisabled} onPress={onClose}>
        <CloseIcon />
      </IconButton>
    </div>
  );
}
