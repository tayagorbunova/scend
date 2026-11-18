"use client";

import { Button, Input, Label, SearchField as AriaSearchField } from "react-aria-components";
import { CloseIcon, SearchIcon } from "../icons";
import { VisuallyHidden } from "../visually-hidden";
import fieldStyles from "../field/field.module.css";
import styles from "./search-field.module.css";

type SearchFieldProps = {
  label: string;
  placeholder: string;
  value: string;
  autoFocus?: boolean;
  onChange: (value: string) => void;
};

export function SearchField({ label, placeholder, value, autoFocus, onChange }: SearchFieldProps) {
  return (
    <AriaSearchField
      className={styles.field}
      value={value}
      autoFocus={autoFocus}
      onChange={onChange}
    >
      <Label>
        <VisuallyHidden>{label}</VisuallyHidden>
      </Label>
      <span className={styles.icon}>
        <SearchIcon />
      </span>
      <Input className={`${fieldStyles.input} ${styles.input}`} placeholder={placeholder} />
      <span className={fieldStyles.accentLine} aria-hidden="true" />
      <Button className={styles.clear} aria-label="Clear search">
        <span className={styles.clearIcon}>
          <CloseIcon />
        </span>
      </Button>
    </AriaSearchField>
  );
}
