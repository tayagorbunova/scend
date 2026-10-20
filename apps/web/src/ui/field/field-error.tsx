"use client";

import type { ReactNode } from "react";
import { FieldError as AriaFieldError } from "react-aria-components";
import { AlertIcon } from "../icons";
import styles from "./field.module.css";

type FieldErrorProps = {
  children?: string;
};

export function FieldError({ children }: FieldErrorProps) {
  function renderMessage({ defaultChildren }: { defaultChildren: ReactNode }) {
    return (
      <>
        <span className={styles.errorIcon}>
          <AlertIcon />
        </span>
        {children ?? defaultChildren}
      </>
    );
  }

  return <AriaFieldError className={styles.error}>{renderMessage}</AriaFieldError>;
}
