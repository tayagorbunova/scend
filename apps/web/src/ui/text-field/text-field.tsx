"use client";

import {
  Input,
  Label,
  Text,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
} from "react-aria-components";
import { AccentRing } from "../accent-ring";
import { FieldError, type FieldVariant } from "../field";
import styles from "../field/field.module.css";

type TextFieldProps = Omit<AriaTextFieldProps, "className" | "style" | "children"> & {
  label: string;
  description?: string;
  placeholder?: string;
  variant?: FieldVariant;
};

export default function TextField({
  label,
  description,
  placeholder,
  variant = "underlined",
  ...props
}: TextFieldProps) {
  return (
    <AriaTextField {...props} className={`${styles.field} ${styles[variant]}`}>
      <Label className={styles.label}>{label}</Label>
      <span className={styles.control}>
        <Input className={styles.input} placeholder={placeholder} />
        {variant === "underlined" && <span className={styles.accentLine} aria-hidden="true" />}
        {variant === "filled" && <AccentRing shape="rounded" />}
      </span>
      {description && (
        <Text slot="description" className={styles.description}>
          {description}
        </Text>
      )}
      <FieldError />
    </AriaTextField>
  );
}
