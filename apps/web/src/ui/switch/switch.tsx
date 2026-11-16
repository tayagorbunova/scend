"use client";

import type { PropsWithChildren } from "react";
import { SwitchButton, SwitchField } from "react-aria-components";
import styles from "./switch.module.css";

type SwitchProps = PropsWithChildren<{
  isSelected: boolean;
  isDisabled?: boolean;
  onChange: (isSelected: boolean) => void;
}>;

export function Switch({ isSelected, isDisabled = false, onChange, children }: SwitchProps) {
  return (
    <SwitchField isSelected={isSelected} isDisabled={isDisabled} onChange={onChange}>
      <SwitchButton className={styles.switch}>
        <span className={styles.track} aria-hidden="true">
          <span className={styles.knob} />
        </span>
        {children}
      </SwitchButton>
    </SwitchField>
  );
}
