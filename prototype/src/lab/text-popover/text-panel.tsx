import { MAX_TEXT_LENGTH } from "@scend/contracts";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { useEditorStore } from "@/features/editor/state/editor-provider";
import type { StampText } from "@/features/editor/types/editor-state";
import { IconButton } from "@/ui/icon-button";
import { BinIcon, PlusIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { Slider } from "@/ui/slider";
import { useExploration } from "../use-exploration";
import type { Values } from "../types";
import styles from "./text-panel.module.css";
import { textLabel, textSize, useTextPanel } from "./use-text-panel";

type VersionProps = { values: Values; editIn: "row" | "below" };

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

function Chip({ text }: { text: StampText }) {
  const backgroundColor = useEditorStore((state) => state.backgroundColor);

  return (
    <span className={`${styles.swatch} ${styles.serif}`} style={{ background: backgroundColor, color: text.fill }}>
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

function RowEditor({ text, fontClass, onDone }: { text: StampText; fontClass: string; onDone: () => void }) {
  const panel = useTextPanel();
  const original = useRef(text.text);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => field.current?.select(), []);

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onDone();
    }

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      panel.setText(text.id, original.current);
      onDone();
    }
  }

  return (
    <div className={`${styles.row} ${styles.editing}`}>
      <Chip text={text} />
      <textarea
        ref={field}
        className={`${styles.rowInput} ${fontClass}`}
        aria-label="Text"
        value={text.text}
        maxLength={MAX_TEXT_LENGTH}
        rows={1}
        wrap="off"
        onChange={(event) => panel.setText(text.id, event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={onDone}
      />
    </div>
  );
}

function BelowEditor({ text, fontClass, isNew }: { text: StampText; fontClass: string; isNew: boolean }) {
  const panel = useTextPanel();
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isNew) {
      field.current?.select();
    }
  }, [isNew]);

  return (
    <label className={styles.editor}>
      <span className={styles.editorLabel}>Text</span>
      <textarea
        ref={field}
        className={`${styles.editorInput} ${fontClass}`}
        value={text.text}
        maxLength={MAX_TEXT_LENGTH}
        rows={2}
        placeholder="Type something"
        onChange={(event) => panel.setText(text.id, event.target.value)}
      />
    </label>
  );
}

function ListVersion({ values, editIn }: VersionProps) {
  const panel = useTextPanel();
  const newId = useNewTextId(panel.texts);
  const [editingId, setEditingId] = useState<string | null>(null);
  const rows = useRef(new Map<string, HTMLButtonElement>());
  const fontClass = values.font === "Stamp font" ? (styles.serif ?? "") : "";

  useEffect(() => {
    if (newId && editIn === "row") {
      setEditingId(newId);
    }
  }, [newId, editIn]);

  function handleRowPress(id: string) {
    if (editIn === "row" && id === panel.selected?.id) {
      setEditingId(id);
    } else {
      panel.select(id);
    }
  }

  function stopEditing(id: string) {
    setEditingId(null);
    requestAnimationFrame(() => rows.current.get(id)?.focus());
  }

  return (
    <div className={styles.panel} style={{ "--row-height": `${values.rowHeight}px` } as CSSProperties}>
      {panel.texts.length === 0 && <Message kind="note">No text on this stamp yet.</Message>}
      {panel.texts.length > 0 && (
        <ul className={styles.rows} aria-label="Texts on the stamp">
          {panel.texts.map((text, index) => (
            <li key={text.id} className={styles.slot}>
              {editingId === text.id ? (
                <RowEditor text={text} fontClass={fontClass} onDone={() => stopEditing(text.id)} />
              ) : (
                <button
                  ref={(node) => {
                    if (node) {
                      rows.current.set(text.id, node);
                    }
                  }}
                  type="button"
                  className={styles.row}
                  aria-pressed={text.id === panel.selected?.id}
                  onClick={() => handleRowPress(text.id)}
                >
                  <Chip text={text} />
                  <span className={`${styles.label} ${fontClass}`}>{textLabel(text, index)}</span>
                </button>
              )}
              <span className={styles.remove}>
                <RemoveButton id={text.id} index={index} />
              </span>
            </li>
          ))}
        </ul>
      )}
      {panel.texts.length > 0 && !panel.selected && (
        <Message kind="note">Pick a text to {editIn === "below" ? "edit it" : "change its size"}.</Message>
      )}
      {panel.selected && editIn === "below" && (
        <BelowEditor key={panel.selected.id} text={panel.selected} fontClass={fontClass} isNew={panel.selected.id === newId} />
      )}
      {panel.selected && (
        <Slider
          label="Size"
          value={textSize(panel.selected)}
          minValue={MIN_SIZE}
          maxValue={Number(values.maxSize)}
          step={1}
          onChange={panel.setSize}
        />
      )}
    </div>
  );
}

export function TextPanel() {
  const { current, values, key } = useExploration("text-popover");

  return <ListVersion key={key} values={values} editIn={current === "below" ? "below" : "row"} />;
}
