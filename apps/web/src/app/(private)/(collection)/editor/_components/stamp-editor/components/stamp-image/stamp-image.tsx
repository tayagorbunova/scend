import Konva from "konva";
import { useCallback, useEffect, useRef } from "react";
import { Image as KonvaImage } from "react-konva";
import { cacheForExport } from "../../cache-for-export";
import { EDITOR_FILTERS } from "../../constants";
import { STAMP_HEIGHT, STAMP_WIDTH, type StampImage as StampImageData } from "@scend/contracts";
import { useStampEditorStore } from "../../store";

type StampImageProps = {
  image: StampImageData;
  loadedImage: HTMLImageElement;
  onNodeChange: (node: Konva.Image | null) => void;
};

export default function StampImage({ image, loadedImage, onNodeChange }: StampImageProps) {
  const noise = useStampEditorStore((state) => state.stamp.noise);
  const setSelection = useStampEditorStore((state) => state.setSelection);
  const updateImage = useStampEditorStore((state) => state.updateImage);

  const imageRef = useRef<Konva.Image>(null);

  const registerNode = useCallback(
    (node: Konva.Image | null) => {
      imageRef.current = node;
      onNodeChange(node);
    },
    [onNodeChange],
  );

  const imageScale = Math.min(
    (STAMP_WIDTH * 0.7) / loadedImage.naturalWidth,
    (STAMP_HEIGHT * 0.7) / loadedImage.naturalHeight,
  );
  const imageWidth = loadedImage.naturalWidth * imageScale;
  const imageHeight = loadedImage.naturalHeight * imageScale;

  useEffect(() => {
    const node = imageRef.current;

    if (node) {
      cacheForExport(node);
    }

    return () => {
      node?.clearCache();
    };
  }, [loadedImage, imageWidth, imageHeight]);

  return (
    <KonvaImage
      ref={registerNode}
      filters={EDITOR_FILTERS}
      noise={noise}
      image={loadedImage}
      width={imageWidth}
      height={imageHeight}
      x={image.x}
      y={image.y}
      scaleX={image.scaleX}
      scaleY={image.scaleY}
      rotation={image.rotation}
      offsetX={imageWidth / 2}
      offsetY={imageHeight / 2}
      draggable
      onMouseDown={() => setSelection({ kind: "image" })}
      onTouchStart={() => setSelection({ kind: "image" })}
      onDragEnd={(event) => updateImage(event.target.position())}
      onTransformEnd={() => {
        const node = imageRef.current;

        if (!node) {
          return;
        }

        updateImage({
          ...node.position(),
          scaleX: node.scaleX(),
          scaleY: node.scaleY(),
          rotation: node.rotation(),
        });
      }}
    />
  );
}
