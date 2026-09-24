import { useEffect, useState } from "react";

export type ImageStatus = "loading" | "ready" | "error";

export type ImageResult = {
  image: HTMLImageElement | null;
  status: ImageStatus;
};

export function useImage(src: string): ImageResult {
  const [result, setResult] = useState<(ImageResult & { src: string }) | null>(null);

  useEffect(() => {
    const image = new window.Image();

    image.onload = () => {
      setResult({ src, image, status: "ready" });
    };

    image.onerror = () => {
      setResult({ src, image: null, status: "error" });
    };

    image.src = src;

    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [src]);

  return result?.src === src
    ? { image: result.image, status: result.status }
    : { image: null, status: "loading" };
}
