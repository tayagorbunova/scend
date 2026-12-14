"use client";

import { STAMP_HEIGHT, STAMP_WIDTH, type Stamp } from "@scend/contracts";
import type { ClipFuncOutput } from "konva/lib/Container";
import type Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import Image from "next/image";
import {
  useId,
  useMemo,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type Ref,
} from "react";
import { Group, Layer, Stage } from "react-konva";
import { setEdgeInset } from "@/lib/stamp-outline-path";
import { useExploration } from "@/lab/use-exploration";
import { buildEdge } from "@/lab/stamp-edge/edge-paths";
import { StampEdge } from "@/components/stamp-edge/stamp-edge";
import { VisuallyHidden } from "@/ui/visually-hidden";
import { exportStampPicture } from "../../../saving/helpers/export-stamp-picture";
import { useEditorActions, useEditorStore } from "../../../state/editor-provider";
import { selectIsEditingText, selectSelectedText } from "../../../state/editor-selectors";
import { getContentTransform } from "../../../helpers/border-layout";
import { getLayerStack } from "../../../helpers/layer-stack";
import type { EditorPhoto, StampLayer, StampText } from "../../../types/editor-state";
import { CanvasBackground } from "../canvas-background/canvas-background";
import { CanvasBorder } from "../canvas-border/canvas-border";
import { CanvasPhoto } from "../canvas-photo/canvas-photo";
import { CanvasText } from "../canvas-text/canvas-text";
import { CaptionHandle } from "../caption-handle/caption-handle";
import { getKeyboardCommand } from "./get-keyboard-command";
import { getPhotoNodeId, getSelectionBox, getTextNodeId } from "./get-selection-box";
import { InlineTextEditor, type EditFinish } from "../inline-text-editor/inline-text-editor";
import { isCanvasReady } from "./is-canvas-ready";
import { SelectionTransformer } from "../selection-transformer/selection-transformer";
import { useEditorFont } from "../../../hooks/use-editor-font";
import { useImages } from "./use-images";
import { useStampScale } from "./use-stamp-scale";
import styles from "./stamp-canvas.module.css";

const MAX_CANVAS_SCALE = 1.25;

const CANVAS_INSTRUCTIONS =
  "Select an object to edit it. Drag to move, corners to resize, and the top handle to rotate. " +
  "Focus the canvas: Tab and Shift+Tab select objects, arrow keys move, plus and minus resize, " +
  "[ and ] rotate. Tab at the last object leaves the canvas; Shift+Tab at the first goes back. " +
  "Double-click or double-tap text, or press Enter, to type directly on the stamp. " +
  "Delete removes the selected text or image.";

const INLINE_TEXT_INSTRUCTIONS =
  "Enter adds a line. Click outside or press Ctrl or Cmd with Enter to save. Escape cancels.";

const CANVAS_SIZE_STYLE = {
  "--stamp-width": STAMP_WIDTH,
  "--stamp-height": STAMP_HEIGHT,
  "--canvas-max-scale": MAX_CANVAS_SCALE,
} as CSSProperties;

export type StampCanvasHandle = {
  exportPicture: () => Promise<Blob>;
};

type StampCanvasProps = {
  ref: Ref<StampCanvasHandle>;
  placeholderUrl: Stamp["thumbnailUrl"] | null;
};

export function StampCanvas({ ref, placeholderUrl }: StampCanvasProps) {
  const state = useEditorStore((current) => current);
  const actions = useEditorActions();
  const canvasRef = useRef<HTMLDivElement>(null);
  const stampRef = useRef<Konva.Group>(null);
  const instructionsId = useId();
  const inlineInstructionsId = useId();
  const scale = useStampScale(canvasRef);
  const fontStatus = useEditorFont();
  const exploration = useExploration("stamp-edge");
  const edge = useMemo(() => buildEdge(exploration.current, exploration.values), [exploration.current, JSON.stringify(exploration.values)]);
  const edgeShape = useMemo(() => new Path2D(edge.path), [edge.path]);
  setEdgeInset(edge.inset);

  function clipToStampOutline(): ClipFuncOutput {
    return [edgeShape];
  }

  const content = getContentTransform(state.border);
  const contentPlacement = {
    x: content.x,
    y: content.y,
    scaleX: content.scale,
    scaleY: content.scale,
  };

  function handlePhotoLoad(image: HTMLImageElement, src: string) {
    const photo = state.photos.find((candidate) => candidate.url === src);

    if (!photo) {
      return;
    }

    actions.measurePhoto(photo.id, {
      width: image.naturalWidth,
      height: image.naturalHeight,
    });
  }

  function handleStagePress(event: KonvaEventObject<MouseEvent | TouchEvent>) {
    if (event.target === event.target.getStage()) {
      actions.clearSelection();
    }
  }

  function handleEditFinish(finish: EditFinish) {
    actions.finishEditing(finish);

    if (finish.via === "keyboard") {
      canvasRef.current?.focus({ preventScroll: true });
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const command = getKeyboardCommand(event, state);

    if (command) {
      event.preventDefault();
      command(actions);
    }
  }

  const photoImages = useImages(
    state.photos.map((photo) => photo.url),
    handlePhotoLoad,
  );
  const selectionBox = getSelectionBox(state);
  const editingText = selectIsEditingText(state) ? selectSelectedText(state) : undefined;
  const loads = { font: fontStatus, photos: photoImages.map((image) => image.status) };
  const isReady = scale !== null && isCanvasReady(loads);

  function renderPhoto(photo: EditorPhoto, stampScale: number) {
    const image = photoImages[state.photos.indexOf(photo)]?.image;

    return (
      photo.naturalSize &&
      image && (
        <Group key={`photo:${photo.id}`} {...contentPlacement}>
          <CanvasPhoto
            nodeId={getPhotoNodeId(photo.id)}
            placement={photo.placement}
            naturalSize={photo.naturalSize}
            image={image}
            noise={state.noise}
            scale={stampScale}
            onSelect={() => actions.select({ kind: "photo", id: photo.id })}
            onPlace={(transform) =>
              actions.placeElement({ kind: "photo", id: photo.id }, transform)
            }
          />
        </Group>
      )
    );
  }

  function renderText(text: StampText, stampScale: number) {
    return (
      fontStatus === "ready" && (
        <Group key={`text:${text.id}`} {...contentPlacement}>
          <CanvasText
            nodeId={getTextNodeId(text.id)}
            text={text}
            noise={state.noise}
            scale={stampScale}
            isEditing={text.id === editingText?.id}
            onSelect={() => actions.select({ kind: "text", id: text.id })}
            onEdit={() => actions.startEditing(text.id)}
            onPlace={(transform) => actions.placeElement({ kind: "text", id: text.id }, transform)}
          />
        </Group>
      )
    );
  }

  function renderLayer(layer: StampLayer, stampScale: number) {
    if (layer.kind === "photo") {
      return renderPhoto(layer.photo, stampScale);
    }

    if (layer.kind === "text") {
      return renderText(layer.text, stampScale);
    }

    return (
      <CanvasBorder key="border" border={layer.border} noise={state.noise} scale={stampScale} />
    );
  }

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
                {getLayerStack(state).map((layer) => renderLayer(layer, scale))}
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
        {scale !== null && (
          <span className={styles.edge}>
            <StampEdge path={edge.path} />
          </span>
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
              onFinish={handleEditFinish}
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
