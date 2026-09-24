import Konva from "konva";
import { useCallback, useEffect, useRef } from "react";
import { Image as KonvaImage } from "react-konva";
import { EDITOR_FILTERS, EDITOR_HEIGHT, EDITOR_WIDTH } from "../../constants";
import type { StampImage as StampImageData } from "@scend/contracts";
import { useStampEditorStore } from "../../store";
import { useImage } from "../../hooks";

type StampImageProps = {
  image: StampImageData;
  onNodeChange: (node: Konva.Image | null) => void;
};

export default function StampImage({ image, onNodeChange }: StampImageProps) {
  const noise = useStampEditorStore((state) => state.stamp.noise);
  const setSelection = useStampEditorStore((state) => state.setSelection);
  const updateImage = useStampEditorStore((state) => state.updateImage);

  const { image: loadedImage } = useImage(image.src);

  const imageRef = useRef<Konva.Image>(null);
  
  const registerNode = useCallback(
    (node: Konva.Image | null) => {
      imageRef.current = node;
      onNodeChange(node);
    },
    [onNodeChange],
  );

  const imageScale = loadedImage
    ? Math.min(
        (EDITOR_WIDTH * 0.7) / loadedImage.naturalWidth,
        (EDITOR_HEIGHT * 0.7) / loadedImage.naturalHeight,
      )
    : 1;
  const imageWidth = loadedImage ? loadedImage.naturalWidth * imageScale : 0;
  const imageHeight = loadedImage ? loadedImage.naturalHeight * imageScale : 0;

  useEffect(() => {
    if (!loadedImage) {
      return;
    }

    const node = imageRef.current;
    node?.cache();

    return () => {
      node?.clearCache();
    };
  }, [loadedImage, imageWidth, imageHeight]);

  if (!loadedImage) {
    return null;
  }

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
