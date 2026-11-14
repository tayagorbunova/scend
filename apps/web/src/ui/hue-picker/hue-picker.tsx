"use client";

import { useState } from "react";
import {
  Button,
  ColorSlider,
  ColorThumb,
  RadioButton,
  RadioField,
  RadioGroup,
  SliderTrack,
  parseColor,
  type Color,
} from "react-aria-components";
import type { ListBoxOption } from "../list-box";
import { PopoverTrigger } from "../popover";
import colorPickerStyles from "../color-picker/color-picker.module.css";
import styles from "./hue-picker.module.css";

const NEUTRAL_SATURATION = 10;

type HuePickerProps = {
  label: string;
  value: string;
  presets: Pick<ListBoxOption, "id" | "label">[];
  toSwatchColor: (hex: string) => string;
  isDisabled?: boolean;
  onChange: (hex: string) => void;
};

function toHex(color: Color) {
  return color.toString("hex").toLowerCase();
}

export function HuePicker({
  label,
  value,
  presets,
  toSwatchColor,
  isDisabled,
  onChange,
}: HuePickerProps) {
  const color = parseColor(value).toFormat("hsb");
  const isNeutral = color.getChannelValue("saturation") < NEUTRAL_SATURATION;
  const [stripHue, setStripHue] = useState(() => color.getChannelValue("hue"));
  const swatchColor = toSwatchColor(value);
  const selectedPreset = isNeutral ? value : null;

  function handleHueChange(picked: Color) {
    setStripHue(picked.getChannelValue("hue"));
    onChange(toHex(picked));
  }

  return (
    <PopoverTrigger
      title={label}
      placement="end"
      trigger={
        <Button
          className={styles.swatch}
          aria-label={label}
          isDisabled={isDisabled}
          style={{ backgroundColor: swatchColor }}
        />
      }
    >
      <div className={styles.picker}>
        <RadioGroup
          className={styles.presets}
          aria-label="Presets"
          orientation="horizontal"
          value={selectedPreset}
          onChange={onChange}
        >
          {presets.map((preset) => (
            <RadioField key={preset.id} value={preset.id} aria-label={preset.label}>
              <RadioButton
                className={styles.preset}
                style={{ backgroundColor: toSwatchColor(preset.id) }}
              />
            </RadioField>
          ))}
        </RadioGroup>
        <ColorSlider
          className={styles.slider}
          aria-label="Hue"
          colorSpace="hsb"
          channel="hue"
          value={parseColor(`hsb(${stripHue}, 100%, 100%)`)}
          onChange={handleHueChange}
        >
          <SliderTrack className={`${colorPickerStyles.track} ${styles.track}`}>
            <ColorThumb
              className={`${colorPickerStyles.thumb} ${colorPickerStyles.trackThumb}`}
              data-muted={isNeutral || undefined}
              style={({ defaultStyle }) => ({ ...defaultStyle, backgroundColor: swatchColor })}
            />
          </SliderTrack>
        </ColorSlider>
      </div>
    </PopoverTrigger>
  );
}
