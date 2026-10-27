import type Konva from "konva";
import type { KonvaEventObject } from "konva/lib/Node";
import { useEffect, useRef } from "react";
import { Image as KonvaImage } from "react-konva";
import { getFittedPhotoSize } from "../../../helpers/fit-photo";
import type { EditorPhoto, EditorState } from "../../../types/editor-state";
import type { ElementTransform } from "../../../types/element-transform";
import type { PhotoSize } from "../../../types/photo-size";
import { cacheNode } from "../../helpers/cache-node";
import { NOISE_FILTERS } from "../../helpers/noise-filters";
import { readTransform } from "../../helpers/read-transform";

type CanvasPhotoProps = Pick<EditorState, "noise"> & {
  nodeId: string;
  placement: EditorPhoto["placement"];
  naturalSize: PhotoSize;
  image: HTMLImageElement;
  scale: number;
  onSelect: () => void;
  onPlace: (transform: ElementTransform) => void;
};

export function CanvasPhoto({
  nodeId,
  placement,
  naturalSize,
  image,
  noise,
  scale,
  onSelect,
  onPlace,
}: CanvasPhotoProps) {
  const photoRef = useRef<Konva.Image>(null);
  const size = getFittedPhotoSize(naturalSize);

  useEffect(() => {
    const node = photoRef.current;

    if (!node) {
      return;
    }

    cacheNode(node);

    return () => {
      node.clearCache();
    };
  }, [image, naturalSize, placement.scaleX, scale]);

  function handlePlace(event: KonvaEventObject<Event>) {
    onPlace(readTransform(event.target));
  }

  return (
    <KonvaImage
      ref={photoRef}
      id={nodeId}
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
      draggable
      onMouseDown={onSelect}
      onTouchStart={onSelect}
      onDragEnd={handlePlace}
      onTransformEnd={handlePlace}
    />
  );
}
