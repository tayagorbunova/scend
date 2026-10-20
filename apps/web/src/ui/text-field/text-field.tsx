"use client";

import {
  Input,
  Label,
  Text,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
} from "react-aria-components";
import { FieldError, type FieldVariant } from "../field";
import styles from "../field/field.module.css";

type TextFieldProps = Pick<
  AriaTextFieldProps,
  | "name"
  | "type"
  | "autoComplete"
  | "autoFocus"
  | "defaultValue"
  | "isRequired"
  | "isReadOnly"
  | "minLength"
  | "maxLength"
  | "validate"
  | "onChange"
> & {
  label: string;
  description?: string;
  variant?: FieldVariant;
};

export function TextField({
  label,
  description,
  variant = "underlined",
  ...props
}: TextFieldProps) {
  return (
    <AriaTextField {...props} className={`${styles.field} ${styles[variant]}`}>
      <Label className={styles.label}>{label}</Label>
      <span className={styles.control}>
        <Input className={styles.input} />
        {variant === "underlined" && <span className={styles.accentLine} aria-hidden="true" />}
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
