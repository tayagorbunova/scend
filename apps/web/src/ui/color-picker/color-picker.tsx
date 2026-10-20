"use client";

import type { RefObject } from "react";
import {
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
import styles from "./color-picker.module.css";

type ColorPickerProps = {
  label: string;
  value: string;
  anchorRef?: RefObject<Element | null>;
  placement?: PopoverPlacement;
  tooltipPlacement?: TooltipPlacement;
  onChange: (hex: string) => void;
};

export function ColorPicker({
  label,
  value,
  anchorRef,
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
        anchorRef={anchorRef}
        placement={placement}
        title={label}
        trigger={
          <IconButton variant="ghost" label={label} tooltipPlacement={tooltipPlacement}>
            <ColorSwatch className={styles.swatch} />
          </IconButton>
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
          <ColorSlider className={styles.slider} colorSpace="hsb" channel="hue">
            <SliderTrack className={styles.track}>
              <ColorThumb className={`${styles.thumb} ${styles.trackThumb}`} />
            </SliderTrack>
          </ColorSlider>
          <ColorField className={styles.field}>
            <Label className={styles.fieldLabel}>Hex</Label>
            <Input className={styles.input} />
          </ColorField>
        </div>
      </PopoverTrigger>
    </AriaColorPicker>
  );
}
