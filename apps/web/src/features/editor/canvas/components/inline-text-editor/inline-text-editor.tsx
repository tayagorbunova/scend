import { MAX_TEXT_LENGTH } from "@scend/contracts";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { fraunces } from "@/styles/fonts";
import { TEXT_BOX_WIDTH, TEXT_LINE_HEIGHT, TEXT_PADDING } from "../../../constants/text-box";
import type { StampText } from "../../../types/editor-state";
import styles from "./inline-text-editor.module.css";

export type EditFinish = ({ result: "save"; text: StampText["text"] } | { result: "cancel" }) & {
  via: "keyboard" | "blur";
};

type InlineTextEditorProps = {
  text: StampText;
  instructionsId: string;
  onFinish: (finish: EditFinish) => void;
};

function getTextStyle(text: StampText) {
  return {
    "--text-box-width": `${TEXT_BOX_WIDTH}px`,
    "--text-padding": `${TEXT_PADDING}px`,
    "--text-line-height": TEXT_LINE_HEIGHT,
    left: text.x,
    top: text.y,
    fontFamily: fraunces.style.fontFamily,
    fontSize: text.fontSize,
    color: text.fill,
    transform: `rotate(${text.rotation}deg) scale(${text.scaleX}, ${text.scaleY})`,
  } as CSSProperties;
}

export function InlineTextEditor({ text, instructionsId, onFinish }: InlineTextEditorProps) {
  const [draft, setDraft] = useState(text.text);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  // Moving focus back to the canvas blurs the textarea, which would finish a second time.
  const isFinishedRef = useRef(false);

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

    const minHeight = text.fontSize * TEXT_LINE_HEIGHT + 2 * TEXT_PADDING;

    input.style.height = "0px";
    input.style.height = `${Math.max(input.scrollHeight, minHeight)}px`;
  }, [draft, text.fontSize]);

  function finish(result: EditFinish) {
    if (isFinishedRef.current) {
      return;
    }

    isFinishedRef.current = true;
    onFinish(result);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // compositionend can fire before the last key's keydown: https://developer.mozilla.org/en-US/docs/Web/API/Element/keydown_event#keydown_events_with_ime
    if (event.nativeEvent.isComposing || event.keyCode === 229) {
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      finish({ result: "cancel", via: "keyboard" });
      return;
    }

    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      finish({ result: "save", text: draft, via: "keyboard" });
    }
  }

  return (
    <textarea
      ref={inputRef}
      className={styles.editor}
      style={getTextStyle(text)}
      aria-label="Edit stamp text"
      aria-describedby={instructionsId}
      value={draft}
      maxLength={MAX_TEXT_LENGTH}
      spellCheck={false}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => finish({ result: "save", text: draft, via: "blur" })}
      onKeyDown={handleKeyDown}
    />
  );
}
