"use client";

import type { PropsWithChildren, ReactNode } from "react";
import { Dialog as AriaDialog, Heading, Modal, ModalOverlay } from "react-aria-components";
import styles from "./dialog.module.css";

type DialogProps = PropsWithChildren<{
  open: boolean;
  title: string;
  actions: ReactNode;
  onClose: () => void;
}>;

export default function Dialog({ open, title, actions, onClose, children }: DialogProps) {
  function handleOpenChange(isOpen: boolean) {
    if (!isOpen) {
      onClose();
    }
  }

  return (
    <ModalOverlay className={styles.overlay} isOpen={open} onOpenChange={handleOpenChange}>
      <Modal className={styles.modal}>
        <AriaDialog className={styles.dialog}>
          <Heading slot="title" className={styles.title}>
            {title}
          </Heading>
          {children}
          <div className={styles.actions}>{actions}</div>
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  );
}
