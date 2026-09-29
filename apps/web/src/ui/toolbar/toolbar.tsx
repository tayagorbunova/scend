"use client";

import type { PropsWithChildren, Ref } from "react";
import { Toolbar as AriaToolbar } from "react-aria-components";
import styles from "./toolbar.module.css";

type ToolbarProps = PropsWithChildren<{
  ref?: Ref<HTMLDivElement>;
  label: string;
}>;

export default function Toolbar({ ref, label, children }: ToolbarProps) {
  return (
    <AriaToolbar ref={ref} aria-label={label} className={styles.toolbar}>
      {children}
    </AriaToolbar>
  );
}
