"use client";

import type { ComponentProps, ReactNode, Ref } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { AccentRing } from "../accent-ring";
import { Spinner } from "../spinner";
import { TooltipTrigger } from "../tooltip";
import styles from "./icon-button.module.css";

type IconButtonProps = Omit<AriaButtonProps, "className" | "style" | "children"> & {
  ref?: Ref<HTMLButtonElement>;
  label: string;
  variant?: "tertiary" | "brand" | "danger" | "ghost";
  tooltipPlacement?: ComponentProps<typeof TooltipTrigger>["placement"];
  children: ReactNode;
};

export default function IconButton({
  label,
  variant = "tertiary",
  tooltipPlacement,
  isPending,
  children,
  ...props
}: IconButtonProps) {
  let content = children;

  if (isPending) {
    content = <Spinner />;
  }

  const hasAccentRing = variant !== "ghost";

  const button = (
    <AriaButton {...props} aria-label={label} isPending={isPending} className={styles[variant]}>
      {content}
      {hasAccentRing && <AccentRing shape="rounded" />}
    </AriaButton>
  );

  if (!tooltipPlacement) {
    return button;
  }

  return (
    <TooltipTrigger label={label} placement={tooltipPlacement}>
      {button}
    </TooltipTrigger>
  );
}
