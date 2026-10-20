import type Konva from "konva";
import { useEffect, useRef } from "react";
import { Image as KonvaImage } from "react-konva";
import { getFittedPhotoSize } from "../fit-photo";
import type { EditorPhoto, EditorState } from "../state/editor-state";
import { cacheNode } from "./cache-node";
import { NOISE_FILTERS } from "./noise-filters";

type CanvasPhotoProps = Pick<EditorState, "noise"> & {
  placement: EditorPhoto["placement"];
  image: HTMLImageElement;
  scale: number;
};

export function CanvasPhoto({ placement, image, noise, scale }: CanvasPhotoProps) {
  const photoRef = useRef<Konva.Image>(null);
  const size = getFittedPhotoSize({ width: image.naturalWidth, height: image.naturalHeight });

  useEffect(() => {
    const node = photoRef.current;

    if (!node) {
      return;
    }

    cacheNode(node);

    return () => {
      node.clearCache();
    };
  }, [image, scale]);

  return (
    <KonvaImage
      ref={photoRef}
      image={image}
      width={size.width}
      height={size.height}
      offsetX={size.width / 2}
      offsetY={size.height / 2}
      x={placement.x}
      y={placement.y}
      rotation={placement.rotation}
      scaleX={placement.scaleX}
      scaleY={placement.scaleY}
      filters={NOISE_FILTERS}
      noise={noise}
    />
  );
}
