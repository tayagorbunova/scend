"use client";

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
};

export default function TextField({
  label,
  description,
  placeholder,
  multiline = false,
  rows,
  ...props
}: TextFieldProps) {
  let control;

  if (multiline) {
    control = <TextArea className={styles.textarea} placeholder={placeholder} rows={rows} />;
  } else {
    control = <Input className={styles.input} placeholder={placeholder} />;
  }

  return (
    <AriaTextField {...props} className={styles.field}>
      <Label className={styles.label}>{label}</Label>
      {control}
      {description && (
        <Text slot="description" className={styles.description}>
          {description}
        </Text>
      )}
      <FieldError className={styles.error} />
    </AriaTextField>
  );
}
