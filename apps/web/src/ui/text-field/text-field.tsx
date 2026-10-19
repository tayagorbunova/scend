"use client";

import {
  FieldError,
  Input,
  Label,
  Text,
  TextField as AriaTextField,
  type TextFieldProps as AriaTextFieldProps,
} from "react-aria-components";
import { AlertIcon } from "../icons";
import styles from "./text-field.module.css";

type TextFieldProps = Pick<
  AriaTextFieldProps,
  | "name"
  | "type"
  | "autoComplete"
  | "isRequired"
  | "isReadOnly"
  | "minLength"
  | "maxLength"
  | "validate"
  | "onChange"
> & {
  label: string;
  description?: string;
};

export function TextField({ label, description, ...props }: TextFieldProps) {
  return (
    <AriaTextField {...props} className={styles.field}>
      <Label className={styles.label}>{label}</Label>
      <span className={styles.control}>
        <Input className={styles.input} />
        <span className={styles.accentLine} aria-hidden="true" />
      </span>
      {description && (
        <Text slot="description" className={styles.description}>
          {description}
        </Text>
      )}
      <FieldError className={styles.error}>
        {({ defaultChildren }) => (
          <>
            <span className={styles.errorIcon}>
              <AlertIcon />
            </span>
            {defaultChildren}
          </>
        )}
      </FieldError>
    </AriaTextField>
  );
}
