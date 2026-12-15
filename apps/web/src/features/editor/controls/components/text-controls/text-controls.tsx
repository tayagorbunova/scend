import { MAX_TEXT_BLOCKS, MAX_TEXT_LENGTH } from "@scend/contracts";
import { useEffect, useEffectEvent, useId, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import { isComposingKey } from "@/lib/is-composing-key";
import { IconButton } from "@/ui/icon-button";
import { BinIcon, PlusIcon } from "@/ui/icons";
import { Message } from "@/ui/message";
import { PopoverHeader } from "@/ui/popover";
import { Slider } from "@/ui/slider";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { getTextName } from "../../../helpers/layer-names";
import { useEditorActions, useEditorStore } from "../../../state/editor-provider";
import { selectSelectedText } from "../../../state/editor-selectors";
import type { StampText } from "../../../types/editor-state";
import styles from "./text-controls.module.css";

type TextChipProps = {
  text: StampText;
};

type SizeSliderProps = {
  text: StampText;
};

type FinishVia = "keyboard" | "blur";

type RowEditorProps = {
  text: StampText;
  hintId: string;
  onFinish: (via: FinishVia) => void;
};

const MIN_SIZE = 8;
const MAX_SIZE = 96;

const ROW_HINT = "Press again to edit the words.";
const EDITOR_HINT = "Enter keeps the words, Shift+Enter starts a new line, Escape puts them back.";

function TextChip({ text }: TextChipProps) {
  const backgroundColor = useEditorStore((state) => state.backgroundColor);

  return (
    <span
      aria-hidden
      className={styles.chip}
      style={{ background: backgroundColor, color: text.fill }}
    >
      Aa
    </span>
  );
}

function RowEditor({ text, hintId, onFinish }: RowEditorProps) {
  const { setText } = useEditorActions();
  const [original] = useState(text.text);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (isComposingKey(event)) {
      return;
    }

    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onFinish("keyboard");
    }

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setText(text.id, original);
      onFinish("keyboard");
    }
  }

  return (
    <div className={`${styles.row} ${styles.editing}`}>
      <TextChip text={text} />
      <textarea
        ref={inputRef}
        className={styles.input}
        aria-label="Edit text"
        aria-describedby={hintId}
        dir="auto"
        value={text.text}
        maxLength={MAX_TEXT_LENGTH}
        rows={text.text.split("\n").length}
        wrap="off"
        spellCheck={false}
        onChange={(event) => setText(text.id, event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => onFinish("blur")}
      />
    </div>
  );
}

function SizeSlider({ text }: SizeSliderProps) {
  const { setTextSize } = useEditorActions();
  const size = Math.round(text.fontSize * text.scaleX);
  const [range, setRange] = useState({ min: MIN_SIZE, max: MAX_SIZE });

  if (size < range.min || size > range.max) {
    setRange({ min: Math.min(range.min, size), max: Math.max(range.max, size) });
  }

  return (
    <Slider
      label="Size"
      value={size}
      minValue={range.min}
      maxValue={range.max}
      step={1}
      onChange={(value) => setTextSize(text.id, value)}
    />
  );
}

export function TextControls() {
  const texts = useEditorStore((state) => state.texts);
  const selected = useEditorStore(selectSelectedText);
  const { select, addText, deleteText } = useEditorActions();
  const [editingId, setEditingId] = useState<StampText["id"] | null>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const rowButtons = useRef(new Map<StampText["id"], HTMLButtonElement>());
  const rowHintId = useId();
  const editorHintId = useId();
  const selectedId = selected?.id;

  function focusRowOrAdd(text: StampText | undefined) {
    (text ? rowButtons.current.get(text.id) : addButtonRef.current)?.focus();
  }

  function rowButtonRef(id: StampText["id"]) {
    return (node: HTMLButtonElement | null) => {
      if (node) {
        rowButtons.current.set(id, node);
      }

      return () => {
        rowButtons.current.delete(id);
      };
    };
  }

  const focusOnOpen = useEffectEvent(() => focusRowOrAdd(selected ?? texts[0]));

  useEffect(() => focusOnOpen(), []);

  useEffect(() => {
    if (selectedId) {
      rowButtons.current.get(selectedId)?.scrollIntoView({ block: "nearest" });
    }
  }, [selectedId]);

  function handleAdd() {
    const id = crypto.randomUUID();

    addText(id);
    setEditingId(id);
  }

  function handleRowPress(id: StampText["id"]) {
    if (id === selectedId) {
      setEditingId(id);
    } else {
      select({ kind: "text", id });
    }
  }

  function handleEditFinish(id: StampText["id"], via: FinishVia) {
    if (via === "blur") {
      setEditingId(null);
      return;
    }

    flushSync(() => setEditingId(null));
    rowButtons.current.get(id)?.focus();
  }

  function handleRemove(id: StampText["id"]) {
    const index = texts.findIndex((text) => text.id === id);
    const next = texts[index + 1] ?? texts[index - 1];

    flushSync(() => deleteText(id));
    focusRowOrAdd(next);
  }

  function renderRow(text: StampText) {
    const name = getTextName(texts, text);
    const isSelected = text.id === selectedId;
    const describedBy = isSelected ? rowHintId : undefined;
    let content = (
      <button
        ref={rowButtonRef(text.id)}
        type="button"
        className={styles.row}
        aria-pressed={isSelected}
        aria-describedby={describedBy}
        onClick={() => handleRowPress(text.id)}
      >
        <TextChip text={text} />
        <span className={styles.name} dir="auto">
          {name}
        </span>
      </button>
    );

    if (editingId === text.id) {
      content = (
        <RowEditor
          text={text}
          hintId={editorHintId}
          onFinish={(via) => handleEditFinish(text.id, via)}
        />
      );
    }

    return (
      <li key={text.id} className={styles.slot}>
        {content}
        <span className={styles.remove}>
          <IconButton
            label={`Remove ${name}`}
            variant="ghost"
            size="xs"
            onPress={() => handleRemove(text.id)}
          >
            <BinIcon />
          </IconButton>
        </span>
      </li>
    );
  }

  return (
    <>
      <PopoverHeader
        title="Text"
        action={
          <IconButton
            ref={addButtonRef}
            label="Add text"
            variant="ghost"
            size="sm"
            iconSize="lg"
            isDisabled={texts.length >= MAX_TEXT_BLOCKS}
            onPress={handleAdd}
          >
            <PlusIcon />
          </IconButton>
        }
      />
      <div className={styles.controls}>
        <VisuallyHidden id={rowHintId}>{ROW_HINT}</VisuallyHidden>
        <VisuallyHidden id={editorHintId}>{EDITOR_HINT}</VisuallyHidden>
        {texts.length > 0 && (
          <ul className={styles.rows} aria-label="Texts on the stamp">
            {texts.map(renderRow)}
          </ul>
        )}
        <div className={styles.body}>
          {texts.length === 0 && <Message kind="note">No text on this stamp yet.</Message>}
          {texts.length > 0 && !selected && (
            <Message kind="note">Pick a text to change its size.</Message>
          )}
          {selected && <SizeSlider key={selected.id} text={selected} />}
          {texts.length >= MAX_TEXT_BLOCKS && (
            <Message kind="note">A stamp holds up to {MAX_TEXT_BLOCKS} texts.</Message>
          )}
        </div>
      </div>
    </>
  );
}
