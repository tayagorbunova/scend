"use client";

import type { ReactNode } from "react";
import {
  FieldError,
  Input,
  Label,
  Text,
  TextArea,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
} from "react-aria-components";
import styles from "./text-field.module.css";

type TextFieldProps = Omit<AriaTextFieldProps, "className" | "style" | "children"> & {
  label: string;
  description?: string;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  variant?: "outlined" | "underlined";
};

function ErrorIcon() {
  return (
    <svg className={styles.errorIcon} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10 5.5V10.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="10" cy="14" r="1" fill="currentColor" />
    </svg>
  );
}

function renderErrorMessage({ defaultChildren }: { defaultChildren: ReactNode }) {
  if (!defaultChildren) {
    return null;
  }

  return (
    <>
      <ErrorIcon />
      {defaultChildren}
    </>
  );
}

export default function TextField({
  label,
  description,
  placeholder,
  multiline = false,
  rows,
  variant = "outlined",
  ...props
}: TextFieldProps) {
  let control;

  if (multiline) {
    control = <TextArea className={styles.textarea} placeholder={placeholder} rows={rows} />;
  } else {
    control = <Input className={styles.input} placeholder={placeholder} />;
  }

  if (variant === "underlined") {
    control = (
      <span className={styles.control}>
        {control}
        <span className={styles.accentLine} aria-hidden="true" />
      </span>
    );
  }

  return (
    <AriaTextField {...props} className={styles[variant]}>
      <Label className={styles.label}>{label}</Label>
      {control}
      {description && (
        <Text slot="description" className={styles.description}>
          {description}
        </Text>
      )}
      <FieldError className={styles.error}>{renderErrorMessage}</FieldError>
    </AriaTextField>
  );
}
