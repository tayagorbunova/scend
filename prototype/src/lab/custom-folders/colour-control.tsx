import { useState } from "react";
import {
  Button,
  ColorSlider,
  ColorThumb,
  Radio,
  RadioGroup,
  SliderTrack,
  parseColor,
  type Color,
} from "react-aria-components";
import { PopoverTrigger } from "@/ui/popover";
import { toPastel, type Pastel } from "./folder-tints";
import "./colour-control.css";

const WHITE = "#ffffff";
const GREY = "#808080";

// Below this saturation a colour counts as white or grey.
const NEUTRAL_SATURATION = 10;

type FolderColourProps = {
  value: string;
  pastel: Pastel;
  // Opens with the popover showing, for the lab's colour state.
  defaultOpen?: boolean;
  onChange: (hex: string) => void;
};

// Like the editor's colour picker: a swatch that opens a popover, here with white, grey and a hue strip, because the
// pastel filter keeps only a colour's hue, or whether it's white or grey.
export function FolderColour({ value, pastel, defaultOpen, onChange }: FolderColourProps) {
  const colour = parseColor(value).toFormat("hsb");
  const isNeutral = colour.getChannelValue("saturation") < NEUTRAL_SATURATION;
  // The strip keeps its own position: both ends are the same red, and reading the hue back from the saved hex would
  // turn the right end (360) into the left (0) and make the thumb jump.
  const [stripHue, setStripHue] = useState(() => colour.getChannelValue("hue"));
  // The editor's hue slider, always at full saturation and brightness, so a neutral folder's thumb still sits on a
  // colour.
  const hue = parseColor(`hsb(${stripHue}, 100%, 100%)`);

  function handleHue(picked: Color) {
    setStripHue(picked.getChannelValue("hue"));
    onChange(picked.toString("hex").toLowerCase());
  }

  return (
    <PopoverTrigger
      title="Folder colour"
      placement="end"
      width="wide"
      surface="flat"
      defaultOpen={defaultOpen}
      trigger={
        <Button className="cc-trigger" aria-label="Folder colour" style={{ background: toPastel(value, pastel) }} />
      }
    >
      <div className="cc-picker">
        <RadioGroup
          className="cc-neutrals"
          aria-label="No colour"
          orientation="horizontal"
          value={isNeutral ? value : null}
          onChange={onChange}
        >
          <Radio value={WHITE} aria-label="White" className="cc-dot" style={{ background: toPastel(WHITE, pastel) }} />
          <Radio value={GREY} aria-label="Grey" className="cc-dot" style={{ background: toPastel(GREY, pastel) }} />
        </RadioGroup>
        <ColorSlider
          className="cc-slider"
          aria-label="Hue"
          colorSpace="hsb"
          channel="hue"
          value={hue}
          onChange={handleHue}
        >
          <SliderTrack className="cc-track">
            <ColorThumb
              className="cc-thumb"
              data-muted={isNeutral || undefined}
              style={({ defaultStyle }) => ({ ...defaultStyle, backgroundColor: toPastel(value, pastel) })}
            />
          </SliderTrack>
        </ColorSlider>
      </div>
    </PopoverTrigger>
  );
}
