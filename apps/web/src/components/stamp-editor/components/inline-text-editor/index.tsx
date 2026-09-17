"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { fraunces } from "@/styles/fonts";
import styles from "./inline-text-editor.module.css";

type Props = {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fill: string;
  rotation: number;
  scaleX: number;
  scaleY: number;
  onFinish: (text: string | null, restoreFocus: boolean) => void;
};

export default function InlineTextEditor({ onFinish, ...block }: Props) {
  const [value, setValue] = useState(block.text);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const finished = useRef(false);

  function finish(save: boolean, restoreFocus = false) {
    if (finished.current) return;
    finished.current = true;
    onFinish(save ? value : null, restoreFocus);
  }

  useEffect(() => {
    const input = inputRef.current;
    input?.focus({ preventScroll: true });
    input?.setSelectionRange(input.value.length, input.value.length);
  }, []);

  useLayoutEffect(() => {
    const input = inputRef.current;
    if (!input) return;
    input.style.height = "0px";
    input.style.height = `${Math.max(input.scrollHeight, block.fontSize * 1.2 + 8)}px`;
  }, [value, block.fontSize]);

  return (
    <textarea
      ref={inputRef}
      className={styles.inlineTextEditor}
      aria-label="Edit stamp text"
      aria-describedby="inline-text-instructions"
      value={value}
      spellCheck={false}
      style={{
        left: block.x,
        top: block.y,
        fontFamily: fraunces.style.fontFamily,
        fontSize: block.fontSize,
        color: block.fill,
        transform: `rotate(${block.rotation}deg) scale(${block.scaleX}, ${block.scaleY})`,
      }}
      onChange={(event) => setValue(event.target.value)}
      onBlur={() => finish(true)}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.nativeEvent.isComposing) return;
        if (event.key === "Escape") {
          event.preventDefault();
          finish(false, true);
        } else if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
          event.preventDefault();
          finish(true, true);
        }
      }}
    />
  );
}
