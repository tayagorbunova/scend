import { useEffect, useRef, type RefObject } from "react";

export const STAMP_ID_ATTRIBUTE = "data-stamp-id";
export const SLIDE_EASING = "cubic-bezier(0.2, 0, 0, 1)";

// A capture that no reorder follows, such as a drop in place, is dropped after this long.
const CAPTURE_LIFETIME_MS = 200;

function getItems(list: HTMLElement) {
  return [...list.querySelectorAll<HTMLElement>(`[${STAMP_ID_ATTRIBUTE}]`)];
}

function slide(list: HTMLElement, before: Map<string, DOMRect>, durationMs: number) {
  const items = getItems(list);

  for (const item of items) {
    item.getAnimations().forEach((animation) => animation.cancel());
  }

  for (const item of items) {
    const from = before.get(item.getAttribute(STAMP_ID_ATTRIBUTE)!);
    const to = item.getBoundingClientRect();

    if (!from || (Math.abs(from.left - to.left) < 1 && Math.abs(from.top - to.top) < 1)) {
      continue;
    }

    item.animate(
      [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: "none" }],
      { duration: durationMs, easing: SLIDE_EASING },
    );
  }
}

// Stamps glide from where they were to their new place, even mid-glide. It watches the DOM rather than React's
// commits, because React Aria's GridList moves its rows in a later render than the one that changed the order.
export function useSlide(listRef: RefObject<HTMLElement | null>, durationMs: number) {
  const before = useRef<Map<string, DOMRect> | null>(null);

  useEffect(() => {
    const list = listRef.current;

    if (!list) {
      return;
    }

    const observer = new MutationObserver(() => {
      if (before.current && durationMs > 0) {
        slide(list, before.current, durationMs);
      }

      before.current = null;
    });

    observer.observe(list, { childList: true });

    return () => observer.disconnect();
  }, [listRef, durationMs]);

  return function capture() {
    const list = listRef.current;

    if (!list) {
      return;
    }

    const captured = new Map(getItems(list).map((item) => [item.getAttribute(STAMP_ID_ATTRIBUTE)!, item.getBoundingClientRect()]));

    before.current = captured;
    setTimeout(() => {
      if (before.current === captured) {
        before.current = null;
      }
    }, CAPTURE_LIFETIME_MS);
  };
}
