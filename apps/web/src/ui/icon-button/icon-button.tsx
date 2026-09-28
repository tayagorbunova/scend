"use client";

import type { ReactNode, Ref } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { Spinner } from "../spinner";
import styles from "./icon-button.module.css";

type IconButtonProps = Omit<AriaButtonProps, "className" | "style" | "children"> & {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  variant?: "tertiary" | "brand" | "ghost";
  children: ReactNode;
};

export default function IconButton({
  label,
  variant = "tertiary",
  isPending,
  children,
  ...props
}: IconButtonProps) {
  let content = children;

  if (isPending) {
    content = <Spinner />;
  }

  return (
    <AriaButton {...props} aria-label={label} isPending={isPending} className={styles[variant]}>
      {content}
    </AriaButton>
  );
}
