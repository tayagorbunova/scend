import { useLayoutEffect, useRef, useState, type PropsWithChildren, type RefObject } from "react";

type Glide = { top: number; height: number; isInstant: boolean };

// Follows the highlighted row so one background can glide between rows instead of each row lighting up on its own.
function useGlide(areaRef: RefObject<HTMLDivElement | null>) {
  const [glide, setGlide] = useState<Glide | null>(null);

  useLayoutEffect(() => {
    const area = areaRef.current;

    if (!area) {
      return;
    }

    function update() {
      const target = area?.querySelector<HTMLElement>("[data-focused]") ?? area?.querySelector<HTMLElement>("[data-hovered]");

      setGlide((previous) =>
        target ? { top: target.offsetTop, height: target.offsetHeight, isInstant: previous === null } : null,
      );
    }

    update();
    const observer = new MutationObserver(update);
    observer.observe(area, { attributes: true, subtree: true, childList: true, attributeFilter: ["data-focused", "data-hovered"] });

    return () => observer.disconnect();
  }, [areaRef]);

  return glide;
}

export function GlideArea({ children }: PropsWithChildren) {
  const areaRef = useRef<HTMLDivElement>(null);
  const glide = useGlide(areaRef);

  return (
    <div ref={areaRef} className="sf__area">
      {glide && (
        <span
          className="sf__glide"
          data-instant={glide.isInstant || undefined}
          style={{ height: glide.height, transform: `translateY(${glide.top}px)` }}
          aria-hidden="true"
        />
      )}
      {children}
    </div>
  );
}
