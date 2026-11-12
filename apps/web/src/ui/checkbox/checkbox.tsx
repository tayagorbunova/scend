"use client";

import type { PropsWithChildren } from "react";
import { CheckboxButton, CheckboxField } from "react-aria-components";
import { CheckIcon } from "../icons";
import styles from "./checkbox.module.css";

type CheckboxProps = PropsWithChildren<{
  isSelected: boolean;
  isDisabled?: boolean;
  onChange: (isSelected: boolean) => void;
}>;

export function Checkbox({ isSelected, isDisabled = false, onChange, children }: CheckboxProps) {
  return (
    <CheckboxField isSelected={isSelected} isDisabled={isDisabled} onChange={onChange}>
      <CheckboxButton className={styles.checkbox}>
        <span className={styles.box} aria-hidden="true">
          {isSelected && <CheckIcon />}
        </span>
        {children}
      </CheckboxButton>
    </CheckboxField>
  );
}
