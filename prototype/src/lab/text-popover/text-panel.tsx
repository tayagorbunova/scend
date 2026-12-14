import { MAX_TEXT_LENGTH } from "@scend/contracts";
import { useEffect, useRef, type CSSProperties } from "react";
import { IconButton } from "@/ui/icon-button";
import { IconChoiceGroup, type IconChoiceOption } from "@/ui/icon-choice-group";
import { BinIcon, PlusIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { Slider } from "@/ui/slider";
import { useEditorStore } from "@/features/editor/state/editor-provider";
import { useExploration } from "../use-exploration";
import type { Values } from "../types";
import styles from "./text-panel.module.css";
import { textLabel, textSize, useTextPanel } from "./use-text-panel";

type VersionProps = { values: Values };

const MIN_SIZE = 8;

export function AddTextButton() {
  const panel = useTextPanel();

  return (
    <IconButton label="Add text" variant="ghost" size="sm" iconSize="lg" isDisabled={panel.isFull} onPress={panel.add}>
      <PlusIcon />
    </IconButton>
  );
}

function RemoveButton({ id, index }: { id: string; index: number }) {
  const panel = useTextPanel();

  return (
    <IconButton label={`Remove text ${index + 1}`} variant="ghost" size="xs" onPress={() => panel.remove(id)}>
      <BinIcon />
    </IconButton>
  );
}

function SizeSlider({ max }: { max: number }) {
  const panel = useTextPanel();

  if (!panel.selected) {
    return <Message kind="note">Pick a text to change its size.</Message>;
  }

  return (
    <Slider
      label="Size"
      value={textSize(panel.selected)}
      minValue={MIN_SIZE}
      maxValue={max}
      step={1}
      onChange={panel.setSize}
    />
  );
}

function Empty() {
  return <Message kind="note">No text on this stamp yet.</Message>;
}

function ListVersion({ values }: VersionProps) {
  const panel = useTextPanel();
  const backgroundColor = useEditorStore((state) => state.backgroundColor);
  const fontClass = values.font === "Stamp font" ? styles.serif : "";

  return (
    <div className={styles.panel} style={{ "--row-height": `${values.rowHeight}px` } as CSSProperties}>
      {panel.texts.length === 0 && <Empty />}
      {panel.texts.length > 0 && (
        <ul className={styles.rows} aria-label="Texts on the stamp">
          {panel.texts.map((text, index) => (
            <li key={text.id} className={styles.slot}>
              <button
                type="button"
                className={styles.row}
                aria-pressed={text.id === panel.selected?.id}
                onClick={() => panel.select(text.id)}
              >
                <span className={`${styles.swatch} ${styles.serif}`} style={{ background: backgroundColor, color: text.fill }}>
                  Aa
                </span>
                <span className={`${styles.label} ${fontClass}`}>{textLabel(text, index)}</span>
              </button>
              <span className={styles.remove}>
                <RemoveButton id={text.id} index={index} />
              </span>
            </li>
          ))}
        </ul>
      )}
      {panel.texts.length > 0 && <SizeSlider max={Number(values.maxSize)} />}
    </div>
  );
}

function InlineVersion({ values }: VersionProps) {
  const panel = useTextPanel();
  const fields = useRef(new Map<string, HTMLTextAreaElement>());
  const known = useRef(new Set(panel.texts.map((text) => text.id)));
  const fontClass = values.font === "Stamp font" ? styles.serif : "";

  useEffect(() => {
    const added = panel.texts.find((text) => !known.current.has(text.id));

    known.current = new Set(panel.texts.map((text) => text.id));

    if (added) {
      fields.current.get(added.id)?.select();
    }
  }, [panel.texts]);

  if (panel.texts.length === 0) {
    return <Empty />;
  }

  return (
    <ul
      className={styles.fields}
      aria-label="Texts on the stamp"
      style={{ "--field-gap": `${values.gap}px`, "--max-lines": values.maxLines, minWidth: "17rem" } as CSSProperties}
    >
      {panel.texts.map((text, index) => {
        const isSelected = text.id === panel.selected?.id;

        return (
          <li key={text.id} className={styles.fieldRow} data-selected={isSelected || undefined}>
            <div className={styles.fieldStack}>
              <textarea
                ref={(node) => {
                  if (node) {
                    fields.current.set(text.id, node);
                  } else {
                    fields.current.delete(text.id);
                  }
                }}
                className={`${styles.input} ${fontClass}`}
                aria-label={`Text ${index + 1}`}
                value={text.text}
                maxLength={MAX_TEXT_LENGTH}
                rows={1}
                placeholder="Type something"
                onFocus={() => panel.select(text.id)}
                onChange={(event) => panel.setText(text.id, event.target.value)}
              />
              {isSelected && <SizeSlider max={96} />}
            </div>
            <span className={styles.fieldRemove}>
              <RemoveButton id={text.id} index={index} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

const SPECIMEN_STEPS = [
  { id: "s", label: "Small", size: 20, glyph: "0.8rem" },
  { id: "m", label: "Medium", size: 24, glyph: "1rem" },
  { id: "l", label: "Large", size: 32, glyph: "1.25rem" },
  { id: "title", label: "Title", size: 48, glyph: "1.55rem" },
] as const;

type StepId = (typeof SPECIMEN_STEPS)[number]["id"];

function SpecimenVersion({ values }: VersionProps) {
  const panel = useTextPanel();
  const steps = values.steps === "S M L" ? SPECIMEN_STEPS.slice(0, 3) : SPECIMEN_STEPS;
  const options: IconChoiceOption<StepId>[] = steps.map((step) => ({
    id: step.id,
    label: step.label,
    icon: (
      <span className={styles.glyph} style={{ fontSize: step.glyph }}>
        Aa
      </span>
    ),
  }));
  const selectedSize = panel.selected ? textSize(panel.selected) : null;
  const selectedStep = steps.find((step) => step.size === selectedSize);

  function stepName(size: number) {
    return steps.find((step) => step.size === size)?.label ?? `${size} px`;
  }

  return (
    <div className={styles.panel}>
      {panel.texts.length === 0 && <Empty />}
      {panel.texts.length > 0 && (
        <ul className={styles.rows} aria-label="Texts on the stamp">
          {panel.texts.map((text, index) => (
            <li key={text.id} className={styles.slot}>
              <button
                type="button"
                className={styles.specimen}
                aria-pressed={text.id === panel.selected?.id}
                onClick={() => panel.select(text.id)}
              >
                <span
                  className={styles.specimenText}
                  style={{ fontSize: `${Math.min(textSize(text) * Number(values.preview), 30)}px`, color: text.fill === "#ffffff" ? undefined : text.fill }}
                >
                  {textLabel(text, index)}
                </span>
                <span className={styles.specimenSize}>{stepName(textSize(text))}</span>
              </button>
              <span className={styles.remove}>
                <RemoveButton id={text.id} index={index} />
              </span>
            </li>
          ))}
        </ul>
      )}
      {panel.texts.length > 0 && !panel.selected && <Message kind="note">Pick a text to change its size.</Message>}
      {panel.selected && (
        <IconChoiceGroup
          label="Size"
          options={options}
          selectedId={(selectedStep?.id ?? "custom") as StepId}
          onSelect={(id) => panel.setSize(SPECIMEN_STEPS.find((step) => step.id === id)!.size)}
        />
      )}
    </div>
  );
}

export function TextPanel() {
  const { current, values, key } = useExploration("text-popover");

  if (current === "inline") {
    return <InlineVersion key={key} values={values} />;
  }

  if (current === "specimen") {
    return <SpecimenVersion key={key} values={values} />;
  }

  return <ListVersion key={key} values={values} />;
}
