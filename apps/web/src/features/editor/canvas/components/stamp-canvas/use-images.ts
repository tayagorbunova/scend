import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { LoadStatus } from "../../../helpers/load-status";

type LoadedImage = {
  image: HTMLImageElement | null;
  status: LoadStatus;
};

const LOADING_IMAGE: LoadedImage = { image: null, status: "loading" };

export function useImages(srcs: string[], onLoad: (image: HTMLImageElement, src: string) => void) {
  const [loaded, setLoaded] = useState<Partial<Record<string, LoadedImage>>>({});
  const startedRef = useRef(new Map<string, HTMLImageElement>());
  const handleLoad = useEffectEvent(onLoad);

  useEffect(() => {
    for (const src of srcs) {
      if (startedRef.current.has(src)) {
        continue;
      }

      const image = new window.Image();

      image.onload = () => {
        setLoaded((current) => ({ ...current, [src]: { image, status: "ready" } }));
        handleLoad(image, src);
      };

      image.onerror = () => {
        setLoaded((current) => ({ ...current, [src]: { image: null, status: "error" } }));
      };

      image.crossOrigin = "anonymous";
      image.src = src;
      startedRef.current.set(src, image);
    }
  });

  useEffect(() => {
    const started = startedRef.current;

    return () => {
      for (const image of started.values()) {
        image.onload = null;
        image.onerror = null;
      }

      started.clear();
    };
  }, []);

  return srcs.map((src) => loaded[src] ?? LOADING_IMAGE);
}
