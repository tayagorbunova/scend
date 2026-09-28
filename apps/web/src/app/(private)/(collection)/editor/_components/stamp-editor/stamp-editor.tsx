"use client";

import Image from "next/image";
import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type Ref,
} from "react";
import styles from "./stamp-editor.module.css";
import { Group, Layer, Stage } from "react-konva";
import { STAMP_HEIGHT, STAMP_WIDTH, type Stamp } from "@scend/contracts";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import { cacheForExport } from "./cache-for-export";
import { MAX_STAMP_SCALE } from "./constants";
import { exportStampPicture } from "./export-stamp-picture";
import { isCanvasReady } from "./is-canvas-ready";
import {
  Background,
  StampImage,
  Texts,
  InlineTextEditor,
  SelectionTransformer,
} from "./components";
import type Konva from "konva";
import type { ClipFuncOutput } from "konva/lib/Container";
import {
  useEditorFont,
  useEditorKeyboardControls,
  useImage,
  useStampScale,
  useTextNodes,
  type ImageStatus,
} from "./hooks";
import { useStampEditorStore } from "./store";

const EDITOR_INSTRUCTIONS = `Select an object to edit it. Drag to move, corners to resize, and the top handle to rotate.
                            Focus the canvas: Tab/Shift+Tab select objects, arrow keys move, +/− resize, [ and ] rotate.
                            Tab at the last object leaves the canvas; Shift+Tab at the first goes back. Double-click or
                            double-tap text, or press Enter, to type directly on the stamp. Delete removes the selected text.`;

const INLINE_TEXT_INSTRUCTIONS =
  "Enter: new line. Click outside or press Ctrl/Cmd+Enter to save. Escape: cancel.";

const STAMP_SIZE_STYLE = {
  "--stamp-width": STAMP_WIDTH,
  "--stamp-height": STAMP_HEIGHT,
  "--stamp-max-scale": MAX_STAMP_SCALE,
} as CSSProperties;

function clipToStampOutline(): ClipFuncOutput {
  return [new Path2D(STAMP_OUTLINE_PATH)];
}

export type StampEditorHandle = {
  exportPicture: () => Promise<Blob>;
};

type StampEditorProps = {
  ref?: Ref<StampEditorHandle>;
  placeholderThumbnailUrl?: Stamp["thumbnailUrl"];
};

export default function StampEditor({ ref, placeholderThumbnailUrl }: StampEditorProps) {
  const image = useStampEditorStore((state) => state.stamp.image);
  const photoUrl = useStampEditorStore((state) =>
    state.stamp.image ? state.photoUrls[state.stamp.image.imageId] : undefined,
  );
  const selection = useStampEditorStore((state) => state.selection);
  const setSelection = useStampEditorStore((state) => state.setSelection);
  const stopEditing = useStampEditorStore((state) => state.stopEditing);
  const updateText = useStampEditorStore((state) => state.updateText);
  const editingText = useStampEditorStore((state) =>
    state.stamp.texts.find((text) => text.id === state.editingTextId),
  );

  const { textNodes, handleTextNodeChange } = useTextNodes();
  const fontStatus = useEditorFont();
  const photo = useImage(photoUrl);

  const [imageNode, setImageNode] = useState<Konva.Image | null>(null);

  const canvasRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<Konva.Group>(null);

  const scale = useStampScale(canvasRef);

  let photoStatus: ImageStatus | null = null;

  if (image) {
    photoStatus = photo.status;
  }

  const canvasReady = scale !== null && isCanvasReady({ fontStatus, photoStatus });

  useEffect(() => {
    stampRef.current?.find((node: Konva.Node) => node.isCached()).forEach(cacheForExport);
  }, [scale]);

  useImperativeHandle(ref, () => ({
    exportPicture: () => exportStampPicture(stampRef.current, { fontStatus, photoStatus }),
  }));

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
      <p id="inline-text-instructions" className={styles.instructions}>
        {INLINE_TEXT_INSTRUCTIONS}
      </p>
      <div className={styles.area}>
        <div
          ref={canvasRef}
          className={styles.canvas}
          style={STAMP_SIZE_STYLE}
          role="group"
          aria-label="Perfume bottle on a stamp background"
          aria-describedby="editor-instructions"
          tabIndex={0}
          onKeyDown={handleKeyDown}
        >
          {scale !== null && (
            <Stage
              width={STAMP_WIDTH * scale}
              height={STAMP_HEIGHT * scale}
              scaleX={scale}
              scaleY={scale}
              onMouseDown={handleStagePress}
              onTouchStart={handleStagePress}
            >
              <Layer>
                <Group ref={stampRef} clipFunc={clipToStampOutline}>
                  <Background />
                  {image && photo.image && (
                    <StampImage
                      key={image.imageId}
                      image={image}
                      loadedImage={photo.image}
                      onNodeChange={setImageNode}
                    />
                  )}
                  <Texts onNodeChange={handleTextNodeChange} />
                </Group>
                {selectedNode && !editingText && <SelectionTransformer node={selectedNode} />}
              </Layer>
            </Stage>
          )}
          {placeholderThumbnailUrl && !canvasReady && (
            <Image
              className={styles.placeholder}
              src={placeholderThumbnailUrl}
              alt=""
              width={STAMP_WIDTH}
              height={STAMP_HEIGHT}
              loading="eager"
              unoptimized
            />
          )}
          {scale !== null && editingText && (
            <div
              className={styles.overlay}
              style={{ width: STAMP_WIDTH, height: STAMP_HEIGHT, scale }}
            >
              <InlineTextEditor
                key={editingText.id}
                {...editingText}
                onFinish={handleTextEditingFinish}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
