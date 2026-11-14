"use client";

import { STAMP_HEIGHT, STAMP_WIDTH, type Stamp } from "@scend/contracts";
import type { ClipFuncOutput } from "konva/lib/Container";
import type Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import Image from "next/image";
import {
  useId,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type Ref,
} from "react";
import { Group, Layer, Stage } from "react-konva";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import { useExploration } from "@/lab/use-exploration";
import { getContentTransform } from "@/lab/stamp-border/border-layout";
import { CaptionHandle } from "@/lab/stamp-border/caption-handle";
import { CanvasBorder } from "@/lab/stamp-border/canvas-border";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { exportStampPicture } from "../saving/export-stamp-picture";
import { useEditorDispatch, useEditorState } from "../state/editor-provider";
import type { EditorTarget, ElementTransform, StampText } from "../state/editor-state";
import { CanvasBackground } from "./canvas-background";
import { CanvasPhoto } from "./canvas-photo";
import { CanvasText } from "./canvas-text";
import { getKeyboardAction } from "./get-keyboard-action";
import { getPhotoNodeId, getSelectionBox, getTextNodeId } from "./get-selection-box";
import { InlineTextEditor, type EditFinish } from "./inline-text-editor";
import { isCanvasReady } from "./is-canvas-ready";
import { SelectionTransformer } from "./selection-transformer";
import { useEditorFont } from "./use-editor-font";
import { useImage } from "./use-image";
import { useStampScale } from "./use-stamp-scale";
import styles from "./stamp-canvas.module.css";

const MAX_CANVAS_SCALE = 1.25;

const CANVAS_INSTRUCTIONS =
  "Select an object to edit it. Drag to move, corners to resize, and the top handle to rotate. " +
  "Focus the canvas: Tab and Shift+Tab select objects, arrow keys move, plus and minus resize, " +
  "[ and ] rotate. Tab at the last object leaves the canvas; Shift+Tab at the first goes back. " +
  "Double-click or double-tap text, or press Enter, to type directly on the stamp. " +
  "Delete removes the selected text.";

const INLINE_TEXT_INSTRUCTIONS =
  "Enter adds a line. Click outside or press Ctrl or Cmd with Enter to save. Escape cancels.";

const CANVAS_SIZE_STYLE = {
  "--stamp-width": STAMP_WIDTH,
  "--stamp-height": STAMP_HEIGHT,
  "--canvas-max-scale": MAX_CANVAS_SCALE,
} as CSSProperties;

function clipToStampOutline(): ClipFuncOutput {
  return [new Path2D(STAMP_OUTLINE_PATH)];
}

export type StampCanvasHandle = {
  exportPicture: () => Promise<Blob>;
};

type StampCanvasProps = {
  ref: Ref<StampCanvasHandle>;
  placeholderUrl: Stamp["thumbnailUrl"] | null;
};

export function StampCanvas({ ref, placeholderUrl }: StampCanvasProps) {
  const state = useEditorState();
  const dispatch = useEditorDispatch();
  const canvasRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<Konva.Group>(null);
  const instructionsId = useId();
  const inlineInstructionsId = useId();
  const scale = useStampScale(canvasRef);
  const fontStatus = useEditorFont();
  const borderExploration = useExploration("stamp-border");
  const content = getContentTransform(state.border);
  const contentPlacement = { x: content.x, y: content.y, scaleX: content.scale, scaleY: content.scale };

  function handlePhotoLoad(image: HTMLImageElement, src: string) {
    if (state.photo?.url !== src) {
      return;
    }

    dispatch({
      type: "measurePhoto",
      id: state.photo.id,
      size: { width: image.naturalWidth, height: image.naturalHeight },
    });
  }

  function selectTarget(target: EditorTarget) {
    dispatch({ type: "select", target });
  }

  function placeTarget(target: EditorTarget, transform: ElementTransform) {
    dispatch({ type: "placeElement", target, transform });
  }

  function handleStagePress(event: KonvaEventObject<MouseEvent | TouchEvent>) {
    if (event.target === event.target.getStage()) {
      dispatch({ type: "clearSelection" });
    }
  }

  function handleEditFinish(id: StampText["id"], finish: EditFinish) {
    if (finish.result === "save") {
      dispatch({ type: "changeText", id, text: finish.text });
    }

    dispatch({ type: "stopEditing" });

    if (finish.via === "keyboard") {
      canvasRef.current?.focus({ preventScroll: true });
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const action = getKeyboardAction(event, state);

    if (action) {
      event.preventDefault();
      dispatch(action);
    }
  }

  const photo = useImage(state.photo?.url ?? null, handlePhotoLoad);
  const selectionBox = getSelectionBox(state);
  const { interaction } = state;
  const editingText =
    interaction.kind === "text" && interaction.isEditing
      ? state.texts.find((text) => text.id === interaction.id)
      : undefined;
  const loads = { font: fontStatus, photo: photo?.status ?? null };
  const isReady = scale !== null && isCanvasReady(loads);

  useImperativeHandle(ref, () => ({
    exportPicture: () => exportStampPicture(stampRef.current, loads),
  }));

  return (
    <div className={styles.area}>
      <VisuallyHidden id={instructionsId}>{CANVAS_INSTRUCTIONS}</VisuallyHidden>
      <VisuallyHidden id={inlineInstructionsId}>{INLINE_TEXT_INSTRUCTIONS}</VisuallyHidden>
      <div
        ref={canvasRef}
        className={styles.canvas}
        style={CANVAS_SIZE_STYLE}
        role="group"
        aria-label="Fragrance bottle on a stamp background"
        aria-describedby={instructionsId}
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        {scale !== null && (
          <Stage
            width={STAMP_WIDTH * scale}
            height={STAMP_HEIGHT * scale}
            scaleX={scale}
            scaleY={scale}
            className={state.border ? styles.bordered : undefined}
            onMouseDown={handleStagePress}
            onTouchStart={handleStagePress}
          >
            <Layer>
              <Group ref={stampRef} clipFunc={clipToStampOutline}>
                <CanvasBackground
                  backgroundColor={state.backgroundColor}
                  noise={state.noise}
                  scale={scale}
                />
                <Group {...contentPlacement}>
                  {state.photo && photo?.image && (
                    <CanvasPhoto
                      key={state.photo.id}
                      nodeId={getPhotoNodeId(state.photo.id)}
                      placement={state.photo.placement}
                      image={photo.image}
                      noise={state.noise}
                      scale={scale}
                      onSelect={() => selectTarget({ kind: "photo" })}
                      onPlace={(transform) => placeTarget({ kind: "photo" }, transform)}
                    />
                  )}
                </Group>
                {state.border && (
                  <CanvasBorder
                    key={borderExploration.key}
                    border={state.border}
                    corner={Number(borderExploration.values.corner)}
                    lineWidth={Number(borderExploration.values.lineWidth)}
                    noise={state.noise}
                    scale={scale}
                  />
                )}
                <Group {...contentPlacement}>
                  {fontStatus === "ready" &&
                    state.texts.map((text) => (
                      <CanvasText
                        key={text.id}
                        nodeId={getTextNodeId(text.id)}
                        text={text}
                        noise={state.noise}
                        scale={scale}
                        isEditing={text.id === editingText?.id}
                        onSelect={() => selectTarget({ kind: "text", id: text.id })}
                        onEdit={() => dispatch({ type: "startEditing", id: text.id })}
                        onPlace={(transform) => placeTarget({ kind: "text", id: text.id }, transform)}
                      />
                    ))}
                </Group>
              </Group>
              {isReady && state.border?.kind === "caption" && (
                <CaptionHandle border={state.border} scale={scale} />
              )}
              {isReady && selectionBox && (
                <SelectionTransformer
                  nodeId={selectionBox.nodeId}
                  baseWidth={selectionBox.baseWidth}
                  limits={selectionBox.limits}
                  scale={scale * content.scale}
                />
              )}
            </Layer>
          </Stage>
        )}
        {scale !== null && editingText && (
          <div
            className={styles.overlay}
            style={{
              width: STAMP_WIDTH,
              height: STAMP_HEIGHT,
              translate: `${content.x * scale}px ${content.y * scale}px`,
              scale: scale * content.scale,
            }}
          >
            <InlineTextEditor
              key={editingText.id}
              text={editingText}
              instructionsId={inlineInstructionsId}
              onFinish={(finish) => handleEditFinish(editingText.id, finish)}
            />
          </div>
        )}
        {placeholderUrl && !isReady && (
          <Image
            className={styles.placeholder}
            src={placeholderUrl}
            alt=""
            width={STAMP_WIDTH}
            height={STAMP_HEIGHT}
            loading="eager"
            unoptimized
          />
        )}
      </div>
    </div>
  );
}
