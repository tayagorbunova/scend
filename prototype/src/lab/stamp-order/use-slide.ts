import { useLayoutEffect, useRef, type RefObject } from "react";

export const STAMP_ID_ATTRIBUTE = "data-stamp-id";
export const SLIDE_EASING = "cubic-bezier(0.2, 0, 0, 1)";

function measure(list: HTMLElement) {
  return new Map(
    [...list.querySelectorAll<HTMLElement>(`[${STAMP_ID_ATTRIBUTE}]`)].map((item) => [
      item.getAttribute(STAMP_ID_ATTRIBUTE)!,
      item.getBoundingClientRect(),
    ]),
  );
}

// Stamps glide from where they were to their new place whenever the order changes, even mid-glide.
export function useSlide(listRef: RefObject<HTMLElement | null>, order: string, durationMs: number) {
  const before = useRef<Map<string, DOMRect> | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    const previous = before.current;

    before.current = null;

    if (!list || !previous || durationMs === 0) {
      return;
    }

    const items = [...list.querySelectorAll<HTMLElement>(`[${STAMP_ID_ATTRIBUTE}]`)];

    for (const item of items) {
      item.getAnimations().forEach((animation) => animation.cancel());
    }

    for (const item of items) {
      const from = previous.get(item.getAttribute(STAMP_ID_ATTRIBUTE)!);
      const to = item.getBoundingClientRect();

      if (!from || (from.left === to.left && from.top === to.top)) {
        continue;
      }

      item.animate(
        [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: "none" }],
        { duration: durationMs, easing: SLIDE_EASING },
      );
    }
  }, [listRef, order, durationMs]);

  return function capture() {
    if (listRef.current) {
      before.current = measure(listRef.current);
    }
  };
}
