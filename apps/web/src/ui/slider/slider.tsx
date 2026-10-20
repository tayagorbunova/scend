"use client";

import type { CSSProperties } from "react";
import {
  Label,
  Slider as AriaSlider,
  SliderOutput,
  SliderThumb,
  SliderTrack,
  type SliderProps as AriaSliderProps,
} from "react-aria-components";
import styles from "./slider.module.css";

type SliderProps = Pick<
  AriaSliderProps<number>,
  "value" | "minValue" | "maxValue" | "step" | "formatOptions" | "isDisabled" | "onChange"
> & {
  label: string;
};

function getFillStyle(thumbPercent: number) {
  return { "--thumb-percent": thumbPercent } as CSSProperties;
}

export function Slider({ label, ...props }: SliderProps) {
  return (
    <AriaSlider {...props} className={styles.slider}>
      <div className={styles.header}>
        <Label className={styles.label}>{label}</Label>
        <SliderOutput className={styles.output} />
      </div>
      <SliderTrack className={styles.track}>
        {({ state }) => (
          <>
            <div className={styles.fill} style={getFillStyle(state.getThumbPercent(0))} />
            <SliderThumb className={styles.thumb} />
          </>
        )}
      </SliderTrack>
    </AriaSlider>
  );
}
