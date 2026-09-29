"use client";

import type { ComponentProps } from "react";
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
import { PopoverTrigger } from "../popover";
import styles from "./color-picker.module.css";

type ColorPickerProps = Pick<ComponentProps<typeof PopoverTrigger>, "anchorRef" | "placement"> &
  Pick<ComponentProps<typeof IconButton>, "tooltipPlacement"> & {
    label: string;
    value: string;
    onChange: (hex: string) => void;
  };

export default function ColorPicker({
  label,
  value,
  onChange,
  anchorRef,
  placement,
  tooltipPlacement,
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
              <ColorThumb className={styles.thumb} />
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
