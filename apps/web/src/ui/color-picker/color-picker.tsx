"use client";

import {
  Button,
  ColorArea,
  ColorField,
  ColorPicker as AriaColorPicker,
  ColorSlider,
  ColorSwatch,
  ColorThumb,
  Dialog,
  DialogTrigger,
  Input,
  Label,
  Popover,
  SliderTrack,
  parseColor,
  type Color,
} from "react-aria-components";
import styles from "./color-picker.module.css";

type ColorPickerProps = {
  label: string;
  value: string;
  onChange: (hex: string) => void;
};

export default function ColorPicker({ label, value, onChange }: ColorPickerProps) {
  function handleChange(color: Color) {
    onChange(color.toString("hex").toLowerCase());
  }

  return (
    <AriaColorPicker value={parseColor(value)} onChange={handleChange}>
      <DialogTrigger>
        <Button className={styles.trigger}>
          <ColorSwatch className={styles.swatch} />
          <span className={styles.label}>{label}</span>
          <span className={styles.value}>{value}</span>
        </Button>
        <Popover className={styles.popover}>
          <Dialog className={styles.dialog}>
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
          </Dialog>
        </Popover>
      </DialogTrigger>
    </AriaColorPicker>
  );
}
