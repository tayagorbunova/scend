"use client";

import type { RefObject } from "react";
import { ColorSwatch } from "react-aria-components";
import { IconButton } from "../icon-button";
import { PopoverTrigger, type PopoverPlacement } from "../popover";
import type { TooltipPlacement } from "../tooltip-trigger";
import { ColorFields } from "./color-fields";
import styles from "./color-picker.module.css";

type ColorPickerProps = {
  label: string;
  value: string;
  triggerRef?: RefObject<Element | null>;
  placement?: PopoverPlacement;
  tooltipPlacement?: TooltipPlacement;
  onChange: (hex: string) => void;
};

export function ColorPicker({
  label,
  value,
  triggerRef,
  placement,
  tooltipPlacement,
  onChange,
}: ColorPickerProps) {
  return (
    <PopoverTrigger
      triggerRef={triggerRef}
      placement={placement}
      title={label}
      trigger={
        <IconButton variant="ghost" label={label} tooltipPlacement={tooltipPlacement}>
          <ColorSwatch className={`${styles.swatch} ${styles.iconSwatch}`} color={value} />
        </IconButton>
      }
    >
      <div className={styles.popoverBody}>
        <ColorFields value={value} onChange={onChange} />
      </div>
    </PopoverTrigger>
  );
}
