import { useCallback, useEffect, useRef } from "react";

const NEAR_VIEWPORT_MARGIN = "100% 0px";

function isRendered(entry: IntersectionObserverEntry) {
  return entry.boundingClientRect.width > 0 || entry.boundingClientRect.height > 0;
}

function markEntry(entry: IntersectionObserverEntry) {
  if (!isRendered(entry)) {
    return;
  }

  entry.target.toggleAttribute("data-near-viewport", entry.isIntersecting);
}

export function useNearViewportMarker() {
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    return () => observerRef.current?.disconnect();
  }, []);

  return useCallback((element: HTMLElement | null) => {
    if (!element) {
      return;
    }

    observerRef.current ??= new IntersectionObserver((entries) => entries.forEach(markEntry), {
      rootMargin: NEAR_VIEWPORT_MARGIN,
    });
    observerRef.current.observe(element);

    return () => observerRef.current?.unobserve(element);
  }, []);
}
