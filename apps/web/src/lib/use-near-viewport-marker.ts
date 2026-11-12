import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

const NEAR_VIEWPORT_SCREENS = 1;
const NEAR_VIEWPORT_ATTRIBUTE = "data-near-viewport";

const unmarkedElements = new Set<HTMLElement>();

function isRendered(rect: DOMRectReadOnly) {
  return rect.width > 0 || rect.height > 0;
}

function isNearViewport(rect: DOMRectReadOnly) {
  return (
    rect.bottom >= -NEAR_VIEWPORT_SCREENS * window.innerHeight &&
    rect.top <= (1 + NEAR_VIEWPORT_SCREENS) * window.innerHeight &&
    rect.right >= 0 &&
    rect.left <= window.innerWidth
  );
}

function markEntry(entry: IntersectionObserverEntry) {
  if (isRendered(entry.boundingClientRect)) {
    entry.target.toggleAttribute(NEAR_VIEWPORT_ATTRIBUTE, entry.isIntersecting);
  }
}

function markUnmarkedElements() {
  const marks = [...unmarkedElements].map((element) => ({
    element,
    rect: element.getBoundingClientRect(),
  }));

  unmarkedElements.clear();

  for (const { element, rect } of marks) {
    if (isRendered(rect)) {
      element.toggleAttribute(NEAR_VIEWPORT_ATTRIBUTE, isNearViewport(rect));
    }
  }
}

export function useNearViewportMarker() {
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    return () => observerRef.current?.disconnect();
  }, []);

  useLayoutEffect(markUnmarkedElements);

  return useCallback((element: HTMLElement | null) => {
    if (!element) {
      return;
    }

    observerRef.current ??= new IntersectionObserver((entries) => entries.forEach(markEntry), {
      rootMargin: `${NEAR_VIEWPORT_SCREENS * 100}% 0px`,
    });
    observerRef.current.observe(element);
    unmarkedElements.add(element);

    return () => {
      unmarkedElements.delete(element);
      observerRef.current?.unobserve(element);
    };
  }, []);
}
