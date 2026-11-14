"use client";

import type { Ref } from "react";
import { Button, ColorSwatch } from "react-aria-components";
import styles from "./color-picker.module.css";

type ColorButtonProps = {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  value: string;
  onPress: () => void;
};

export function ColorButton({ ref, label, value, onPress }: ColorButtonProps) {
  return (
    <Button ref={ref} className={styles.button} onPress={onPress}>
      {label}
      <ColorSwatch className={styles.swatch} color={value} />
    </Button>
  );
}
