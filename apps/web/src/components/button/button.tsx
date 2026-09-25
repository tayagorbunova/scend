"use client";

import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import styles from "./button.module.css";

type ButtonProps = Omit<AriaButtonProps, "className" | "style">;

export default function Button(props: ButtonProps) {
  return <AriaButton {...props} className={styles.button} />;
}
