"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { fraunces } from "@/styles/fonts";
import { MAX_TEXT_LENGTH, type StampTextBlock } from "@scend/contracts";
import styles from "./inline-text-editor.module.css";

type InlineTextEditorProps = Omit<StampTextBlock, "id"> & {
  onFinish: (text: string | null, restoreFocus: boolean) => void;
};

/**
 * Edits a local draft over the canvas text. Blur or Ctrl/Cmd+Enter saves;
 * Escape cancels with null. Keyboard exit requests canvas focus restoration.
 */

export default function InlineTextEditor({ onFinish, ...textBlock }: InlineTextEditorProps) {
  const [draft, setDraft] = useState(textBlock.text);

  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Prevent focus restoration from triggering a second finish through blur.
  const finished = useRef(false);

  useEffect(() => {
    const input = inputRef.current;

    input?.focus({ preventScroll: true });
    input?.setSelectionRange(input.value.length, input.value.length);
  }, []);

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) {
      return;
    }
    input.style.height = "0px";
    input.style.height = `${Math.max(input.scrollHeight, textBlock.fontSize * 1.2 + 8)}px`;
  }, [draft, textBlock.fontSize]);

  function finish(action: "save" | "cancel", restoreFocus = false) {
    if (finished.current) {
      return;
    }

    finished.current = true;
    onFinish(action === "save" ? draft : null, restoreFocus);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    event.stopPropagation();

    if (event.nativeEvent.isComposing) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      finish("cancel", true);
    } else if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      finish("save", true);
    }
  }

  return (
    <textarea
      ref={inputRef}
      className={styles.inlineTextEditor}
      aria-label="Edit stamp text"
      aria-describedby="inline-text-instructions"
      value={draft}
      maxLength={MAX_TEXT_LENGTH}
      spellCheck={false}
      style={{
        left: textBlock.x,
        top: textBlock.y,
        fontFamily: fraunces.style.fontFamily,
        fontSize: textBlock.fontSize,
        color: textBlock.fill,
        transform: `rotate(${textBlock.rotation}deg) scale(${textBlock.scaleX}, ${textBlock.scaleY})`,
      }}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => finish("save")}
      onKeyDown={handleKeyDown}
    />
  );
}
