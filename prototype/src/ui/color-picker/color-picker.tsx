"use client";

import type { RefObject } from "react";
import {
  Button,
  ColorArea,
  ColorField,
  ColorPicker as AriaColorPicker,
  ColorSlider,
  ColorSwatch,
  ColorThumb,
  Input,
  Label,
  SliderTrack,
  parseColor,
  type Color,
} from "react-aria-components";
import { IconButton } from "../icon-button";
import { PopoverTrigger, type PopoverPlacement } from "../popover";
import type { TooltipPlacement } from "../tooltip";
import fieldStyles from "../field/field.module.css";
import styles from "./color-picker.module.css";

type ColorPickerProps = {
  label: string;
  labelVisibility?: "hidden" | "visible";
  value: string;
  triggerRef?: RefObject<Element | null>;
  placement?: PopoverPlacement;
  tooltipPlacement?: TooltipPlacement;
  onChange: (hex: string) => void;
};

export function ColorPicker({
  label,
  labelVisibility = "hidden",
  value,
  triggerRef,
  placement,
  tooltipPlacement,
  onChange,
}: ColorPickerProps) {
  function handleChange(color: Color) {
    onChange(color.toString("hex").toLowerCase());
  }

  return (
    <AriaColorPicker value={parseColor(value)} onChange={handleChange}>
      <PopoverTrigger
        triggerRef={triggerRef}
        placement={placement}
        title={label}
        trigger={
          labelVisibility === "visible" ? (
            <Button className={styles.labelledTrigger}>
              <ColorSwatch className={styles.swatch} />
              {label}
            </Button>
          ) : (
            <IconButton variant="ghost" label={label} tooltipPlacement={tooltipPlacement}>
              <ColorSwatch className={styles.swatch} />
            </IconButton>
          )
        }
      >
        <div className={styles.picker}>
          <ColorArea
            className={styles.area}
            colorSpace="hsb"
            xChannel="saturation"
            yChannel="brightness"
          >
            <ColorThumb className={styles.thumb} />
          </ColorArea>
          <ColorSlider aria-label="Hue" colorSpace="hsb" channel="hue">
            <SliderTrack className={styles.track}>
              <ColorThumb className={`${styles.thumb} ${styles.trackThumb}`} />
            </SliderTrack>
          </ColorSlider>
          <ColorField className={`${fieldStyles.field} ${fieldStyles.underlined}`}>
            <Label className={fieldStyles.label}>Hex</Label>
            <span className={fieldStyles.control}>
              <Input className={fieldStyles.input} />
              <span className={fieldStyles.accentLine} aria-hidden="true" />
            </span>
          </ColorField>
        </div>
      </PopoverTrigger>
    </AriaColorPicker>
  );
}
