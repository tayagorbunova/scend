import { useEffect, useEffectEvent, useState } from "react";
import type { LoadStatus } from "../../../helpers/load-status";

type LoadedImage = {
  src: string;
  image: HTMLImageElement | null;
  status: Exclude<LoadStatus, "loading">;
};

export function useImage(
  src: string | null,
  onLoad: (image: HTMLImageElement, src: string) => void,
) {
  const [loaded, setLoaded] = useState<LoadedImage | null>(null);
  const handleLoad = useEffectEvent(onLoad);

  useEffect(() => {
    if (!src) {
      return;
    }

    const image = new window.Image();

    image.onload = () => {
      setLoaded({ src, image, status: "ready" });
      handleLoad(image, src);
    };

    image.onerror = () => {
      setLoaded({ src, image: null, status: "error" });
    };

    // Without CORS, the canvas becomes tainted and can't be exported.
    image.crossOrigin = "anonymous";
    image.src = src;

    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [src]);

  if (!src) {
    return null;
  }

  if (loaded?.src !== src) {
    return { image: null, status: "loading" as const };
  }

  return { image: loaded.image, status: loaded.status };
}
