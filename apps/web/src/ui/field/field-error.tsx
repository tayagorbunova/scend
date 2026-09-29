"use client";

import type { ReactNode } from "react";
import { FieldError as AriaFieldError } from "react-aria-components";
import { AlertIcon } from "../icons";
import styles from "./field.module.css";

type FieldErrorProps = {
  children?: string;
};

export default function FieldError({ children }: FieldErrorProps) {
  function renderMessage({ defaultChildren }: { defaultChildren: ReactNode }) {
    const message = children ?? defaultChildren;

    if (!message) {
      return null;
    }

    return (
      <>
        <AlertIcon />
        {message}
      </>
    );
  }

  return <AriaFieldError className={styles.error}>{renderMessage}</AriaFieldError>;
}
