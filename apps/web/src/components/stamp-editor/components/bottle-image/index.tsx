import Konva from "konva";
import { useCallback, useEffect, useRef, useState } from "react";
import { Image as KonvaImage } from "react-konva";
import { EDITOR_FILTERS, EDITOR_HEIGHT, EDITOR_WIDTH } from "../../utils/constants";
import type { StampImage } from "../../utils/types";

type BottleImageProps = {
  image: StampImage;
  noise: number;
  onSelect: () => void;
  onNodeChange: (id: string, node: Konva.Image | null) => void;
  onChange: (changes: Partial<Omit<StampImage, "src">>) => void;
};

export default function BottleImage({ image, noise, onSelect, onChange, onNodeChange }: BottleImageProps) {
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);

  const imageRef = useRef<Konva.Image>(null);
  const registerNode = useCallback((node: Konva.Image | null) => {
    imageRef.current = node;
    onNodeChange("bottle", node);
  }, [onNodeChange]);

  const imageScale = loadedImage
    ? Math.min(
        (EDITOR_WIDTH * 0.7) / loadedImage.naturalWidth,
        (EDITOR_HEIGHT * 0.7) / loadedImage.naturalHeight,
      )
    : 1;
  const imageWidth = loadedImage ? loadedImage.naturalWidth * imageScale : 0;
  const imageHeight = loadedImage ? loadedImage.naturalHeight * imageScale : 0;

  useEffect(() => {
    const imageElement = new window.Image();

    imageElement.onload = () => {
      setLoadedImage(imageElement);
    };

    // TODO
    // imageElement.onerror = () => {};

    imageElement.src = image.src;

    return () => {
      imageElement.onload = null;
      imageElement.onerror = null;
    };
  }, [image.src]);

  useEffect(() => {
    if (!loadedImage) return;

    const node = imageRef.current;
    node?.cache();

    return () => {
      node?.clearCache();
    };
  }, [loadedImage, imageWidth, imageHeight]);

  if (!loadedImage) return null;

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
      onMouseDown={onSelect}
      onTouchStart={onSelect}
      onDragEnd={(event) => onChange(event.target.position())}
      onTransformEnd={() => {
        const node = imageRef.current;

        if (!node) return;

        onChange({
          ...node.position(),
          scaleX: node.scaleX(),
          scaleY: node.scaleY(),
          rotation: node.rotation(),
        });
      }}
    />
  );
}
