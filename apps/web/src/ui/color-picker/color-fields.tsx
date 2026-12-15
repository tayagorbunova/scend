"use client";

import { useState } from "react";
import {
  ColorArea,
  ColorField,
  ColorPicker as AriaColorPicker,
  ColorSlider,
  ColorThumb,
  Input,
  Label,
  SliderTrack,
  parseColor,
  type Color,
} from "react-aria-components";
import fieldStyles from "../field/field.module.css";
import styles from "./color-picker.module.css";

type ColorFieldsProps = {
  value: string;
  onChange: (hex: string) => void;
};

export function ColorFields({ value, onChange }: ColorFieldsProps) {
  const [picked, setPicked] = useState(() => parseColor(value));
  const valueColor = parseColor(value);
  const color = picked.toString("hex") === valueColor.toString("hex") ? picked : valueColor;

  function handleChange(next: Color) {
    setPicked(next);
    onChange(next.toString("hex").toLowerCase());
  }

  return (
    <AriaColorPicker value={color} onChange={handleChange}>
      <div className={styles.fields}>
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
    </AriaColorPicker>
  );
}
