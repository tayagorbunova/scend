import { MAX_TEXT_BLOCKS, MAX_TEXT_LENGTH } from "@scend/contracts";
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { useEditorStore } from "@/features/editor/state/editor-provider";
import type { StampText } from "@/features/editor/types/editor-state";
import { isComposingKey } from "@/lib/is-composing-key";
import { IconButton } from "@/ui/icon-button";
import { BinIcon, PlusIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { Slider } from "@/ui/slider";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { useExploration } from "../use-exploration";
import type { Values } from "../types";
import styles from "./text-panel.module.css";
import { findTextFixture } from "./text-fixtures";
import { textLabel, textSize, useTextPanel } from "./use-text-panel";

type PanelProps = { values: Values; stateId: string };

type Finish = { restoreFocus: boolean };

const MIN_SIZE = 8;

const EDIT_HINT = "Press again to edit the words.";

const EDITOR_HINT = "Enter keeps the words, Shift+Enter starts a new line, Escape puts them back.";

let isOpeningForState = false;

export function openForState(trigger: HTMLElement | null) {
  isOpeningForState = true;
  trigger?.click();
}

export function AddTextButton() {
  const panel = useTextPanel();

  return (
    <IconButton label="Add text" variant="ghost" size="sm" iconSize="lg" isDisabled={panel.isFull} onPress={panel.add}>
      <PlusIcon />
    </IconButton>
  );
}

function Chip({ text }: { text: StampText }) {
  const backgroundColor = useEditorStore((state) => state.backgroundColor);

  return (
    <span aria-hidden className={`${styles.swatch} ${styles.serif}`} style={{ background: backgroundColor, color: text.fill }}>
      Aa
    </span>
  );
}

function useNewTextId(texts: StampText[]) {
  const known = useRef(new Set(texts.map((text) => text.id)));
  const [newId, setNewId] = useState<string | null>(null);

  useEffect(() => {
    const added = texts.find((text) => !known.current.has(text.id));

    known.current = new Set(texts.map((text) => text.id));

    if (added) {
      setNewId(added.id);
    }
  }, [texts]);

  return newId;
}

type RowEditorProps = { text: StampText; fontClass: string; hintId: string; onDone: (finish: Finish) => void };

function RowEditor({ text, fontClass, hintId, onDone }: RowEditorProps) {
  const panel = useTextPanel();
  const original = useRef(text.text);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => field.current?.select(), []);

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (isComposingKey(event)) {
      return;
    }

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onDone({ restoreFocus: true });
    }

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      panel.setText(text.id, original.current);
      onDone({ restoreFocus: true });
    }
  }

  return (
    <div className={`${styles.row} ${styles.editing}`}>
      <Chip text={text} />
      <textarea
        ref={field}
        className={`${styles.rowInput} ${fontClass}`}
        aria-label="Edit text"
        aria-describedby={hintId}
        dir="auto"
        value={text.text}
        maxLength={MAX_TEXT_LENGTH}
        rows={1}
        wrap="off"
        spellCheck={false}
        onChange={(event) => panel.setText(text.id, event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => onDone({ restoreFocus: false })}
      />
    </div>
  );
}

function findAddButton(panel: HTMLElement | null) {
  return panel?.closest("[role=dialog]")?.querySelector<HTMLElement>('button[aria-label="Add text"]');
}

function TextPanelContent({ values, stateId }: PanelProps) {
  const panel = useTextPanel();
  const fixture = findTextFixture(stateId);
  const newId = useNewTextId(panel.texts);
  const [editingId, setEditingId] = useState(() =>
    fixture.editingIndex === undefined ? null : (panel.texts[fixture.editingIndex]?.id ?? null),
  );
  const hoveredId = fixture.hoveredIndex === undefined ? null : panel.texts[fixture.hoveredIndex]?.id;
  const rows = useRef(new Map<string, HTMLButtonElement>());
  const panelRef = useRef<HTMLDivElement>(null);
  const editHintId = useId();
  const editorHintId = useId();
  const fontClass = values.font === "Stamp font" ? (styles.serif ?? "") : "";
  const selectedSize = panel.selected ? textSize(panel.selected) : null;

  useEffect(() => {
    if (newId) {
      setEditingId(newId);
    }
  }, [newId]);

  useEffect(() => {
    const opening = panel.selected ?? panel.texts[0];
    const focusOptions = isOpeningForState ? { focusVisible: false } : undefined;

    isOpeningForState = false;

    if (editingId) {
      return;
    }

    if (opening) {
      rows.current.get(opening.id)?.focus(focusOptions);
    } else {
      findAddButton(panelRef.current)?.focus(focusOptions);
    }
  }, []);

  useEffect(() => {
    const row = panel.selected ? rows.current.get(panel.selected.id) : undefined;

    row?.scrollIntoView({ block: "nearest" });
  }, [panel.selected]);

  function handleRowPress(id: string) {
    if (id === panel.selected?.id) {
      setEditingId(id);
    } else {
      panel.select(id);
    }
  }

  function stopEditing(id: string, finish: Finish) {
    if (!finish.restoreFocus) {
      setEditingId(null);
      return;
    }

    flushSync(() => setEditingId(null));
    rows.current.get(id)?.focus();
  }

  function handleRemove(id: string) {
    const index = panel.texts.findIndex((text) => text.id === id);
    const next = panel.texts[index + 1] ?? panel.texts[index - 1];
    flushSync(() => panel.remove(id));

    const target = next ? rows.current.get(next.id) : findAddButton(panelRef.current);

    target?.focus();
  }

  return (
    <div ref={panelRef} className={styles.panel} style={{ "--row-height": `${values.rowHeight}px` } as CSSProperties}>
      <VisuallyHidden id={editHintId}>{EDIT_HINT}</VisuallyHidden>
      <VisuallyHidden id={editorHintId}>{EDITOR_HINT}</VisuallyHidden>
      {panel.texts.length > 0 && (
        <ul className={styles.rows} aria-label="Texts on the stamp">
          {panel.texts.map((text, index) => {
            const label = textLabel(text, index);
            const isSelected = text.id === panel.selected?.id;

            return (
              <li key={text.id} className={styles.slot} data-hovered={text.id === hoveredId || undefined}>
                {editingId === text.id ? (
                  <RowEditor
                    text={text}
                    fontClass={fontClass}
                    hintId={editorHintId}
                    onDone={(finish) => stopEditing(text.id, finish)}
                  />
                ) : (
                  <button
                    ref={(node) => {
                      if (node) {
                        rows.current.set(text.id, node);
                      } else {
                        rows.current.delete(text.id);
                      }
                    }}
                    type="button"
                    className={styles.row}
                    aria-pressed={isSelected}
                    aria-describedby={isSelected ? editHintId : undefined}
                    onClick={() => handleRowPress(text.id)}
                  >
                    <Chip text={text} />
                    <span className={`${styles.label} ${fontClass}`} dir="auto">
                      {label}
                    </span>
                  </button>
                )}
                <span className={styles.remove}>
                  <IconButton label={`Remove ${label}`} variant="ghost" size="xs" onPress={() => handleRemove(text.id)}>
                    <BinIcon />
                  </IconButton>
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <div className={styles.body}>
        {panel.texts.length === 0 && <Message kind="note">No text on this stamp yet.</Message>}
        {panel.texts.length > 0 && !panel.selected && <Message kind="note">Pick a text to change its size.</Message>}
        {panel.selected && selectedSize !== null && (
          <Slider
            label="Size"
            value={selectedSize}
            minValue={Math.min(MIN_SIZE, selectedSize)}
            maxValue={Math.max(Number(values.maxSize), selectedSize)}
            step={1}
            onChange={panel.setSize}
          />
        )}
        {panel.isFull && <Message kind="note">A stamp holds up to {MAX_TEXT_BLOCKS} texts.</Message>}
      </div>
    </div>
  );
}

export function TextPanel() {
  const { current, values, key } = useExploration("text-popover");

  return <TextPanelContent key={key} values={values} stateId={current} />;
}
