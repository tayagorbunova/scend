"use client";

import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import styles from "./button.module.css";

type ButtonProps = Omit<AriaButtonProps, "className" | "style"> & {
  variant?: "primary" | "secondary" | "danger" | "link";
};

export default function Button({ variant = "primary", ...props }: ButtonProps) {
  return <AriaButton {...props} className={styles[variant]} />;
}
