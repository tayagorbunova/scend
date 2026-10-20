"use client";

import { STAMP_HEIGHT, STAMP_WIDTH, type Stamp } from "@scend/contracts";
import type { ClipFuncOutput } from "konva/lib/Container";
import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { Group, Layer, Stage } from "react-konva";
import { STAMP_OUTLINE_PATH } from "@/lib/stamp-outline-path";
import { useEditorDispatch, useEditorState } from "../state/editor-provider";
import { CanvasBackground } from "./canvas-background";
import { CanvasPhoto } from "./canvas-photo";
import { CanvasText } from "./canvas-text";
import { isCanvasReady } from "./is-canvas-ready";
import { useEditorFont } from "./use-editor-font";
import { useImage } from "./use-image";
import { useStampScale } from "./use-stamp-scale";
import styles from "./stamp-canvas.module.css";

const MAX_CANVAS_SCALE = 1.25;

const CANVAS_SIZE_STYLE = {
  "--stamp-width": STAMP_WIDTH,
  "--stamp-height": STAMP_HEIGHT,
  "--canvas-max-scale": MAX_CANVAS_SCALE,
} as CSSProperties;

function clipToStampOutline(): ClipFuncOutput {
  return [new Path2D(STAMP_OUTLINE_PATH)];
}

type StampCanvasProps = {
  placeholderUrl: Stamp["thumbnailUrl"] | null;
};

export function StampCanvas({ placeholderUrl }: StampCanvasProps) {
  const state = useEditorState();
  const dispatch = useEditorDispatch();
  const canvasRef = useRef<HTMLDivElement>(null);
  const scale = useStampScale(canvasRef);
  const fontStatus = useEditorFont();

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

  const photo = useImage(state.photo?.url ?? null, handlePhotoLoad);
  const isReady =
    scale !== null && isCanvasReady({ font: fontStatus, photo: photo?.status ?? null });

  return (
    <div className={styles.area}>
      <div ref={canvasRef} className={styles.canvas} style={CANVAS_SIZE_STYLE}>
        {scale !== null && (
          <Stage
            width={STAMP_WIDTH * scale}
            height={STAMP_HEIGHT * scale}
            scaleX={scale}
            scaleY={scale}
          >
            <Layer>
              <Group clipFunc={clipToStampOutline}>
                <CanvasBackground
                  backgroundColor={state.backgroundColor}
                  noise={state.noise}
                  scale={scale}
                />
                {state.photo && photo?.image && (
                  <CanvasPhoto
                    key={state.photo.id}
                    placement={state.photo.placement}
                    image={photo.image}
                    noise={state.noise}
                    scale={scale}
                  />
                )}
                {fontStatus === "ready" &&
                  state.texts.map((text) => (
                    <CanvasText key={text.id} text={text} noise={state.noise} scale={scale} />
                  ))}
              </Group>
            </Layer>
          </Stage>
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
