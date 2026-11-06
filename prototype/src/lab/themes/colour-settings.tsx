import { useId } from "react";
import {
  ColorArea,
  ColorField,
  ColorPicker,
  ColorSlider,
  ColorThumb,
  Input,
  Label,
  SliderTrack,
  parseColor,
  type Color,
} from "react-aria-components";
import { CreateStampLink } from "@/features/collection";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import pickerStyles from "@/ui/color-picker/color-picker.module.css";
import fieldStyles from "@/ui/field/field.module.css";
import { IconButton } from "@/ui/icon-button";
import { CheckIcon } from "@/ui/icons";
import { Logo } from "@/ui/logo";
import { useExploration } from "../use-exploration";
import { pickColour, usePickedColour } from "./picked-colour";
import { isPickerVersion, resolveTokens, runChecks, themeTokens, type CheckResult, type Scheme } from "./theme-tokens";
import "./colour-settings.css";

const SCHEMES: Scheme[] = ["light", "dark"];

const SCHEME_NAMES: Record<Scheme, string> = { light: "Light", dark: "Dark" };

type PreviewProps = {
  scheme: Scheme;
  checks: CheckResult[];
};

function describeChecks(checks: CheckResult[]) {
  const failed = checks.filter((check) => !check.passes);

  if (failed.length === 0) {
    return "Everything is easy to read.";
  }

  return `Hard to read: ${failed.map((check) => `${check.label.toLowerCase()} (${check.ratio.toFixed(1)}:1)`).join(", ")}.`;
}

function Preview({ scheme, checks }: PreviewProps) {
  const captionId = useId();
  const isReadable = checks.every((check) => check.passes);

  return (
    <figure className="colour-preview" aria-labelledby={captionId}>
      <figcaption id={captionId} className="colour-preview__caption">
        {SCHEME_NAMES[scheme]}
      </figcaption>
      <div className="colour-preview__frame" data-theme-preview={scheme} inert>
        <Logo />
        <div className="colour-preview__row">
          <IconButton variant="brand" label="Save">
            <CheckIcon />
          </IconButton>
          <Badge tone="accent">In your collection</Badge>
        </div>
        <div className="colour-preview__row">
          <Button variant="text">Search again</Button>
          <span className="colour-preview__focus">Focused</span>
        </div>
        <CreateStampLink />
      </div>
      <p className="colour-preview__status" data-readable={isReadable}>
        {describeChecks(checks)}
      </p>
    </figure>
  );
}

export function ColourSettings() {
  const { current, values } = useExploration("themes");
  const pickedHex = usePickedColour();
  const headingId = useId();

  if (!isPickerVersion(current)) {
    return null;
  }

  const previews = SCHEMES.map((scheme) => {
    const resolved = resolveTokens(themeTokens(current, values, pickedHex, scheme));

    return { scheme, resolved, checks: runChecks(resolved) };
  });
  const scopedCss = previews
    .map(
      (preview) =>
        `[data-theme-preview="${preview.scheme}"] { color-scheme: ${preview.scheme}; ${Object.entries(preview.resolved)
          .map(([name, value]) => `${name}: ${value};`)
          .join(" ")} }`,
    )
    .join("\n");

  function handleChange(colour: Color) {
    pickColour(colour.toString("hex").toLowerCase());
  }

  return (
    <section className="colour-settings" aria-labelledby={headingId}>
      <style>{scopedCss}</style>
      <div className="colour-settings__intro">
        <h2 id={headingId} className="colour-settings__title">
          Colour
        </h2>
        <p className="colour-settings__description">Choose the main colour for buttons, links and your logo.</p>
      </div>
      <ColorPicker value={parseColor(pickedHex)} onChange={handleChange}>
        <div className="colour-settings__picker">
          <ColorArea className={pickerStyles.area} colorSpace="hsb" xChannel="saturation" yChannel="brightness">
            <ColorThumb className={pickerStyles.thumb} />
          </ColorArea>
          <ColorSlider aria-label="Hue" colorSpace="hsb" channel="hue">
            <SliderTrack className={pickerStyles.track}>
              <ColorThumb className={`${pickerStyles.thumb} ${pickerStyles.trackThumb}`} />
            </SliderTrack>
          </ColorSlider>
          <ColorField className={`${fieldStyles.field} ${fieldStyles.underlined}`}>
            <Label className={fieldStyles.label}>Hex</Label>
            <span className={fieldStyles.control}>
              <Input className={fieldStyles.input} />
              <span className={fieldStyles.accentLine} aria-hidden="true" />
            </span>
          </ColorField>
          {current === "adjusted" && (
            <dl className="colour-settings__compare">
              <div>
                <dt>You picked</dt>
                <dd className="colour-settings__chip" style={{ background: pickedHex }} />
              </div>
              {previews.map((preview) => (
                <div key={preview.scheme}>
                  <dt>{SCHEME_NAMES[preview.scheme]}</dt>
                  <dd className="colour-settings__chip" style={{ background: preview.resolved["--color-action-brand"] }} />
                </div>
              ))}
            </dl>
          )}
        </div>
      </ColorPicker>
      <div className="colour-settings__previews">
        {previews.map((preview) => (
          <Preview key={preview.scheme} scheme={preview.scheme} checks={preview.checks} />
        ))}
      </div>
    </section>
  );
}
