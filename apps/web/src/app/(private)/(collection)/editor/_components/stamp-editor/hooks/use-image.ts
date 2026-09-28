import { useEffect, useState } from "react";

export type ImageStatus = "loading" | "ready" | "error";

export type ImageResult = {
  image: HTMLImageElement | null;
  status: ImageStatus;
};

export function useImage(src: string | undefined): ImageResult {
  const [result, setResult] = useState<(ImageResult & { src: string }) | null>(null);

  useEffect(() => {
    if (!src) {
      return;
    }

    const image = new window.Image();

    image.onload = () => {
      setResult({ src, image, status: "ready" });
    };

    image.onerror = () => {
      setResult({ src, image: null, status: "error" });
    };

    image.crossOrigin = "anonymous";
    image.src = src;

    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [src]);

  if (!src) {
    return { image: null, status: "error" };
  }

  if (result?.src !== src) {
    return { image: null, status: "loading" };
  }

  return { image: result.image, status: result.status };
}
