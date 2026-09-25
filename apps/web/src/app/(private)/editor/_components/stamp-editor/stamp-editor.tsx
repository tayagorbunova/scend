"use client";

import { useRef, useState } from "react";
import styles from "./stamp-editor.module.css";
import { Group, Layer, Stage } from "react-konva";
import { STAMP_HEIGHT, STAMP_WIDTH } from "@scend/contracts";
import { drawStampOutline } from "./draw-stamp-outline";
import {
  Background,
  StampImage,
  Texts,
  TextControls,
  StampControls,
  InlineTextEditor,
  SelectionTransformer,
} from "./components";
import type Konva from "konva";
import { useEditorKeyboardControls, useTextNodes } from "./hooks";
import { useStampEditorStore } from "./store";

const EDITOR_INSTRUCTIONS = `Select an object to edit it. Drag to move, corners to resize, and the top handle to rotate.
                            Focus the canvas: Tab/Shift+Tab select objects, arrow keys move, +/− resize, [ and ] rotate.
                            Tab at the last object leaves the canvas; Shift+Tab at the first goes back. Double-click or
                            double-tap text to type directly on the stamp.`;

export default function StampEditor() {
  const image = useStampEditorStore((state) => state.stamp.image);
  const selection = useStampEditorStore((state) => state.selection);
  const setSelection = useStampEditorStore((state) => state.setSelection);
  const stopEditing = useStampEditorStore((state) => state.stopEditing);
  const updateText = useStampEditorStore((state) => state.updateText);
  const editingText = useStampEditorStore((state) =>
    state.stamp.texts.find((text) => text.id === state.editingTextId),
  );

  const { textNodes, handleTextNodeChange } = useTextNodes();

  const [imageNode, setImageNode] = useState<Konva.Image | null>(null);

  const canvasRef = useRef<HTMLDivElement>(null);

  let selectedNode: Konva.Image | Konva.Text | null = null;

  if (selection?.kind === "image") {
    selectedNode = imageNode;
  } else if (selection?.kind === "text") {
    selectedNode = textNodes.get(selection.id) ?? null;
  }

  const handleKeyDown = useEditorKeyboardControls({
    isImageReady: Boolean(imageNode),
    imageWidth: imageNode?.width() ?? 0,
  });

  function handleStagePress(event: Konva.KonvaEventObject<MouseEvent | TouchEvent>) {
    if (event.target === event.target.getStage()) {
      setSelection(null);
    }
  }

  function handleTextEditingFinish(value: string | null, restoreFocus: boolean) {
    if (!editingText) {
      return;
    }

    if (value !== null) {
      updateText(editingText.id, { text: value });
    }

    stopEditing();

    if (restoreFocus) {
      canvasRef.current?.focus({ preventScroll: true });
    }
  }

  return (
    <section aria-label="Stamp editor" className={styles.editor}>
      <p id="editor-instructions" className={styles.instructions}>
        {EDITOR_INSTRUCTIONS}
      </p>
      <div className={styles.layout}>
        <div
          ref={canvasRef}
          className={styles.canvas}
          role="group"
          aria-label="Perfume bottle on a stamp background"
          aria-describedby="editor-instructions"
          tabIndex={0}
          onKeyDown={handleKeyDown}
        >
          <Stage
            width={STAMP_WIDTH}
            height={STAMP_HEIGHT}
            onMouseDown={handleStagePress}
            onTouchStart={handleStagePress}
          >
            <Layer>
              <Group clipFunc={drawStampOutline}>
                <Background />
                {image && <StampImage key={image.src} onNodeChange={setImageNode} image={image} />}
                <Texts onNodeChange={handleTextNodeChange} />
              </Group>
              {selectedNode && !editingText && <SelectionTransformer node={selectedNode} />}
            </Layer>
          </Stage>
          {editingText && (
            <InlineTextEditor
              key={editingText.id}
              {...editingText}
              onFinish={handleTextEditingFinish}
            />
          )}
        </div>
        <div className={styles.panel}>
          <StampControls />
          <TextControls />
        </div>
      </div>
    </section>
  );
}
